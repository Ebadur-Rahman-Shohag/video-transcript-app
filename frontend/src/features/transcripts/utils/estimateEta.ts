import { formatElapsed } from "@/shared/utils/formatElapsed";

const MIN_PROGRESS = 10;
const MIN_ELAPSED_SECONDS = 5;
const LONG_ETA_THRESHOLD_SECONDS = 7200;

export function estimateRemainingSeconds(
  progress: number,
  elapsedSeconds: number
): number | null {
  if (progress < MIN_PROGRESS || elapsedSeconds < MIN_ELAPSED_SECONDS) {
    return null;
  }

  return Math.round((elapsedSeconds / progress) * (100 - progress));
}

export function formatEtaRemaining(
  progress: number,
  elapsedSeconds: number
): string | null {
  const remaining = estimateRemainingSeconds(progress, elapsedSeconds);
  if (remaining === null) {
    return null;
  }

  if (remaining >= LONG_ETA_THRESHOLD_SECONDS) {
    return "~2h+ remaining";
  }

  return `About ${formatElapsed(remaining)} remaining`;
}
