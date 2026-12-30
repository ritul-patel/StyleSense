// Server-side types for the Face Analysis module.
// Mirrors client types at client/src/types/face-analysis.ts where needed,
// plus internal types for Gemini API integration and DB inserts.

// --- Internal / Gemini API types ---

export interface LandmarkPoint {
  id: string;   // e.g., "left_eye_outer", "nose_tip"
  x: number;    // normalized 0-1
  y: number;    // normalized 0-1
}

export interface FeatureClassifications {
  eye_shape: string;
  eye_size: string;
  eye_distance: string;
  eye_tilt: string;
  eye_depth: string;
  eyebrow_thickness: string;
  eyebrow_shape: string;
  eyebrow_density: string;
  eyebrow_position: string;
  nose_width: string;
  nose_length: string;
  nose_bridge_shape: string;
  nose_tip: string;
  lip_shape: string;
  lip_width: string;
  lip_fullness: string;
  jaw_definition: string;
  jaw_shape: string;
  jaw_sharpness: string;
  chin_width: string;
  chin_projection: string;
  forehead_height: string;
  forehead_width: string;
  hairline_shape: string;
}

export interface SkinQualityRaw {
  acne: string;
  texture: string;
  shine: number;
  dryness: number;
  oiliness: number;
}

export interface GeminiLandmarkResponse {
  landmarks: LandmarkPoint[];
  face_shape: string;
  features: FeatureClassifications;
  skin_quality: SkinQualityRaw | null;
}

// --- Database insert shape ---

export interface FaceAnalysisInsert {
  user_id: string;
  image_url: string | null;
  face_shape: string;
  symmetry_score: number;
  golden_ratio_score: number;
  overall_score: number;
  eye_data: object;
  eyebrow_data: object;
  nose_data: object;
  lips_data: object;
  jaw_data: object;
  forehead_data: object;
  hairline_data: object;
  skin_quality: object | null;
  proportions: object;
  hairstyle_recommendations: object;
  beard_recommendations: object | null;
  glasses_recommendations: object;
  strengths: string[];
  style_suggestions: object;
  ai_summary: string;
}

// --- Mirrored client result types (used server-side for response shaping) ---

export type FaceShape =
  | "Oval"
  | "Round"
  | "Square"
  | "Diamond"
  | "Heart"
  | "Triangle"
  | "Oblong";

export interface EyeAnalysis {
  shape: string;
  size: string;
  distance: string;
  tilt: string;
  depth: string;
  recommendations: string[];
}

export interface EyebrowAnalysis {
  thickness: string;
  shape: string;
  density: string;
  position: string;
  suggestions: string[];
}

export interface NoseAnalysis {
  width: string;
  length: string;
  bridge_shape: string;
  tip: string;
}

export interface LipsAnalysis {
  shape: string;
  width: string;
  fullness: string;
  suggestions: string[];
}

export interface JawAnalysis {
  definition: string;
  shape: string;
  sharpness: string;
}

export interface ChinAnalysis {
  width: string;
  projection: string;
  balance_assessment: string;
}

export interface ForeheadAnalysis {
  height: string;
  width: string;
}

export interface HairlineAnalysis {
  shape: "receding" | "widow's peak" | "rounded" | "straight" | "uneven";
}

export interface ProportionDeviation {
  name: string;
  measured: string;
  ideal: string;
  landmarks: string;
  category:
    | "close to ideal"
    | "slightly above ideal"
    | "slightly below ideal"
    | "far from ideal";
}

export interface FaceProportions {
  face_thirds: string;
  face_fifths: string;
  eye_spacing: string;
  nose_width_ratio: string;
  lip_width_ratio: string;
  golden_ratio_score: number;
  deviations: ProportionDeviation[];
}

export interface SkinQuality {
  acne: "none" | "mild" | "moderate" | "severe";
  texture: "smooth" | "slightly uneven" | "uneven" | "rough";
  shine: number;
  dryness: number;
  oiliness: number;
}

export interface HairstyleRecommendation {
  name: string;
  suitability_score: number;
  difficulty: "easy" | "moderate" | "hard";
  maintenance: "low" | "medium" | "high";
  explanation: string;
}

export interface BeardRecommendation {
  style: string;
  category: "best" | "good" | "avoid";
}

export interface GlassesRecommendation {
  frame_shapes: string[];
  frame_sizes: string[];
  materials: string[];
  colors: string[];
}

export interface StyleSuggestions {
  hairstyle: string;
  beard: string;
  glasses: string;
  accessories: string;
}

export interface FaceAnalysisResult {
  overall_score: number;
  confidence: number | null;
  ai_summary: string;
  face_shape: FaceShape;
  symmetry_score: number;
  golden_ratio_score: number;
  eye_data: EyeAnalysis;
  eyebrow_data: EyebrowAnalysis;
  nose_data: NoseAnalysis;
  lips_data: LipsAnalysis;
  jaw_data: JawAnalysis;
  chin_data: ChinAnalysis;
  forehead_data: ForeheadAnalysis;
  hairline_data: HairlineAnalysis;
  proportions: FaceProportions;
  skin_quality: SkinQuality | null;
  hairstyle_recommendations: HairstyleRecommendation[];
  beard_recommendations: BeardRecommendation[] | null;
  glasses_recommendations: GlassesRecommendation;
  strengths: string[];
  style_suggestions: StyleSuggestions;
  image_url: string | null;
}

export interface FaceAnalysisHistoryItem {
  id: string;
  face_shape: string;
  overall_score: number;
  created_at: string;
}
