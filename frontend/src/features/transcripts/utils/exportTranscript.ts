import type { TranscriptResult } from "@/features/transcripts/types/transcript";

function pad(value: number, length = 2) {
  return String(value).padStart(length, "0");
}

export function formatTimestamp(
  seconds: number,
  format: "srt" | "vtt"
): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const millis = Math.round((seconds % 1) * 1000);

  if (format === "vtt") {
    return `${pad(hours)}:${pad(minutes)}:${pad(secs)}.${pad(millis, 3)}`;
  }

  return `${pad(hours)}:${pad(minutes)}:${pad(secs)},${pad(millis, 3)}`;
}

export function toTxt(result: TranscriptResult): string {
  return result.transcript;
}

export function toSrt(result: TranscriptResult): string {
  return result.segments
    .map((segment, index) => {
      const start = formatTimestamp(segment.start, "srt");
      const end = formatTimestamp(segment.end, "srt");
      return `${index + 1}\n${start} --> ${end}\n${segment.text}\n`;
    })
    .join("\n");
}

export function toVtt(result: TranscriptResult): string {
  const cues = result.segments
    .map((segment) => {
      const start = formatTimestamp(segment.start, "vtt");
      const end = formatTimestamp(segment.end, "vtt");
      return `${start} --> ${end}\n${segment.text}`;
    })
    .join("\n\n");

  return `WEBVTT\n\n${cues}`;
}

export function downloadFile(
  content: string,
  filename: string,
  mimeType: string
) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function getBaseFilename(filename: string): string {
  const lastDot = filename.lastIndexOf(".");
  return lastDot === -1 ? filename : filename.slice(0, lastDot);
}
