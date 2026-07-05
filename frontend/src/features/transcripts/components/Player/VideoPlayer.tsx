import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import type { Segment, TranscriptResult } from "@/features/transcripts/types/transcript";
import { toVtt } from "@/features/transcripts/utils/exportTranscript";

export interface VideoPlayerHandle {
  seekTo: (time: number) => void;
}

interface VideoPlayerProps {
  videoUrl: string;
  segments?: Segment[];
  result?: TranscriptResult;
  preview?: boolean;
  onSegmentChange?: (index: number | null) => void;
}

const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  function VideoPlayer(
    { videoUrl, segments = [], result, preview = false, onSegmentChange },
    ref
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [vttUrl, setVttUrl] = useState<string | null>(null);

    useImperativeHandle(ref, () => ({
      seekTo: (time: number) => {
        const video = videoRef.current;
        if (video) {
          video.currentTime = time;
          if (!preview) {
            void video.play();
          }
        }
      },
    }));

    useEffect(() => {
      if (!result) {
        setVttUrl(null);
        return;
      }

      const blob = new Blob([toVtt(result)], { type: "text/vtt" });
      const url = URL.createObjectURL(blob);
      setVttUrl(url);

      return () => {
        URL.revokeObjectURL(url);
      };
    }, [result]);

    const handleTimeUpdate = () => {
      if (preview || !onSegmentChange) {
        return;
      }

      const video = videoRef.current;
      if (!video) {
        return;
      }

      const currentTime = video.currentTime;
      const activeIndex = segments.findIndex(
        (segment) =>
          currentTime >= segment.start && currentTime < segment.end
      );

      onSegmentChange(activeIndex === -1 ? null : activeIndex);
    };

    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-black shadow-sm">
        <video
          ref={videoRef}
          src={videoUrl}
          controls
          className="w-full"
          onTimeUpdate={handleTimeUpdate}
        >
          {vttUrl && result && (
            <track
              kind="subtitles"
              src={vttUrl}
              srcLang={result.language}
              label="Transcript"
              default
            />
          )}
        </video>
      </div>
    );
  }
);

export default VideoPlayer;
