import { Download } from "lucide-react";
import type { TranscriptResult } from "@/features/transcripts/types/transcript";
import {
  downloadFile,
  getBaseFilename,
  toSrt,
  toTxt,
  toVtt,
} from "@/features/transcripts/utils/exportTranscript";

interface DownloadButtonsProps {
  result: TranscriptResult;
  originalFilename: string;
}

export default function DownloadButtons({
  result,
  originalFilename,
}: DownloadButtonsProps) {
  const baseName = getBaseFilename(originalFilename);

  const buttonClass =
    "inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50";

  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() =>
          downloadFile(toTxt(result), `${baseName}.txt`, "text/plain")
        }
        className={buttonClass}
      >
        <Download className="h-4 w-4" aria-hidden />
        Download TXT
      </button>
      <button
        type="button"
        onClick={() =>
          downloadFile(toSrt(result), `${baseName}.srt`, "application/x-subrip")
        }
        className={buttonClass}
      >
        <Download className="h-4 w-4" aria-hidden />
        Download SRT
      </button>
      <button
        type="button"
        onClick={() =>
          downloadFile(toVtt(result), `${baseName}.vtt`, "text/vtt")
        }
        className={buttonClass}
      >
        <Download className="h-4 w-4" aria-hidden />
        Download VTT
      </button>
    </div>
  );
}
