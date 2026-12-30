import { measureFace, type Detection } from "./geometry";
import type { FaceAnalysisResult } from "@/types/face-analysis";

export function analyzePhoto(file: File, signal: AbortSignal): Promise<FaceAnalysisResult> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const worker = new Worker("/mediapipe/worker.js");
    const timer = setTimeout(() => fail("Analysis timed out. Check your connection and try again."), 60000);
    function cleanUp() {
      clearTimeout(timer);
      worker.terminate();
      signal.removeEventListener("abort", cancel);
    }
    function fail(message: string) {
      cleanUp();
      reject(new Error(message));
    }
    function cancel() {
      cleanUp();
      reject(signal.reason);
    }
    signal.addEventListener("abort", cancel, { once: true });
    worker.onerror = () => fail("Could not start local analysis. Try updating your browser.");
    worker.onmessage = ({ data }: MessageEvent<Detection | { error: string }>) => {
      cleanUp();
      try {
        if ("error" in data) throw new Error(data.error);
        resolve(measureFace(data));
      } catch (error) {
        reject(error);
      }
    };
    worker.postMessage(file);
  });
}
