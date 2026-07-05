import { forwardRef, useImperativeHandle, useRef } from "react";
import type { Segment } from "../../types/transcript";

export interface VideoPlayerHandle {
  seekTo: (time: number) => void;
}

interface VideoPlayerProps {
  videoUrl: string;
  segments?: Segment[];
  preview?: boolean;
  onSegmentChange?: (index: number | null) => void;
}

const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  function VideoPlayer(
    { videoUrl, segments = [], preview = false, onSegmentChange },
    ref
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);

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
        />
      </div>
    );
  }
);

export default VideoPlayer;
