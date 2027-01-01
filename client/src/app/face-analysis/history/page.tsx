"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "@/app/components/Navbar";
import RequireAuth from "@/app/components/RequireAuth";
import { HistoryCard } from "@/components/face-analysis/HistoryCard";
import { Typography } from "@/components/ui";
import { staggerContainer, staggerItem, fadeInUp } from "@/lib/motion";
import { fetchFaceAnalysisHistory } from "@/lib/face-analysis/api";
import type { FaceAnalysisHistoryItem } from "@/types/face-analysis";

export default function FaceAnalysisHistoryPage() {
  const [deleted, setDeleted] = useState(false);
  const [history, setHistory] = useState<FaceAnalysisHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchFaceAnalysisHistory();
        if (!cancelled) {
          setHistory(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load analysis history."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadHistory();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <RequireAuth>
      <div className="bg-[#fcf9f8] text-[#1b1c1b] min-h-screen flex flex-col items-center antialiased">
        {/* Violet ambient background blurs */}
        <div className="fixed top-[-10%] right-[-5%] w-[40vw] h-[40vw] rounded-full bg-violet-200/20 blur-[120px] -z-10 pointer-events-none" />
        <div className="fixed bottom-[-10%] left-[-5%] w-[30vw] h-[30vw] rounded-full bg-violet-300/15 blur-[100px] -z-10 pointer-events-none" />

        <Navbar activePath="face-analysis" />

        <main className="flex-grow w-full max-w-[1440px] pt-24 md:pt-32 pb-28 md:pb-20 px-4 sm:px-6">
          <motion.div
            variants={staggerContainer}
            initial="initial"
            animate="animate"
            className="w-full max-w-2xl mx-auto"
          >
            {/* Page heading */}
            <motion.div variants={staggerItem} className="text-center mb-8 md:mb-12">
              <Typography variant="overline" className="text-violet-600 mb-2 md:mb-3 inline-block">
                FACE ANALYSIS
              </Typography>
              <Typography variant="h1" className="text-[#1b1c1b] mb-3 md:mb-4">
                Analysis History
              </Typography>
              <Typography variant="body" muted className="max-w-md mx-auto">
                Revisit the style summaries you chose to save.
              </Typography>
            </motion.div>

            {/* Loading state */}
            {loading && (
              <motion.div variants={fadeInUp} className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="animate-pulse rounded-2xl bg-white border border-gray-100 p-4 sm:p-6 flex items-center gap-4 sm:gap-6"
                  >
                    <div className="w-14 h-14 rounded-full bg-violet-100/60 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-100 rounded w-32" />
                      <div className="h-3 bg-gray-50 rounded w-48" />
                    </div>
                    <div className="w-12 h-8 bg-violet-50 rounded-full shrink-0" />
                  </div>
                ))}
              </motion.div>
            )}

            {/* Error state */}
            {!loading && error && (
              <motion.div variants={fadeInUp} className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-4">
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-red-500"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 8v4M12 16h.01" />
                  </svg>
                </div>
                <Typography variant="body" className="text-gray-700 mb-2">
                  {error}
                </Typography>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors"
                >
                  Retry
                </button>
              </motion.div>
            )}

            {deleted && <p role="status" className="mb-4 text-center text-violet-700">Summary deleted.</p>}
            {/* Empty state */}
            {!loading && !error && history.length === 0 && (
              <motion.div variants={fadeInUp} className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-violet-50 mb-4">
                  <svg
                    width="28"
                    height="28"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-violet-400"
                  >
                    <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                    <path d="M12 11v4M10 13h4" />
                  </svg>
                </div>
                <Typography variant="body" className="text-gray-600 mb-1">
                  No saved summaries yet
                </Typography>
                <Typography variant="body-sm" muted className="mb-6">
                  Analyze a photo, then choose Save summary to see it here.
                </Typography>
                <a
                  href="/face-analysis"
                  className="inline-flex px-5 py-2.5 rounded-xl bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700 transition-colors"
                >
                  Start Analysis
                </a>
              </motion.div>
            )}

            {/* History list */}
            {!loading && !error && history.length > 0 && (
              <motion.div
                variants={staggerContainer}
                initial="initial"
                animate="animate"
                className="space-y-3"
              >
                {history.map((item) => (
                  <HistoryCard
                    key={item.id}
                    onDeleted={id => {
                      setHistory(items => items.filter(entry => entry.id !== id));
                      setDeleted(true);
                    }}
                    id={item.id}
                    face_shape={item.face_shape}
                    created_at={item.created_at}
                  />
                ))}
              </motion.div>
            )}
          </motion.div>
        </main>
      </div>
    </RequireAuth>
  );
}
