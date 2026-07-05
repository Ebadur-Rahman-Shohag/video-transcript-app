import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft } from "lucide-react";
import ProgressBar from "@/features/transcripts/components/Progress/ProgressBar";
import TranscriptView from "@/features/transcripts/components/Transcript/TranscriptView";
import DownloadButtons from "@/features/transcripts/components/Transcript/DownloadButtons";
import { useJobPoll } from "@/features/transcripts/hooks/useJobPoll";

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    status,
    progress,
    stage,
    result,
    error,
    originalFilename,
    loading,
  } = useJobPoll(id);

  if (loading && !status) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-sm text-gray-500">Loading job…</p>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <p className="text-sm text-red-600">Invalid job ID.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link
        to="/history"
        className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to History
      </Link>

      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {originalFilename ?? "Transcript Job"}
        </h1>
      </header>

      {status === "processing" && (
        <ProgressBar
          progress={progress}
          stage={stage ?? undefined}
          filename={originalFilename ?? undefined}
        />
      )}

      {(status === "failed" || status === "cancelled") && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 text-red-600" aria-hidden />
            <div>
              <p className="font-medium text-red-800 capitalize">
                Job {status}
              </p>
              {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {status === "completed" && result && (
        <div className="space-y-6">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Video file is no longer available. Transcript and downloads are
            preserved.
          </div>

          <TranscriptView
            result={result}
            activeSegmentIndex={null}
          />

          <DownloadButtons
            result={result}
            originalFilename={originalFilename ?? "transcript"}
          />
        </div>
      )}

      {error && status !== "failed" && status !== "cancelled" && !result && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
