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
  | "failed";

export interface JobStatus {
  status: "processing" | "completed" | "failed";
  progress: number;
  stage?: JobStage;
}

export interface CreateJobResponse {
  jobId: string;
  status: string;
}

export type AppPhase = "idle" | "processing" | "completed" | "failed";
