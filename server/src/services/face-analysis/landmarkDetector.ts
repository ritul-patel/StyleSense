/**
 * Gemini Vision Landmark Detector
 *
 * Sends an image buffer to the Google Gemini Vision API with a structured prompt
 * requesting facial landmark detection, face shape classification, feature
 * classifications, and optional skin quality assessment.
 */

import { GoogleGenAI, Type } from "@google/genai";
import type {
  GeminiLandmarkResponse,
  LandmarkPoint,
  FeatureClassifications,
  SkinQualityRaw,
} from "../../types/face-analysis";

// ─── Custom Error Class ─────────────────────────────────────────────────────

export class FaceAnalysisError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "FaceAnalysisError";
  }
}

// ─── Constants ──────────────────────────────────────────────────────────────

const MODEL = "gemini-2.5-flash";
const TIMEOUT_MS = 25_000;

// ─── Response Schema for structured output ──────────────────────────────────

const LANDMARK_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    face_count: {
      type: Type.NUMBER,
      description: "Number of faces detected in the image (0, 1, or more)",
    },
    landmarks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Landmark identifier e.g. left_eye_outer, nose_tip" },
          x: { type: Type.NUMBER, description: "Normalized x coordinate 0-1" },
          y: { type: Type.NUMBER, description: "Normalized y coordinate 0-1" },
        },
        required: ["id", "x", "y"],
      },
      description: "68+ facial landmark points covering eyes, brows, nose, lips, jawline, forehead, hairline",
    },
    face_shape: {
      type: Type.STRING,
      description: "One of: Oval, Round, Square, Diamond, Heart, Triangle, Oblong",
    },
    features: {
      type: Type.OBJECT,
      properties: {
        eye_shape: { type: Type.STRING },
        eye_size: { type: Type.STRING },
        eye_distance: { type: Type.STRING },
        eye_tilt: { type: Type.STRING },
        eye_depth: { type: Type.STRING },
        eyebrow_thickness: { type: Type.STRING },
        eyebrow_shape: { type: Type.STRING },
        eyebrow_density: { type: Type.STRING },
        eyebrow_position: { type: Type.STRING },
        nose_width: { type: Type.STRING },
        nose_length: { type: Type.STRING },
        nose_bridge_shape: { type: Type.STRING },
        nose_tip: { type: Type.STRING },
        lip_shape: { type: Type.STRING },
        lip_width: { type: Type.STRING },
        lip_fullness: { type: Type.STRING },
        jaw_definition: { type: Type.STRING },
        jaw_shape: { type: Type.STRING },
        jaw_sharpness: { type: Type.STRING },
        chin_width: { type: Type.STRING },
        chin_projection: { type: Type.STRING },
        forehead_height: { type: Type.STRING },
        forehead_width: { type: Type.STRING },
        hairline_shape: { type: Type.STRING },
      },
      required: [
        "eye_shape", "eye_size", "eye_distance", "eye_tilt", "eye_depth",
        "eyebrow_thickness", "eyebrow_shape", "eyebrow_density", "eyebrow_position",
        "nose_width", "nose_length", "nose_bridge_shape", "nose_tip",
        "lip_shape", "lip_width", "lip_fullness",
        "jaw_definition", "jaw_shape", "jaw_sharpness",
        "chin_width", "chin_projection",
        "forehead_height", "forehead_width", "hairline_shape",
      ],
      description: "Classification of each facial feature",
    },
    skin_quality: {
      type: Type.OBJECT,
      nullable: true,
      properties: {
        acne: { type: Type.STRING, description: "One of: none, mild, moderate, severe" },
        texture: { type: Type.STRING, description: "One of: smooth, slightly uneven, uneven, rough" },
        shine: { type: Type.NUMBER, description: "0-100 shine level" },
        dryness: { type: Type.NUMBER, description: "0-100 dryness level" },
        oiliness: { type: Type.NUMBER, description: "0-100 oiliness level" },
      },
      required: ["acne", "texture", "shine", "dryness", "oiliness"],
      description: "Optional skin quality assessment, null if not assessable",
    },
  },
  required: ["face_count", "landmarks", "face_shape", "features"],
} as const;

// ─── Prompt ─────────────────────────────────────────────────────────────────

