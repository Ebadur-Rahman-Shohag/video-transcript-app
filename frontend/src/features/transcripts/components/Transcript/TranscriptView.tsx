import { ChevronDown, ChevronUp, Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import CopyButton from "@/shared/components/ui/CopyButton";
import type { TranscriptResult } from "@/features/transcripts/types/transcript";

interface TranscriptViewProps {
  result: TranscriptResult;
  activeSegmentIndex: number | null;
  onSegmentClick?: (index: number, start: number) => void;
}

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatSegmentTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(1);
  return `${mins}:${secs.padStart(4, "0")}`;
}

function highlightText(text: string, query: string) {
  if (!query.trim()) {
    return text;
  }

  const lowerText = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const parts: ReactNode[] = [];
  let start = 0;
  let index = lowerText.indexOf(lowerQuery, start);

  while (index !== -1) {
    if (index > start) {
      parts.push(text.slice(start, index));
    }
    parts.push(
      <mark key={`${index}-${start}`} className="rounded bg-yellow-200 px-0.5">
        {text.slice(index, index + query.length)}
      </mark>
    );
    start = index + query.length;
    index = lowerText.indexOf(lowerQuery, start);
  }

  if (start < text.length) {
    parts.push(text.slice(start));
  }

  return parts;
}

export default function TranscriptView({
  result,
  activeSegmentIndex,
  onSegmentClick,
}: TranscriptViewProps) {
  const segmentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showFullText, setShowFullText] = useState(false);

  const filteredSegments = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return result.segments.map((segment, index) => ({ segment, index }));
    }

    return result.segments
      .map((segment, index) => ({ segment, index }))
      .filter(({ segment }) => segment.text.toLowerCase().includes(query));
  }, [result.segments, searchQuery]);

  useEffect(() => {
    if (activeSegmentIndex === null) {
      return;
    }
    segmentRefs.current[activeSegmentIndex]?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
    });
  }, [activeSegmentIndex]);

  const fullText = result.transcript || "No speech detected.";

  return (
    <div className="flex h-full flex-col rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Transcript</h2>
            <div className="mt-1 flex gap-4 text-sm text-gray-500">
              <span>Language: {result.language}</span>
              <span>Duration: {formatDuration(result.duration)}</span>
            </div>
          </div>
          <CopyButton text={fullText} />
        </div>

        <div className="relative mt-3">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
            aria-hidden
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search transcript…"
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {searchQuery.trim() && (
          <p className="mt-2 text-xs text-gray-500">
            {filteredSegments.length} of {result.segments.length} segments
          </p>
        )}
      </div>

      <div className="border-b border-gray-200 px-4 py-2">
        <button
          type="button"
          onClick={() => setShowFullText((prev) => !prev)}
          className="inline-flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-gray-900"
        >
          {showFullText ? (
            <>
              <ChevronUp className="h-4 w-4" aria-hidden />
              Hide full text
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" aria-hidden />
              Show full text
            </>
          )}
        </button>
        {showFullText && (
          <p className="mt-2 text-sm leading-relaxed text-gray-700">{fullText}</p>
        )}
      </div>

      <div
        className="flex-1 overflow-y-auto px-4 py-3"
        style={{ maxHeight: "min(400px, 50vh)" }}
      >
        {filteredSegments.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500">
            No segments match your search
          </p>
        ) : (
          filteredSegments.map(({ segment, index }) => (
            <div
              key={`${segment.start}-${index}`}
              ref={(element) => {
                segmentRefs.current[index] = element;
              }}
              className={`group mb-2 cursor-pointer rounded-lg px-3 py-2 transition-colors ${
                activeSegmentIndex === index
                  ? "bg-blue-100 ring-1 ring-blue-300"
                  : "hover:bg-gray-50"
              }`}
              onClick={() => onSegmentClick?.(index, segment.start)}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-gray-400">
                  {formatSegmentTime(segment.start)} –{" "}
                  {formatSegmentTime(segment.end)}
                </span>
                <CopyButton
                  iconOnly
                  text={`[${formatSegmentTime(segment.start)}] ${segment.text}`}
                  label="Copy segment"
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                />
              </div>
              <p className="text-sm text-gray-800">
                {highlightText(segment.text, searchQuery)}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
