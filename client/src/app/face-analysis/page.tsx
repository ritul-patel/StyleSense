"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";

import FaceUploadForm from "@/components/face-analysis/FaceUploadForm";
import { Typography, Card } from "@/components/ui";
import { fadeInUp, staggerContainer, staggerItem } from "@/lib/motion";
import { useFaceSession } from "@/lib/face-analysis/session";

export default function FaceAnalysisPage() {
  const { state: { error }, setState } = useFaceSession();

  useEffect(() => {
    // Release a previous portrait when starting over or navigating back.
    setState(current => current.report || current.file ? {} : current);
  }, [setState]);

  return (
      <div className="bg-[#fcf9f8] text-[#1b1c1b] min-h-screen flex flex-col items-center antialiased">
        {/* Violet ambient background blurs */}
        <div className="fixed top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-violet-200/20 blur-[120px] -z-10 pointer-events-none" />
        <div className="fixed bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-violet-300/15 blur-[100px] -z-10 pointer-events-none" />

        <Navbar activePath="face-analysis" />

        <main className="flex-grow flex items-center justify-center pt-24 md:pt-32 pb-28 md:pb-20 px-4 sm:px-6 w-full max-w-[1440px]">
          <motion.div
            className="w-full flex flex-col items-center"
            variants={staggerContainer}
            initial="initial"
            animate="animate"
          >
            {/* Page heading */}
            <motion.div variants={staggerItem} className="text-center mb-6 md:mb-10">
              <Typography variant="overline" className="text-violet-600 mb-2 md:mb-3 inline-block">
                ON-DEVICE STYLE GUIDE
              </Typography>
              <Typography variant="h1" className="text-[#1b1c1b] mb-3 md:mb-4">
                Face Analysis
              </Typography>
              <Typography variant="body" muted className="max-w-md mx-auto">
                Choose a front-facing photo for hairstyle, glasses and beard suggestions based on your proportions.
              </Typography>
              <p className="mx-auto mt-4 max-w-md text-sm text-gray-600">
                MediaPipe runs in your browser. Your photo stays on this device. Saving a style summary is optional.
              </p>
              <Link className="mt-3 inline-block text-violet-700 underline" href="/face-analysis/history">
                View my face analysis history
              </Link>
            </motion.div>

            {/* Error banner from loading page redirect */}
            {error && (
              <motion.div variants={fadeInUp} className="w-full max-w-[680px] mb-5">
                <Card variant="outlined" padding="md" className="border-red-200 bg-red-50">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <Typography variant="body-sm" className="text-red-800">
                        {error}
                      </Typography>
                    </div>
                    <button
                      type="button"
                      onClick={() => setState({})}
                      className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0"
                      aria-label="Dismiss error"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </Card>
              </motion.div>
            )}

            {/* Upload form */}
            <motion.div variants={staggerItem} className="w-full">
              <FaceUploadForm />
            </motion.div>
          </motion.div>
        </main>
      </div>
  );
}