const ANALYSIS_PROMPT = `You are a facial analysis expert. Analyze this photo and provide detailed facial landmark detection and classification.

INSTRUCTIONS:
1. Count the number of faces in the image and report in "face_count".
2. If exactly ONE face is detected, perform full analysis. If zero or multiple faces, still report face_count but leave other fields with placeholder values.
3. Detect 68+ facial landmarks covering: eyes (inner/outer corners, upper/lower lids), eyebrows (inner/outer/arch), nose (bridge, tip, nostrils), lips (corners, cupid's bow, upper/lower), jawline (multiple points from ear to chin), forehead (hairline points), and additional structural points.
4. Each landmark should have a descriptive id and normalized x,y coordinates (0-1 range, where 0,0 is top-left).
5. Classify the face shape as one of: Oval, Round, Square, Diamond, Heart, Triangle, Oblong.
6. Classify each facial feature with descriptive terms.
7. Optionally assess skin quality if visible enough.

Return ONLY a single face analysis. Focus on precision of landmark coordinates and accurate feature classification.`;

// ─── Main Export ────────────────────────────────────────────────────────────

export async function detectFaceLandmarks(
  imageBuffer: Buffer,
  mimeType: string
): Promise<GeminiLandmarkResponse> {
  const apiKey = process.env.GEMINI_API_KEY;

  // If no API key is configured, throw an error — never fake results
  if (!apiKey) {
    throw new FaceAnalysisError(
      "CONFIGURATION_ERROR",
      "Face analysis is not configured. Please contact support."
    );
  }

  const client = new GoogleGenAI({ apiKey });

  const base64Image = imageBuffer.toString("base64");

  const parts = [
    { inlineData: { mimeType, data: base64Image } },
    { text: ANALYSIS_PROMPT },
  ];

  let responseText: string;

  try {
    responseText = await callWithTimeout(client, parts);
  } catch (err: any) {
    if (err instanceof FaceAnalysisError) throw err;

    if (err.name === "AbortError" || err.message?.includes("timeout") || err.message?.includes("aborted")) {
      throw new FaceAnalysisError("PROCESSING_TIMEOUT", "Analysis timed out. Please try again.");
    }

    // API call failed — throw error instead of silently faking results
    console.error("[face-analysis:landmark] Gemini API call failed:", err.message);
    throw new FaceAnalysisError(
      "ANALYSIS_FAILED",
      "Face analysis could not be completed. Please try again with a different image."
    );
  }

  // Parse the response
  const parsed = parseGeminiResponse(responseText);

  // Validate face count — these are user errors, always throw
  if (parsed.face_count === 0) {
    throw new FaceAnalysisError("NO_FACE_DETECTED", "No face was detected. Please try a front-facing photo.");
  }

  if (parsed.face_count > 1) {
    throw new FaceAnalysisError("MULTIPLE_FACES", "Exactly one face is required.");
  }

  // Build validated response
  const result: GeminiLandmarkResponse = {
    landmarks: parsed.landmarks,
    face_shape: parsed.face_shape,
    features: parsed.features,
    skin_quality: parsed.skin_quality ?? null,
  };

  return result;
}

// ─── Helpers ────────────────────────────────────────────────────────────────

interface RawGeminiResponse {
  face_count: number;
  landmarks: LandmarkPoint[];
  face_shape: string;
  features: FeatureClassifications;
  skin_quality: SkinQualityRaw | null;
}

async function callWithTimeout(
  client: GoogleGenAI,
  parts: Array<any>
): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await client.models.generateContent({
      model: MODEL,
      contents: [{ role: "user", parts }],
      config: {
        temperature: 0.1,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
        responseSchema: LANDMARK_RESPONSE_SCHEMA,
        abortSignal: controller.signal,
      },
    });

    const text = response.text ?? "";

    if (!text) {
      throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
    }

    return text;
  } finally {
    clearTimeout(timeout);
  }
}

function parseGeminiResponse(text: string): RawGeminiResponse {
  let parsed: any;

  // Attempt direct JSON parse
  try {
    parsed = JSON.parse(text);
  } catch {
    // Try stripping markdown fences
    const stripped = text.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
    try {
      parsed = JSON.parse(stripped);
    } catch {
      // Try regex extraction
      const match = stripped.match(/\{[\s\S]*\}/);
      if (match) {
        try {
          parsed = JSON.parse(match[0]);
        } catch {
          throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
        }
      } else {
        throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
      }
    }
  }

  if (!parsed || typeof parsed !== "object") {
    throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
  }

  // Validate required fields exist
  if (typeof parsed.face_count !== "number") {
    throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
  }

  if (!Array.isArray(parsed.landmarks)) {
    throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
  }

  if (typeof parsed.face_shape !== "string") {
    throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
  }

  if (!parsed.features || typeof parsed.features !== "object") {
    throw new FaceAnalysisError("INTERNAL_ERROR", "Something went wrong. Please try again.");
  }

  return {
    face_count: parsed.face_count,
    landmarks: parsed.landmarks as LandmarkPoint[],
    face_shape: parsed.face_shape,
    features: parsed.features as FeatureClassifications,
    skin_quality: parsed.skin_quality ?? null,
  };
}
