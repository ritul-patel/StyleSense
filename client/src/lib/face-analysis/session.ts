import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { FaceAnalysisResult } from "@/types/face-analysis";

// Scoped to the signed-in user's Face Analysis layout. Never persist files or reports in web storage.
export type FaceState = { file?: File; report?: FaceAnalysisResult; savedId?: string; error?: string };
export const FaceSession = createContext<{
  state: FaceState;
  setState: Dispatch<SetStateAction<FaceState>>;
} | null>(null);

export function useFaceSession() {
  const session = useContext(FaceSession);
  if (!session) throw new Error("Face Analysis requires a report session");
  return session;
}
