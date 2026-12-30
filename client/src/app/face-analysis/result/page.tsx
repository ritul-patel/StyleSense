"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import FaceReportView from "@/components/face-analysis/FaceReportView";
import { useFaceSession } from "@/lib/face-analysis/session";

import { Typography } from "@/components/ui";
import { fadeInUp } from "@/lib/motion";

export default function FaceAnalysisResultPage() {
  const router = useRouter();
  const { state: { report } } = useFaceSession();
  const result = report?.data;
  useEffect(() => {
    if (!result) router.replace("/face-analysis/history");
  }, [router, result]);

  if (!result) {
    return null;
  }

  return (
    <div className="bg-[#fcf9f8] text-[#1b1c1b] min-h-screen flex flex-col items-center antialiased">
      {/* Violet ambient background blurs */}
      <div className="fixed top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-violet-200/20 blur-[120px] -z-10 pointer-events-none" />
      <div className="fixed bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-violet-300/15 blur-[100px] -z-10 pointer-events-none" />

      <Navbar activePath="face-analysis" />

      <main className="flex-grow pt-24 md:pt-32 pb-28 md:pb-20 px-4 sm:px-6 w-full max-w-[1440px]">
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
              Face Analysis Report
            </Typography>
          </div>

          {/* Report view */}
          {!report.analysisId && <p role="status">This report could not be saved to your history.</p>}
          <FaceReportView data={result} />
        </motion.div>
      </main>
    </div>
  );
}
