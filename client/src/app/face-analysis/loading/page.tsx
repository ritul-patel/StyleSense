"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFaceSession } from "@/lib/face-analysis/session";
import { uploadFaceAnalysis, FaceAnalysisApiError } from "@/lib/face-analysis/api";
import FaceLoadingProgress from "@/components/face-analysis/FaceLoadingProgress";

export default function FaceAnalysisLoadingPage() {
  const router = useRouter();
  const { state: { file, report }, setState } = useFaceSession();
  const [serverError, setServerError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const pending = useRef<ReturnType<typeof uploadFaceAnalysis> | null>(null);

  useEffect(() => {
    if (!file) {
      router.replace(report ? "/face-analysis/result" : "/face-analysis");
      return;
    }
    let active = true;
    // Reuse the same request if React remounts the effect in development.
    pending.current ??= uploadFaceAnalysis(file, AbortSignal.timeout(60000));
    pending.current.then(result => {
      if (active) setState({ report: result });
    }).catch((err: unknown) => {
      if (!active) return;
      if (err instanceof FaceAnalysisApiError && err.status === 401) {
        router.replace("/login");
      } else if (err instanceof FaceAnalysisApiError && [400, 422].includes(err.status)) {
        setState({ error: err.message });
      } else {
        setServerError(err instanceof FaceAnalysisApiError ? err.message : "Analysis interrupted. Please try again.");
      }
    });
    return () => { active = false; };
  }, [file, report, attempt, router, setState]);

  function handleRetry() {
    pending.current = null;
    setServerError(null);
    setAttempt(value => value + 1);
  }

  if (serverError) {
    return (
      <div className="min-h-screen bg-[#fcf9f8] flex items-center justify-center px-6">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-red-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2
            className="text-2xl font-bold text-[#1b1c1b] mb-3"
            style={{ fontFamily: "Manrope, sans-serif" }}
          >
            Something went wrong
          </h2>
          <p className="text-[#5a6060] mb-8">{serverError}</p>
          <button
            onClick={handleRetry}
            className="inline-block px-8 py-3 rounded-full text-white font-semibold transition-transform hover:scale-[1.02] mb-4"
            style={{
              background: "linear-gradient(135deg, #7C3AED 0%, #6D28D9 100%)",
            }}
          >
            Retry Analysis
          </button>
          <div className="block mt-4">
            <button
              onClick={() => {
                setState({});
                router.replace("/face-analysis");
              }}
              className="text-[#5a6060] font-semibold hover:text-[#1b1c1b] transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Loading state: render the FaceLoadingProgress component
  return <FaceLoadingProgress />;
}
