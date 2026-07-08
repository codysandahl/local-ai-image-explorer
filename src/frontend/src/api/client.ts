import type { ApiErrorBody, GenerateRequest, GeneratedImage, ModelsResponse } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  code: string;
  stage: string | null;

  constructor(body: ApiErrorBody) {
    super(body.message);
    this.code = body.code;
    this.stage = body.stage;
  }
}

async function parseErrorBody(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as ApiErrorBody;
    return new ApiError(body);
  } catch {
    return new ApiError({ code: "unknown_error", stage: null, message: response.statusText });
  }
}

export async function getModels(): Promise<ModelsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/models`);
  if (!response.ok) throw await parseErrorBody(response);
  return (await response.json()) as ModelsResponse;
}

export async function generateOnce(
  payload: GenerateRequest,
  signal: AbortSignal
): Promise<GeneratedImage> {
  const response = await fetch(`${API_BASE_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal,
  });
  if (!response.ok) throw await parseErrorBody(response);
  return (await response.json()) as GeneratedImage;
}
