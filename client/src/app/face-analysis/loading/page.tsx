"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useFaceSession } from "@/lib/face-analysis/session";
import { analyzePhoto } from "@/lib/face-analysis/analyze";

export default function FaceLoadingPage() {
  const { state: { file, report }, setState } = useFaceSession();
  const router = useRouter();

  useEffect(() => {
    if (!file) {
      router.replace(report ? "/face-analysis/result" : "/face-analysis");
      return;
    }
    const controller = new AbortController();
    analyzePhoto(file, controller.signal).then(
      result => {
        if (!controller.signal.aborted) setState({ report: result });
      },
      error => {
        if (!controller.signal.aborted) setState({ error: error.message || "Please try another portrait." });
      }
    );
    return () => controller.abort();
  }, [file, report, router, setState]);

  return (
    <main className="min-h-screen flex flex-col justify-center items-center bg-[#fcf9f8] text-center p-6">
      <LoaderCircle className="text-violet-600 motion-safe:animate-spin" size={40} />
      <h1 className="text-2xl font-semibold mt-5" role="status">Analyzing on your device</h1>
      <p className="mt-2 max-w-sm text-gray-600">
        The first run downloads the face model. Your photo stays in this browser.
      </p>
      <button onClick={() => setState({})} className="mt-6 text-violet-700 underline">Cancel</button>
    </main>
  );
}
