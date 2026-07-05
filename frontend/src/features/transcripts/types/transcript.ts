export interface Segment {
  start: number;
  end: number;
  text: string;
}

export interface TranscriptResult {
  language: string;
  duration: number;
  transcript: string;
  segments: Segment[];
}

export type JobStage =
  | "uploading"
  | "extracting_audio"
  | "loading_model"
  | "transcribing"
  | "completed"
  | "failed"
  | "cancelled";

export interface JobStatus {
  status: "processing" | "completed" | "failed" | "cancelled";
  progress: number;
  stage?: JobStage;
  error?: string | null;
  originalFilename?: string;
  whisperModel?: string | null;
  language?: string | null;
}

export interface CreateJobResponse {
  jobId: string;
  status: string;
}

export interface TranscriptionOptions {
  language?: string;
  whisperModel?: string;
}

export interface JobSummary {
  jobId: string;
  status: JobStatus["status"];
  originalFilename: string;
  language: string | null;
  duration: number | null;
  whisperModel: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JobListResponse {
  jobs: JobSummary[];
  total: number;
  page: number;
  limit: number;
}

export type AppPhase =
  | "idle"
  | "processing"
  | "completed"
  | "failed"
  | "cancelled";

export const WHISPER_MODELS = [
  "tiny",
  "base",
  "small",
  "medium",
  "large-v3",
] as const;

export const LANGUAGE_OPTIONS = [
  { value: "auto", label: "Auto-detect" },
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
  { value: "de", label: "German" },
  { value: "pt", label: "Portuguese" },
  { value: "hi", label: "Hindi" },
  { value: "bn", label: "Bengali" },
  { value: "ja", label: "Japanese" },
  { value: "zh", label: "Chinese" },
  { value: "ar", label: "Arabic" },
  { value: "ko", label: "Korean" },
] as const;
