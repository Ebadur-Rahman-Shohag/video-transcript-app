import api from "@/shared/api/axios";
import type {
  CreateJobResponse,
  JobListResponse,
  JobStatus,
  TranscriptResult,
  TranscriptionOptions,
} from "@/features/transcripts/types/transcript";

export async function createTranscript(
  file: File,
  options?: TranscriptionOptions
): Promise<CreateJobResponse> {
  const formData = new FormData();
  formData.append("video", file);

  if (options?.language && options.language !== "auto") {
    formData.append("language", options.language);
  }

  if (options?.whisperModel) {
    formData.append("whisperModel", options.whisperModel);
  }

  const { data } = await api.post<CreateJobResponse>("/transcripts", formData);
  return data;
}

export async function listTranscripts(params?: {
  page?: number;
  limit?: number;
  status?: string;
}): Promise<JobListResponse> {
  const { data } = await api.get<JobListResponse>("/transcripts", { params });
  return data;
}

export async function cancelTranscript(
  id: string
): Promise<{ jobId: string; status: string }> {
  const { data } = await api.post<{ jobId: string; status: string }>(
    `/transcripts/${id}/cancel`
  );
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
