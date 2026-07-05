import {
  cancelTranscript,
  createTranscript,
  getTranscriptResult,
  getTranscriptStatus,
} from "@/features/transcripts/api/transcriptApi";
import type {
  AppPhase,
  JobStage,
  JobStatus,
  TranscriptResult,
  TranscriptionOptions,
} from "@/features/transcripts/types/transcript";
import { useCallback, useEffect, useRef, useState } from "react";

const POLL_INTERVAL_MS = 1500;

export function useTranscriptJob() {
  const [phase, setPhase] = useState<AppPhase>("idle");
  const [jobId, setJobId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<JobStage | null>(null);
  const [status, setStatus] = useState<JobStatus["status"] | null>(null);
  const [result, setResult] = useState<TranscriptResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [lastOptions, setLastOptions] = useState<TranscriptionOptions>({});

  const videoUrlRef = useRef<string | null>(null);

  const revokeVideoUrl = useCallback(() => {
    if (videoUrlRef.current) {
      URL.revokeObjectURL(videoUrlRef.current);
      videoUrlRef.current = null;
    }
    setVideoUrl(null);
  }, []);

  const reset = useCallback(() => {
    revokeVideoUrl();
    setPhase("idle");
    setJobId(null);
    setProgress(0);
    setStage(null);
    setStatus(null);
    setResult(null);
    setError(null);
    setVideoFile(null);
    setElapsedSeconds(0);
    setLastOptions({});
  }, [revokeVideoUrl]);

  const beginJob = useCallback(
    async (file: File, options: TranscriptionOptions, isRetry = false) => {
      setError(null);
      setResult(null);
      setProgress(0);
      setStage(null);
      setStatus(null);
      setJobId(null);
      setElapsedSeconds(0);
      setPhase("processing");
      setLastOptions(options);

      if (!isRetry) {
        revokeVideoUrl();
        const objectUrl = URL.createObjectURL(file);
        videoUrlRef.current = objectUrl;
        setVideoFile(file);
        setVideoUrl(objectUrl);
      }

      try {
        const response = await createTranscript(file, options);
        setJobId(response.jobId);
        setStatus(response.status as JobStatus["status"]);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to start transcription"
        );
        setPhase("failed");
      }
    },
    [revokeVideoUrl]
  );

  const startJob = useCallback(
    async (file: File, options: TranscriptionOptions = {}) => {
      if (!file.type.startsWith("video/")) {
        setError("Please select a valid video file.");
        setPhase("failed");
        return;
      }

      await beginJob(file, options, false);
    },
    [beginJob]
  );

  const retryJob = useCallback(
    async (options?: TranscriptionOptions) => {
      if (!videoFile) {
        setError("No video file available to retry.");
        setPhase("failed");
        return;
      }

      await beginJob(videoFile, options ?? lastOptions, true);
    },
    [beginJob, lastOptions, videoFile]
  );

  const cancelJob = useCallback(async () => {
    if (!jobId) {
      return;
    }

    try {
      await cancelTranscript(jobId);
      setError("Transcription cancelled.");
      setPhase("cancelled");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel transcription"
      );
    }
  }, [jobId]);

  useEffect(() => {
    if (phase !== "processing" || !jobId) {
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
        if (jobStatus.stage) {
          setStage(jobStatus.stage);
        }

        if (jobStatus.status === "completed") {
          const transcriptResult = await getTranscriptResult(jobId);
          if (cancelled) {
            return;
          }
          setResult(transcriptResult);
          setPhase("completed");
        } else if (jobStatus.status === "cancelled") {
          setError(jobStatus.error || "Transcription cancelled.");
          setPhase("cancelled");
        } else if (jobStatus.status === "failed") {
          setError(jobStatus.error || "Transcription failed. Please try again.");
          setPhase("failed");
        }
      } catch (err) {
        if (cancelled) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to fetch job status"
        );
        setPhase("failed");
      }
    };

    poll();
    const intervalId = window.setInterval(poll, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [phase, jobId]);

  useEffect(() => {
    if (phase !== "processing") {
      return;
    }

    const timerId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => {
      window.clearInterval(timerId);
    };
  }, [phase]);

  useEffect(() => {
    return () => {
      revokeVideoUrl();
    };
  }, [revokeVideoUrl]);

  return {
    phase,
    jobId,
    progress,
    stage,
    status,
    result,
    error,
    videoFile,
    videoUrl,
    elapsedSeconds,
    lastOptions,
    startJob,
    retryJob,
    cancelJob,
    reset,
  };
}
