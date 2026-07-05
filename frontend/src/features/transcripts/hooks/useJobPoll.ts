import { useEffect, useState } from "react";
import {
  getTranscriptResult,
  getTranscriptStatus,
} from "@/features/transcripts/api/transcriptApi";
import type {
  JobStage,
  JobStatus,
  TranscriptResult,
} from "@/features/transcripts/types/transcript";

const POLL_INTERVAL_MS = 1500;

interface UseJobPollResult {
  status: JobStatus["status"] | null;
  progress: number;
  stage: JobStage | null;
  result: TranscriptResult | null;
  error: string | null;
  originalFilename: string | null;
  loading: boolean;
}

export function useJobPoll(jobId: string | undefined): UseJobPollResult {
  const [status, setStatus] = useState<JobStatus["status"] | null>(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<JobStage | null>(null);
  const [result, setResult] = useState<TranscriptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [originalFilename, setOriginalFilename] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!jobId) {
      return;
    }

    let cancelled = false;

    const poll = async () => {
      try {
        const jobStatus = await getTranscriptStatus(jobId);
        if (cancelled) {
          return;
        }

        setStatus(jobStatus.status);
        setProgress(jobStatus.progress);
        setStage(jobStatus.stage ?? null);
        setOriginalFilename(jobStatus.originalFilename ?? null);

        if (jobStatus.status === "completed") {
          const transcriptResult = await getTranscriptResult(jobId);
          if (cancelled) {
            return;
          }
          setResult(transcriptResult);
          setLoading(false);
        } else if (
          jobStatus.status === "failed" ||
          jobStatus.status === "cancelled"
        ) {
          setError(jobStatus.error || "Transcription did not complete.");
          setLoading(false);
        } else {
          setLoading(false);
        }
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load job"
        );
        setLoading(false);
      }
    };

    poll();
    const intervalId = window.setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [jobId]);

  return {
    status,
    progress,
    stage,
    result,
    error,
    originalFilename,
    loading,
  };
}
