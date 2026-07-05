import api from "./axios";
import type {
  CreateJobResponse,
  JobStatus,
  TranscriptResult,
} from "../types/transcript";

export async function createTranscript(file: File): Promise<CreateJobResponse> {
  const formData = new FormData();
  formData.append("video", file);
  const { data } = await api.post<CreateJobResponse>("/transcripts", formData);
  return data;
}

export async function getTranscriptStatus(id: string): Promise<JobStatus> {
  const { data } = await api.get<JobStatus>(`/transcripts/${id}`);
  return data;
}

export async function getTranscriptResult(id: string): Promise<TranscriptResult> {
  const { data } = await api.get<TranscriptResult>(`/transcripts/${id}/result`);
  return data;
}
