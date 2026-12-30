import { apiFetch } from "@/lib/api";
import { FACE_ANALYSIS_API_BASE } from "./constants";
import type { FaceAnalysisResult, FaceAnalysisHistoryItem } from "@/types/face-analysis";

export type FaceAnalysisUploadResponse = {
  success: boolean;
  analysisId: string | null;
  data: FaceAnalysisResult;
};

export type FaceAnalysisByIdResponse = {
  success: boolean;
  analysisId: string;
  data: FaceAnalysisResult;
};

/**
 * Custom error class that includes HTTP status code for error handling.
 */
export class FaceAnalysisApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code: string = "UNKNOWN") {
    super(message);
    this.name = "FaceAnalysisApiError";
    this.status = status;
    this.code = code;
  }
}

/**
 * Upload an image for face analysis.
 * Sends a multipart POST to /api/v1/face-analysis/upload.
 * Throws FaceAnalysisApiError with status code on failure.
 */
export async function uploadFaceAnalysis(file: File, signal?: AbortSignal): Promise<FaceAnalysisUploadResponse> {
  const formData = new FormData();
  formData.append("image", file);

  const res = await apiFetch(`${FACE_ANALYSIS_API_BASE}/upload`, {
    method: "POST",
    body: formData,
    signal,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body?.message || body?.error || `Upload failed: ${res.status}`;
    const code = body?.error || "UNKNOWN";
    throw new FaceAnalysisApiError(message, res.status, code);
  }

  return res.json();
}

/**
 * Fetch the user's face analysis history.
 * GET /api/v1/face-analysis/history
 */
export async function fetchFaceAnalysisHistory(): Promise<FaceAnalysisHistoryItem[]> {
  const res = await apiFetch(`${FACE_ANALYSIS_API_BASE}/history`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body?.message || body?.error || `Failed to fetch history: ${res.status}`);
  }

  return res.json();
}

/**
 * Fetch a single face analysis by ID.
 * GET /api/v1/face-analysis/:id
 * Throws FaceAnalysisApiError with status code on failure (e.g. 404 for not found).
 */
export async function fetchFaceAnalysisById(id: string): Promise<FaceAnalysisByIdResponse> {
  const safeId = id.trim();
  if (!safeId) throw new FaceAnalysisApiError("Analysis ID is required.", 400, "INVALID_ID");

  const res = await apiFetch(`${FACE_ANALYSIS_API_BASE}/${encodeURIComponent(safeId)}`);

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const message = body?.message || body?.error || `Failed to fetch analysis: ${res.status}`;
    const code = body?.error || "UNKNOWN";
    throw new FaceAnalysisApiError(message, res.status, code);
  }

  return res.json();
}
