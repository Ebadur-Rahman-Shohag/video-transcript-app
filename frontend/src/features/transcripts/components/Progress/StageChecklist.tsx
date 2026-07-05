import { Check, Circle, Loader2 } from "lucide-react";
import type { JobStage } from "@/features/transcripts/types/transcript";

const PIPELINE_STAGES = [
  { key: "uploading" as const, label: "Uploading video" },
  { key: "extracting_audio" as const, label: "Extracting audio" },
  { key: "loading_model" as const, label: "Loading speech model" },
  { key: "transcribing" as const, label: "Transcribing" },
];

function getActiveIndex(stage: JobStage | undefined): number {
  if (!stage || stage === "completed" || stage === "failed") {
    return PIPELINE_STAGES.length - 1;
  }

  const index = PIPELINE_STAGES.findIndex((item) => item.key === stage);
  return index === -1 ? 0 : index;
}

interface StageChecklistProps {
  stage?: JobStage;
}

export default function StageChecklist({ stage }: StageChecklistProps) {
  const activeIndex = getActiveIndex(stage);

  return (
    <ul className="space-y-2" aria-label="Transcription progress steps">
      {PIPELINE_STAGES.map((item, index) => {
        const isDone = index < activeIndex;
        const isActive = index === activeIndex;

        return (
          <li
            key={item.key}
            className={`flex items-center gap-2 text-sm ${
              isActive
                ? "font-medium text-blue-700"
                : isDone
                  ? "text-gray-500"
                  : "text-gray-400"
            }`}
          >
            {isDone ? (
              <Check className="h-4 w-4 shrink-0 text-green-600" aria-hidden />
            ) : isActive ? (
              <Loader2
                className="h-4 w-4 shrink-0 animate-spin text-blue-600"
                aria-hidden
              />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-gray-300" aria-hidden />
            )}
            <span>{item.label}</span>
          </li>
        );
      })}
    </ul>
  );
}
