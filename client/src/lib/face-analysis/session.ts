import { createContext, useContext } from "react";
import type { FaceAnalysisUploadResponse } from "./api";

// Scoped to the signed-in user's Face Analysis layout. Never persist files or reports in web storage.
export type FaceState = { file?: File; report?: FaceAnalysisUploadResponse; error?: string };
export const FaceSession = createContext<{
  state: FaceState;
  setState: (value: FaceState) => void;
} | null>(null);

export function useFaceSession() {
  const session = useContext(FaceSession);
  if (!session) throw new Error("Face Analysis requires a report session");
  return session;
}
