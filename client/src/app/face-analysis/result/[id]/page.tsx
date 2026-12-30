"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import FaceReportView from "@/components/face-analysis/FaceReportView";
import { fetchFaceAnalysisById, FaceAnalysisApiError } from "@/lib/face-analysis/api";
import type { FaceAnalysisResult } from "@/types/face-analysis";
import { Typography } from "@/components/ui";
import { fadeInUp } from "@/lib/motion";

type PageState =
  | { status: "loading" }
  | { status: "success"; data: FaceAnalysisResult }
  | { status: "not_found" }
  | { status: "error"; message: string };

export default function FaceAnalysisHistoricalResultPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [state, setState] = useState<PageState>({ status: "loading" });

  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    fetchFaceAnalysisById(id).then(
      response => {
        if (active) setState({ status: "success", data: response.data });
      },
      err => {
        if (!active) return;
        if (err instanceof FaceAnalysisApiError && err.status === 404) {
          setState({ status: "not_found" });
        } else {
          setState({ status: "error", message: "Unable to load this summary. Please try again." });
        }
      }
    );
    return () => { active = false; };
  }, [id, attempt]);

  return (
    <div className="bg-[#fcf9f8] text-[#1b1c1b] min-h-screen flex flex-col items-center antialiased">
      {/* Violet ambient background blurs */}
      <div className="fixed top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-violet-200/20 blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-violet-300/15 blur-[100px] -z-10 pointer-events-none" />

      <Navbar activePath="face-analysis" />

      <main className="flex-grow pt-24 md:pt-32 pb-28 md:pb-20 px-4 sm:px-6 w-full max-w-[1440px]">
        {/* Loading state */}
        {state.status === "loading" && (
          <div className="flex flex-col items-center justify-center min-h-[40vh]">
            <div className="w-10 h-10 border-4 border-violet-200 border-t-violet-600 rounded-full animate-spin" />
            <Typography variant="body" className="mt-4 text-gray-500">
              Loading analysis...
            </Typography>
          </div>
        )}

        {/* Not found state */}
        {state.status === "not_found" && (
          <motion.div
            className="flex flex-col items-center justify-center min-h-[40vh] text-center"
            variants={fadeInUp}
            initial="initial"
            animate="animate"
          >
            <Typography variant="h2" className="text-[#1b1c1b] mb-4">
              Analysis not found
            </Typography>
            <Typography variant="body" className="text-gray-500 mb-6 max-w-md">
              The analysis you&apos;re looking for doesn&apos;t exist or may have been removed.
            </Typography>
            <Link
              href="/face-analysis/history"
              className="inline-flex items-center px-6 py-3 rounded-full bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
            >
              Back to History
            </Link>
          </motion.div>
        )}

        {/* Error state */}
        {state.status === "error" && (
          <motion.div
            className="flex flex-col items-center justify-center min-h-[40vh] text-center"
            variants={fadeInUp}
            initial="initial"
            animate="animate"
          >
            <Typography variant="h2" className="text-[#1b1c1b] mb-4">
              Something went wrong
            </Typography>
            <Typography variant="body" className="text-gray-500 mb-6 max-w-md">
              {state.message}
            </Typography>
            <button
              onClick={() => { setState({ status: "loading" }); retry(n => n + 1); }}
              className="inline-flex items-center px-6 py-3 rounded-full bg-violet-600 text-white font-medium hover:bg-violet-700 transition-colors"
            >
              Retry
            </button>
          </motion.div>
        )}

        {/* Success state */}
        {state.status === "success" && (
          <motion.div
            className="w-full flex flex-col items-center"
            variants={fadeInUp}
            initial="initial"
            animate="animate"
          >
            {/* Page heading */}
            <div className="text-center mb-8 md:mb-12">
              <Typography variant="overline" className="text-violet-600 mb-2 md:mb-3 inline-block">
                YOUR RESULTS
              </Typography>
              <Typography variant="h1" className="text-[#1b1c1b]">
                Saved style summary
              </Typography>
            </div>

            {/* Report view */}
            <FaceReportView data={state.data} />
          </motion.div>
        )}
      </main>
    </div>
  );
}
