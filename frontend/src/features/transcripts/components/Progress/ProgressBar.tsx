import { Film, Loader2, XCircle } from "lucide-react";
import { formatElapsed } from "@/shared/utils/formatElapsed";
import { formatEtaRemaining } from "@/features/transcripts/utils/estimateEta";
import type { JobStage } from "@/features/transcripts/types/transcript";
import StageChecklist from "./StageChecklist";

const STAGE_LABELS: Record<JobStage, string> = {
  uploading: "Uploading video…",
  extracting_audio: "Extracting audio…",
  loading_model: "Loading speech model…",
  transcribing: "Transcribing…",
  completed: "Completed",
  failed: "Failed",
  cancelled: "Cancelled",
};

interface ProgressBarProps {
  progress: number;
  stage?: JobStage;
  elapsedSeconds?: number;
  filename?: string;
  onCancel?: () => void;
}

export default function ProgressBar({
  progress,
  stage,
  elapsedSeconds = 0,
  filename,
  onCancel,
}: ProgressBarProps) {
  const stageLabel = stage ? STAGE_LABELS[stage] : "Processing…";
  const etaLabel =
    stage === "transcribing"
      ? formatEtaRemaining(progress, elapsedSeconds)
      : null;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      {filename && (
        <div className="mb-4 flex items-center gap-2 text-sm text-gray-600">
          <Film className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate font-medium">{filename}</span>
        </div>
      )}

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Loader2
            className="h-4 w-4 animate-spin text-blue-600"
            aria-hidden
          />
          <p className="font-medium text-gray-800" aria-live="polite">
            {stageLabel}
          </p>
        </div>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <span className="font-mono tabular-nums">
            {formatElapsed(elapsedSeconds)}
          </span>
          <span aria-live="polite">{Math.round(progress)}%</span>
        </div>
      </div>

      <div className="mb-4 h-3 overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-300"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={Math.round(progress)}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      <StageChecklist stage={stage} />

      {etaLabel && (
        <p className="mt-4 text-sm text-gray-500" aria-live="polite">
          {etaLabel}
        </p>
      )}

      {onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          <XCircle className="h-4 w-4" aria-hidden />
          Cancel
        </button>
      )}
    </div>
  );
}
