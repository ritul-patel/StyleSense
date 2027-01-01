import { apiFetch } from "@/lib/api";
import type { FaceAnalysisResult, FaceAnalysisHistoryItem, StyleProfile } from "@/types/face-analysis";

const FACE_ANALYSIS_API_BASE = "/api/v1/face-analysis";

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

export async function saveSummary({ face_shape, length, jaw, spacing }: StyleProfile): Promise<string> {
  const response = await apiFetch(FACE_ANALYSIS_API_BASE + "/reports", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ face_shape, length, jaw, spacing }),
  });
  if (!response.ok) throw new Error("Save failed");
  const { analysisId } = await response.json();
  if (!analysisId) throw new Error("Missing report ID");
  return analysisId;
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

export async function deleteFaceSummary(id: string): Promise<void> {
  const response = await apiFetch(FACE_ANALYSIS_API_BASE + "/" + encodeURIComponent(id), {
    method: "DELETE",
  });
  if (response.status !== 204) throw new Error("Unable to delete this summary. Refresh history and try again.");
}
