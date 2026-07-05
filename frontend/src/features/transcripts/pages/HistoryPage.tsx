import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Clock, FileVideo } from "lucide-react";
import { listTranscripts } from "@/features/transcripts/api/transcriptApi";
import type { JobSummary } from "@/features/transcripts/types/transcript";

type StatusFilter = "" | "completed" | "failed" | "cancelled";

function StatusBadge({ status }: { status: JobSummary["status"] }) {
  const styles: Record<JobSummary["status"], string> = {
    processing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    failed: "bg-red-100 text-red-700",
    cancelled: "bg-gray-100 text-gray-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function formatDuration(seconds: number | null) {
  if (seconds === null) {
    return "—";
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export default function HistoryPage() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<JobSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("");

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await listTranscripts({
          status: statusFilter || undefined,
        });
        if (cancelled) {
          return;
        }
        setJobs(response.jobs);
        setTotal(response.total);
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(err instanceof Error ? err.message : "Failed to load history");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void load();

    return () => {
      cancelled = true;
    };
  }, [statusFilter]);

  const filters: { value: StatusFilter; label: string }[] = [
    { value: "", label: "All" },
    { value: "completed", label: "Completed" },
    { value: "failed", label: "Failed" },
    { value: "cancelled", label: "Cancelled" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Job History</h1>
        <p className="mt-1 text-sm text-gray-500">
          {total} job{total === 1 ? "" : "s"} found
        </p>
      </header>

      <div className="mb-4 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value || "all"}
            type="button"
            onClick={() => setStatusFilter(filter.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              statusFilter === filter.value
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-600 ring-1 ring-gray-300 hover:bg-gray-50"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {loading && (
        <p className="text-sm text-gray-500">Loading history…</p>
      )}

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {!loading && !error && jobs.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <Clock className="mx-auto h-10 w-10 text-gray-300" aria-hidden />
          <p className="mt-3 font-medium text-gray-800">No jobs yet</p>
          <p className="mt-1 text-sm text-gray-500">
            Upload a video from the home page to get started.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Go to Home
          </Link>
        </div>
      )}

      {!loading && !error && jobs.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <ul className="divide-y divide-gray-200">
            {jobs.map((job) => (
              <li key={job.jobId}>
                <button
                  type="button"
                  onClick={() => navigate(`/jobs/${job.jobId}`)}
                  className="flex w-full items-start gap-3 px-4 py-4 text-left hover:bg-gray-50"
                >
                  <FileVideo
                    className="mt-0.5 h-5 w-5 shrink-0 text-gray-400"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-medium text-gray-900">
                        {job.originalFilename}
                      </p>
                      <StatusBadge status={job.status} />
                    </div>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500">
                      <span>{formatDate(job.createdAt)}</span>
                      {job.language && <span>Language: {job.language}</span>}
                      {job.duration !== null && (
                        <span>Duration: {formatDuration(job.duration)}</span>
                      )}
                      {job.whisperModel && (
                        <span>Model: {job.whisperModel}</span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
