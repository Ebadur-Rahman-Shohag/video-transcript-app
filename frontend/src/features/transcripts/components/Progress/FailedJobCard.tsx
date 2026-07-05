import { AlertCircle, FileVideo, RotateCcw } from "lucide-react";
import { formatElapsed } from "@/shared/utils/formatElapsed";

interface FailedJobCardProps {
  error: string | null;
  filename?: string;
  elapsedSeconds: number;
  onRetry: () => void;
  onNewUpload: () => void;
}

export default function FailedJobCard({
  error,
  filename,
  elapsedSeconds,
  onRetry,
  onNewUpload,
}: FailedJobCardProps) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-6">
      <div className="flex items-start gap-3">
        <AlertCircle
          className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
          aria-hidden
        />
        <div className="flex-1">
          <p className="font-medium text-red-800">Transcription failed</p>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}

          {filename && (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-700">
              <FileVideo className="h-4 w-4 shrink-0" aria-hidden />
              <span className="truncate">{filename}</span>
            </div>
          )}

          {elapsedSeconds > 0 && (
            <p className="mt-2 text-sm text-red-500">
              Elapsed: {formatElapsed(elapsedSeconds)}
            </p>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <RotateCcw className="h-4 w-4" aria-hidden />
              Retry
            </button>
            <button
              type="button"
              onClick={onNewUpload}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Choose different file
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
