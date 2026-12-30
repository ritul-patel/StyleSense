"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import { FACE_ANALYSIS_LOADING_STEPS } from "@/lib/face-analysis/constants";

const STEP_INTERVAL_MS = 2000; // ≥1.5s per step as required

type StepState = "completed" | "active" | "pending";

interface FaceLoadingProgressProps {
  /** Optional external control of the current step index (0-based). Defaults to auto-advancing mode. */
  currentStep?: number;
}

function getStepState(stepIndex: number, activeIndex: number): StepState {
  if (stepIndex < activeIndex) return "completed";
  if (stepIndex === activeIndex) return "active";
  return "pending";
}

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const stepVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: EASE_OUT },
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.2 },
  },
};

const iconVariants = {
  initial: { scale: 0.6, opacity: 0 },
  animate: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.3, ease: EASE_OUT },
  },
};

export default function FaceLoadingProgress({ currentStep }: FaceLoadingProgressProps) {
  const [internalStep, setInternalStep] = useState(0);
  const reduced = useReducedMotion();

  const activeStep = currentStep ?? internalStep;

  // Auto-advance mode when no external currentStep is provided
  useEffect(() => {
    if (currentStep !== undefined) return;

    const timer = setInterval(() => {
      setInternalStep((prev) => {
        if (prev >= FACE_ANALYSIS_LOADING_STEPS.length - 1) return prev;
        return prev + 1;
      });
    }, STEP_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [currentStep]);

  return (
    <div
      className="flex flex-col items-center justify-center w-full max-w-sm mx-auto"
      role="status"
      aria-live="polite"
      aria-label="Face analysis progress"
    >
      <ul className="flex flex-col gap-3 w-full">
        {FACE_ANALYSIS_LOADING_STEPS.map((label, index) => {
          const state = getStepState(index, activeStep);

          return (
            <motion.li
              key={label}
              variants={reduced ? undefined : stepVariants}
              initial={reduced ? false : "initial"}
              animate="animate"
              layout
              className={`flex items-center gap-3 rounded-lg px-4 py-2.5 transition-colors duration-500 ${
                state === "active"
                  ? "bg-violet-50 dark:bg-violet-950/30"
                  : "bg-transparent"
              }`}
            >
              {/* Step indicator icon */}
              <div className="flex-shrink-0 flex items-center justify-center w-7 h-7">
                <AnimatePresence mode="wait">
                  {state === "completed" && (
                    <motion.div
                      key="check"
                      variants={reduced ? undefined : iconVariants}
                      initial="initial"
                      animate="animate"
                      exit="initial"
                      className="flex items-center justify-center w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-900/40"
                    >
                      <Check
                        className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400"
                        strokeWidth={3}
                        aria-hidden="true"
                      />
                    </motion.div>
                  )}

                  {state === "active" && (
                    <motion.div
                      key="loader"
                      variants={reduced ? undefined : iconVariants}
                      initial="initial"
                      animate="animate"
                      exit="initial"
                      className="flex items-center justify-center w-7 h-7 rounded-full"
                      style={{
                        background: "linear-gradient(135deg, #7C3AED, #a78bfa)",
                      }}
                    >
                      <Loader2
                        className="w-4 h-4 text-white animate-spin"
                        strokeWidth={2.5}
                        aria-hidden="true"
                      />
                    </motion.div>
                  )}

                  {state === "pending" && (
                    <motion.div
                      key="pending"
                      variants={reduced ? undefined : iconVariants}
                      initial="initial"
                      animate="animate"
                      exit="initial"
                      className="w-2.5 h-2.5 rounded-full bg-gray-300 dark:bg-gray-600"
                    />
                  )}
                </AnimatePresence>
              </div>

              {/* Step label */}
              <span
                className={`transition-all duration-500 ${
                  state === "active"
                    ? "text-sm font-medium text-violet-700 dark:text-violet-300"
                    : state === "completed"
                      ? "text-sm text-gray-500 dark:text-gray-400"
                      : "text-xs text-gray-400 dark:text-gray-500"
                }`}
              >
                {label}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
