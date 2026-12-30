// Loading step labels displayed during face analysis processing
export const FACE_ANALYSIS_LOADING_STEPS = [
  "Detecting face",
  "Mapping facial landmarks",
  "Measuring facial proportions",
  "Analyzing eyes, eyebrows, nose, lips, jawline",
  "Calculating symmetry",
  "Building recommendations",
] as const;

// Visual identity - violet accent color (Tailwind violet-600)
export const FACE_ANALYSIS_ACCENT = "#7C3AED";

// API path constants
export const FACE_ANALYSIS_API_BASE = "/api/v1/face-analysis";
