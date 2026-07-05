import { useRef, useState } from "react";
import UploadForm from "../components/Upload/UploadForm";
import ProgressBar from "../components/Progress/ProgressBar";
import FailedJobCard from "../components/Progress/FailedJobCard";
import TranscriptView from "../components/Transcript/TranscriptView";
import DownloadButtons from "../components/Transcript/DownloadButtons";
import VideoPlayer, {
  type VideoPlayerHandle,
} from "../components/Player/VideoPlayer";
import { useTranscriptJob } from "../hooks/useTranscriptJob";
import { formatElapsed } from "../utils/formatElapsed";

export default function HomePage() {
  const {
    phase,
    progress,
    stage,
    result,
    error,
    videoFile,
    videoUrl,
    elapsedSeconds,
    startJob,
    retryJob,
    reset,
  } = useTranscriptJob();

  const [activeSegmentIndex, setActiveSegmentIndex] = useState<number | null>(
    null
  );
  const playerRef = useRef<VideoPlayerHandle>(null);

  const isProcessing = phase === "processing";
  const isCompleted = phase === "completed" && result && videoUrl;
  const isFailed = phase === "failed";

  const handleSegmentClick = (_index: number, start: number) => {
    playerRef.current?.seekTo(start);
  };

  const handleReset = () => {
    setActiveSegmentIndex(null);
    reset();
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900">
          Video Transcript App
        </h1>
        <p className="mt-2 text-gray-500">
          Upload a video to generate an accurate transcript
        </p>
      </header>

      <div className="space-y-6">
        {phase === "idle" && (
          <UploadForm onUpload={startJob} disabled={isProcessing} />
        )}

        {isProcessing && videoUrl && (
          <div className="grid gap-6 md:grid-cols-2">
            <VideoPlayer videoUrl={videoUrl} preview />
            <ProgressBar
              progress={progress}
              stage={stage ?? undefined}
              elapsedSeconds={elapsedSeconds}
              filename={videoFile?.name}
            />
          </div>
        )}

        {isFailed && (
          <FailedJobCard
            error={error}
            filename={videoFile?.name}
            elapsedSeconds={elapsedSeconds}
            onRetry={() => void retryJob()}
            onNewUpload={handleReset}
          />
        )}

        {isCompleted && (
          <>
            <p className="text-center text-sm text-gray-500">
              Completed in{" "}
              <span className="font-mono font-medium text-gray-700">
                {formatElapsed(elapsedSeconds)}
              </span>
            </p>
            <div className="grid gap-6 md:grid-cols-2">
              <VideoPlayer
                ref={playerRef}
                videoUrl={videoUrl}
                segments={result.segments}
                onSegmentChange={setActiveSegmentIndex}
              />
              <TranscriptView
                result={result}
                activeSegmentIndex={activeSegmentIndex}
                onSegmentClick={handleSegmentClick}
              />
            </div>

            <DownloadButtons
              result={result}
              originalFilename={videoFile?.name ?? "transcript"}
            />

            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-medium text-white hover:bg-gray-900"
            >
              New Upload
            </button>
          </>
        )}
      </div>
    </div>
  );
}
