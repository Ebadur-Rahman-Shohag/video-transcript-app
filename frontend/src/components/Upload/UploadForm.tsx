import { Film, Sparkles, Upload } from "lucide-react";
import { useRef, useState } from "react";

interface UploadFormProps {
  onUpload: (file: File) => void;
  disabled?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadForm({
  onUpload,
  disabled = false,
}: UploadFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleFile = (file: File | undefined) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith("video/")) {
      setValidationError("Please select a valid video file (e.g. MP4, WebM, MOV).");
      setPendingFile(null);
      return;
    }

    setValidationError(null);
    setPendingFile(file);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const handleSubmit = () => {
    if (pendingFile && !disabled) {
      onUpload(pendingFile);
      setPendingFile(null);
      setValidationError(null);
    }
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
      <div
        className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 transition-colors ${
          dragOver
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-gray-400"
        } ${disabled ? "pointer-events-none opacity-50" : ""}`}
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          className="hidden"
          disabled={disabled}
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
        <Upload className="mb-3 h-10 w-10 text-gray-400" aria-hidden />
        <p className="text-lg font-medium text-gray-800">
          Drag and drop a video here
        </p>
        <p className="mt-1 text-sm text-gray-500">or click to browse</p>
      </div>

      {validationError && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {validationError}
        </p>
      )}

      {pendingFile && (
        <div className="mt-4 flex items-center justify-between rounded-lg bg-gray-50 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Film className="h-5 w-5 shrink-0 text-gray-400" aria-hidden />
            <div className="min-w-0">
              <p className="truncate font-medium text-gray-800">
                {pendingFile.name}
              </p>
              <p className="text-sm text-gray-500">
                {formatFileSize(pendingFile.size)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={disabled}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" aria-hidden />
            Transcribe
          </button>
        </div>
      )}
    </div>
  );
}
