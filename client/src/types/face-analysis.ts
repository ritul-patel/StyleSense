// Core result type returned by API and held in memory
export interface FaceAnalysisResult {
  overall_score: number; // 0-100
  confidence: number | null; // 0-100
  ai_summary: string; // 50-500 chars
  face_shape: FaceShape;
  symmetry_score: number; // 0-100
  golden_ratio_score: number; // 0-100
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

export interface FaceProportions {
  face_thirds: string; // "1:1.1:0.9" notation
  face_fifths: string;
  eye_spacing: string;
  nose_width_ratio: string;
  lip_width_ratio: string;
  golden_ratio_score: number;
  deviations: ProportionDeviation[];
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

export interface SkinQuality {
  acne: "none" | "mild" | "moderate" | "severe";
  texture: "smooth" | "slightly uneven" | "uneven" | "rough";
  shine: number; // 0-100
  dryness: number; // 0-100
  oiliness: number; // 0-100
}

export interface HairstyleRecommendation {
  name: string;
  suitability_score: number; // 0-100
  difficulty: "easy" | "moderate" | "hard";
  maintenance: "low" | "medium" | "high";
  explanation: string; // max 200 chars
}

export interface BeardRecommendation {
  style: string;
  category: "best" | "good" | "avoid";
}

export interface GlassesRecommendation {
  frame_shapes: string[]; // >= 2
  frame_sizes: string[]; // >= 2
  materials: string[]; // >= 2
  colors: string[]; // >= 2
}

export interface StyleSuggestions {
  hairstyle: string;
  beard: string;
  glasses: string;
  accessories: string;
}

export interface FaceAnalysisHistoryItem {
  id: string;
  face_shape: string;
  overall_score: number;
  created_at: string;
}
