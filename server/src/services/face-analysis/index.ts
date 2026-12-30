/**
 * Face Analysis Service — barrel file
 *
 * Re-exports all public functions and types from the service layer.
 */

// Landmark detection
export { detectFaceLandmarks, FaceAnalysisError } from "./landmarkDetector";

// Scoring
export {
  calculateSymmetryScore,
  calculateGoldenRatioScore,
  calculateOverallScore,
  calculateFeatureHarmony,
  calculateProportions,
  calculateFeatureScores,
  calculateWeightedOverall,
  getAsymmetryDetails,
  euclideanDistance,
  classifyDeviation,
} from "./scoringService";
export type { FeatureScores, AsymmetryDetail } from "./scoringService";

// Confidence
export { calculateConfidence } from "./confidenceCalculator";
export type { ConfidenceBreakdown } from "./confidenceCalculator";

// Validation
export {
  validateScores,
  validateLandmarkCoverage,
  validateProportions,
} from "./validationLayer";
export type { ValidationWarning, ValidationResult } from "./validationLayer";

// Explanations
export {
  explainFaceShape,
  explainSymmetry,
  explainGoldenRatio,
  generateEyeRecommendations,
  generateEyebrowSuggestions,
  generateLipSuggestions,
  assessChinBalance,
  generateDataDrivenSummary,
  identifyMeasuredStrengths,
} from "./explanationGenerator";

// Recommendations
export {
  getHairstyleRecommendations,
  getBeardRecommendations,
  getGlassesRecommendations,
  identifyStrengths,
  generateStyleSuggestions,
} from "./recommendationEngine";
