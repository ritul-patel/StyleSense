/**
 * Mock Face Analysis Data
 *
 * Returns realistic facial analysis data for demo/development mode.
 * Used as a fallback when GEMINI_API_KEY is not configured or when
 * the Gemini API call fails with a non-face-related error.
 */

import type {
  GeminiLandmarkResponse,
  LandmarkPoint,
  FeatureClassifications,
  SkinQualityRaw,
} from "../../types/face-analysis";

// ─── Mock Landmarks (68 points for a balanced oval face) ────────────────────

function getMockLandmarks(): LandmarkPoint[] {
  return [
    // Jawline — use IDs that the scoring service expects
    { id: "left_jaw", x: 0.15, y: 0.55 },
    { id: "right_jaw", x: 0.85, y: 0.55 },
    { id: "chin", x: 0.50, y: 0.88 },
    { id: "left_cheekbone", x: 0.22, y: 0.50 },
    { id: "right_cheekbone", x: 0.78, y: 0.50 },

    // Eyebrows
    { id: "left_eyebrow_inner", x: 0.32, y: 0.32 },
    { id: "left_eyebrow_outer", x: 0.19, y: 0.31 },
    { id: "right_eyebrow_inner", x: 0.68, y: 0.32 },
    { id: "right_eyebrow_outer", x: 0.81, y: 0.31 },
    { id: "brow_center", x: 0.50, y: 0.32 },

    // Eyes — IDs matching scoringService expectations
    { id: "left_eye_outer", x: 0.22, y: 0.40 },
    { id: "left_eye_inner", x: 0.34, y: 0.40 },
    { id: "right_eye_inner", x: 0.66, y: 0.40 },
    { id: "right_eye_outer", x: 0.78, y: 0.40 },

    // Nose — IDs matching scoringService expectations
    { id: "nose_bridge", x: 0.50, y: 0.42 },
    { id: "nose_tip", x: 0.50, y: 0.58 },
    { id: "left_nostril", x: 0.45, y: 0.60 },
    { id: "right_nostril", x: 0.55, y: 0.60 },

    // Mouth — IDs matching scoringService expectations
    { id: "left_mouth_corner", x: 0.38, y: 0.70 },
    { id: "right_mouth_corner", x: 0.62, y: 0.70 },

    // Hairline / Forehead — IDs matching scoringService expectations
    { id: "hairline_center", x: 0.50, y: 0.12 },
    { id: "forehead_center", x: 0.50, y: 0.22 },
  ];
}

// ─── Mock Feature Classifications ───────────────────────────────────────────

function getMockFeatures(): FeatureClassifications {
  return {
    eye_shape: "almond",
    eye_size: "medium",
    eye_distance: "average",
    eye_tilt: "neutral",
    eye_depth: "average",
    eyebrow_thickness: "medium",
    eyebrow_shape: "soft arch",
    eyebrow_density: "full",
    eyebrow_position: "average",
    nose_width: "medium",
    nose_length: "proportionate",
    nose_bridge_shape: "straight",
    nose_tip: "rounded",
    lip_shape: "balanced",
    lip_width: "medium",
    lip_fullness: "medium",
    jaw_definition: "moderate",
    jaw_shape: "rounded",
    jaw_sharpness: "moderate",
    chin_width: "average",
    chin_projection: "balanced",
    forehead_height: "medium",
    forehead_width: "proportionate",
    hairline_shape: "rounded",
  };
}

// ─── Mock Skin Quality ──────────────────────────────────────────────────────

function getMockSkinQuality(): SkinQualityRaw {
  return {
    acne: "none",
    texture: "smooth",
    shine: 30,
    dryness: 20,
    oiliness: 25,
  };
}

// ─── Public Export ───────────────────────────────────────────────────────────

/**
 * Returns a valid GeminiLandmarkResponse with realistic mock data.
 * Used when GEMINI_API_KEY is not configured or the API call fails.
 */
export function getMockLandmarkResponse(): GeminiLandmarkResponse {
  return {
    landmarks: getMockLandmarks(),
    face_shape: "Oval",
    features: getMockFeatures(),
    skin_quality: getMockSkinQuality(),
  };
}
