import { Router, type Response } from "express";
import multer from "multer";
import sharp from "sharp";
import rateLimit from "express-rate-limit";
import { authMiddleware, type AuthenticatedRequest } from "../../middleware/auth";
import * as db from "../../utils/db";
import {
  detectFaceLandmarks,
  FaceAnalysisError,
  calculateSymmetryScore,
  calculateGoldenRatioScore,
  calculateFeatureHarmony,
  calculateProportions,
  calculateFeatureScores,
  calculateWeightedOverall,
  calculateConfidence,
  getAsymmetryDetails,
  validateScores,
  validateLandmarkCoverage,
  getHairstyleRecommendations,
  getBeardRecommendations,
  getGlassesRecommendations,
  generateStyleSuggestions,
  generateEyeRecommendations,
  generateEyebrowSuggestions,
  generateLipSuggestions,
  assessChinBalance,
  generateDataDrivenSummary,
  identifyMeasuredStrengths,
} from "../../services/face-analysis";
import { isValidUUID } from "./validators";
import type {
  FaceShape,
  FaceAnalysisResult,
  FaceAnalysisInsert,
  FaceAnalysisHistoryItem,
  EyeAnalysis,
  EyebrowAnalysis,
  NoseAnalysis,
  LipsAnalysis,
  JawAnalysis,
  ForeheadAnalysis,
  HairlineAnalysis,
} from "../../types/face-analysis";

// ─── Router Setup ───────────────────────────────────────────────────────────

const router = Router();

// ─── Rate Limiter (10 requests/min/IP) ──────────────────────────────────────

const faceAnalysisLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: { success: false, error: "RATE_LIMIT", message: "Too many requests. Please wait a moment." },
});

// ─── Multer (memory storage, 5MB limit, single "image" field) ───────────────

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Reports contain private data and must never be shared through a proxy cache.
router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});

router.post(
  "/upload",
  authMiddleware,
  faceAnalysisLimiter,
  upload.single("image"),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      // 1. Validate file presence
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: "INVALID_IMAGE",
          message: "No image file provided.",
        });
      }

      const imageBuffer = req.file.buffer;

      // 2. Validate with Sharp (format + dimensions)
      let metadata: sharp.Metadata;
      try {
        metadata = await sharp(imageBuffer).metadata();
      } catch {
        return res.status(400).json({
          success: false,
          error: "INVALID_IMAGE",
          message: "File is not a valid image.",
        });
      }

      const format = metadata.format;
      if (!format || !["jpeg", "png", "webp"].includes(format)) {
        return res.status(400).json({
          success: false,
          error: "INVALID_FORMAT",
          message: "Accepted formats: JPEG, PNG, WebP.",
        });
      }

      const width = metadata.width || 0;
      const height = metadata.height || 0;

      if (width < 200 || height < 200 || width > 8192 || height > 8192) {
        return res.status(400).json({
          success: false,
          error: "INVALID_DIMENSIONS",
          message: "Image must be between 200×200 and 8192×8192 pixels.",
        });
      }

      // 3. Detect face landmarks via Gemini Vision
      // Decode and re-encode to strip EXIF and normalize orientation. Face reports
      // do not display the source portrait, so never upload it to Cloudinary.
      const portrait = await sharp(imageBuffer)
        .rotate()
        .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
        .jpeg({ quality: 90 })
        .toBuffer()
        .catch(() => null);
      if (!portrait) {
        return res.status(400).json({ success: false, error: "INVALID_IMAGE", message: "Invalid portrait." });
      }
      const landmarks = await detectFaceLandmarks(portrait, "image/jpeg");

      // 4. Calculate confidence from landmark quality
      const confidenceResult = calculateConfidence(landmarks.landmarks);

      // 5. Validate landmark coverage
      const coverage = validateLandmarkCoverage(landmarks.landmarks);

      // 6. Calculate scores using the 9-category model
      const faceShape = landmarks.face_shape as FaceShape;
      const features = landmarks.features;

      const featureScores = calculateFeatureScores(landmarks.landmarks, faceShape, features);
      const overallScore = calculateWeightedOverall(featureScores);
      const symmetryScore = featureScores.symmetry;
      const goldenRatioScore = featureScores.proportions;
      const harmonyScore = calculateFeatureHarmony(landmarks.landmarks);

      // 7. Calculate proportions
      const proportions = calculateProportions(landmarks.landmarks);

      // 8. Validate all scores
      const validation = validateScores({
        symmetry: symmetryScore,
        goldenRatio: goldenRatioScore,
        harmony: harmonyScore,
        overall: overallScore,
        confidence: confidenceResult.overall,
      });

      // 9. Get asymmetry details for explanations
      const asymmetryDetails = getAsymmetryDetails(landmarks.landmarks);

      // 10. Get recommendations
      const hairstyleRecs = getHairstyleRecommendations(faceShape, features);
      const beardRecs = getBeardRecommendations(faceShape, features.jaw_definition, features.jaw_shape);
      const glassesRecs = getGlassesRecommendations(faceShape, features);

      // 11. Generate feature-specific recommendations
      const eyeSpacingNum = proportions.eye_spacing ? parseFloat(proportions.eye_spacing) : null;
      const eyeRecs = generateEyeRecommendations(features, eyeSpacingNum);
      const eyebrowSuggs = generateEyebrowSuggestions(features, faceShape);
      const lipSuggs = generateLipSuggestions(features);
      const chinAssessment = assessChinBalance(features, faceShape);

      // 12. Identify measured strengths (no generic filler)
      const strengths = identifyMeasuredStrengths(
        { symmetry: symmetryScore, goldenRatio: goldenRatioScore, harmony: harmonyScore, overall: overallScore },
        features,
        proportions.deviations,
        faceShape
      );

      const styleSuggestions = generateStyleSuggestions(faceShape, features);

      // 14. Generate data-driven AI summary
      const aiSummary = generateDataDrivenSummary({
        faceShape,
        overallScore,
        symmetryScore,
        goldenRatioScore,
        confidence: confidenceResult.overall,
        strengths,
        deviations: proportions.deviations,
        features,
      });

      // 15. Build feature data objects with recommendations
      const eyeData: EyeAnalysis = {
        shape: features.eye_shape,
        size: features.eye_size,
        distance: features.eye_distance,
        tilt: features.eye_tilt,
        depth: features.eye_depth,
        recommendations: eyeRecs,
      };

      const eyebrowData: EyebrowAnalysis = {
        thickness: features.eyebrow_thickness,
        shape: features.eyebrow_shape,
        density: features.eyebrow_density,
        position: features.eyebrow_position,
        suggestions: eyebrowSuggs,
      };

      const noseData: NoseAnalysis = {
        width: features.nose_width,
        length: features.nose_length,
        bridge_shape: features.nose_bridge_shape,
        tip: features.nose_tip,
      };

      const lipsData: LipsAnalysis = {
        shape: features.lip_shape,
        width: features.lip_width,
        fullness: features.lip_fullness,
        suggestions: lipSuggs,
      };

      const jawData: JawAnalysis = {
        definition: features.jaw_definition,
        shape: features.jaw_shape,
        sharpness: features.jaw_sharpness,
      };

      const foreheadData: ForeheadAnalysis = {
        height: features.forehead_height,
        width: features.forehead_width,
      };

      const hairlineData: HairlineAnalysis = {
        shape: features.hairline_shape as HairlineAnalysis["shape"],
      };

      // 16. Build full result with dynamic confidence
      const analysisResult: FaceAnalysisResult = {
        overall_score: overallScore,
        confidence: confidenceResult.overall,
        ai_summary: aiSummary,
        face_shape: faceShape,
        symmetry_score: symmetryScore,
        golden_ratio_score: goldenRatioScore,
        eye_data: eyeData,
        eyebrow_data: eyebrowData,
        nose_data: noseData,
        lips_data: lipsData,
        jaw_data: jawData,
        chin_data: {
          width: features.chin_width,
          projection: features.chin_projection,
          balance_assessment: chinAssessment,
        },
        forehead_data: foreheadData,
        hairline_data: hairlineData,
        proportions,
        skin_quality: landmarks.skin_quality
          ? {
              acne: landmarks.skin_quality.acne as any,
              texture: landmarks.skin_quality.texture as any,
              shine: landmarks.skin_quality.shine,
              dryness: landmarks.skin_quality.dryness,
              oiliness: landmarks.skin_quality.oiliness,
            }
          : null,
        hairstyle_recommendations: hairstyleRecs,
        beard_recommendations: beardRecs,
        glasses_recommendations: glassesRecs,
        strengths,
        style_suggestions: styleSuggestions,
        image_url: null,
      };

      // 17. Insert into database
      const userId = req.user!.id;
      const insertData: FaceAnalysisInsert = {
        user_id: userId,
        image_url: null,
        face_shape: faceShape,
        symmetry_score: symmetryScore,
        golden_ratio_score: goldenRatioScore,
        overall_score: overallScore,
        eye_data: eyeData,
        eyebrow_data: eyebrowData,
        nose_data: noseData,
        lips_data: lipsData,
        jaw_data: jawData,
        forehead_data: foreheadData,
        hairline_data: hairlineData,
        skin_quality: landmarks.skin_quality || null,
        proportions,
        hairstyle_recommendations: hairstyleRecs,
        beard_recommendations: beardRecs,
        glasses_recommendations: glassesRecs,
        strengths,
        style_suggestions: styleSuggestions,
        ai_summary: aiSummary,
      };

      let analysisId: string | null = null;
      try {
        const result = await db.query(
          `INSERT INTO face_analyses (
            user_id, image_url, face_shape, symmetry_score, golden_ratio_score, overall_score,
            eye_data, eyebrow_data, nose_data, lips_data, jaw_data, forehead_data, hairline_data,
            skin_quality, proportions, hairstyle_recommendations, beard_recommendations,
            glasses_recommendations, strengths, style_suggestions, ai_summary, confidence, chin_data
          ) VALUES (
            $1, $2, $3, $4, $5, $6,
            $7::jsonb, $8::jsonb, $9::jsonb, $10::jsonb, $11::jsonb, $12::jsonb, $13::jsonb,
            $14::jsonb, $15::jsonb, $16::jsonb, $17::jsonb,
            $18::jsonb, $19::jsonb, $20::jsonb, $21, $22, $23::jsonb
          ) RETURNING id`,
          [
            insertData.user_id,
            insertData.image_url,
            insertData.face_shape,
            insertData.symmetry_score,
            insertData.golden_ratio_score,
            insertData.overall_score,
            JSON.stringify(insertData.eye_data),
            JSON.stringify(insertData.eyebrow_data),
            JSON.stringify(insertData.nose_data),
            JSON.stringify(insertData.lips_data),
            JSON.stringify(insertData.jaw_data),
            JSON.stringify(insertData.forehead_data),
            JSON.stringify(insertData.hairline_data),
            insertData.skin_quality ? JSON.stringify(insertData.skin_quality) : null,
            JSON.stringify(insertData.proportions),
            JSON.stringify(insertData.hairstyle_recommendations),
            insertData.beard_recommendations ? JSON.stringify(insertData.beard_recommendations) : null,
            JSON.stringify(insertData.glasses_recommendations),
            JSON.stringify(insertData.strengths),
            JSON.stringify(insertData.style_suggestions),
            insertData.ai_summary,
            analysisResult.confidence,
            JSON.stringify(analysisResult.chin_data),
          ]
        );
        analysisId = result.rows[0].id;
      } catch {
        console.error("[face-analysis/upload] Report could not be saved.");
      }

      // 18. Return success response
      return res.json({
        success: true,
        analysisId,
        data: analysisResult,
      });
    } catch (error) {
      // Handle FaceAnalysisError with mapped HTTP codes
      if (error instanceof FaceAnalysisError) {
        const statusMap: Record<string, number> = {
          NO_FACE_DETECTED: 422,
          MULTIPLE_FACES: 422,
          PROCESSING_TIMEOUT: 504,
          CONFIGURATION_ERROR: 503,
          ANALYSIS_FAILED: 502,
          INTERNAL_ERROR: 500,
        };
        const status = statusMap[error.code] || 500;
        return res.status(status).json({
          success: false,
          error: error.code,
          message: error.message,
        });
      }

      // Generic error
      console.error("[face-analysis/upload] Unexpected error:", (error as Error).message);
      return res.status(500).json({
        success: false,
        error: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again.",
      });
    }
  }
);

// ─── GET /history ────────────────────────────────────────────────────────────

router.get(
  "/history",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user!.id;

      const result = await db.query(
        `SELECT id, face_shape, overall_score, created_at
         FROM face_analyses
         WHERE user_id = $1
         ORDER BY created_at DESC
         LIMIT 50`,
        [userId]
      );

      const history: FaceAnalysisHistoryItem[] = result.rows.map((row: any) => ({
        id: row.id,
        face_shape: row.face_shape,
        overall_score: Number(row.overall_score),
        created_at: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
      }));

      return res.json(history);
    } catch (error) {
      console.error("[face-analysis/history] Error:", (error as Error).message);
      return res.status(500).json({
        success: false,
        error: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again.",
      });
    }
  }
);

// ─── GET /:id ───────────────────────────────────────────────────────────────

router.get(
  "/:id",
  authMiddleware,
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const id = req.params.id as string;

      // Validate UUID format
      if (!isValidUUID(id)) {
        return res.status(404).json({
          success: false,
          error: "NOT_FOUND",
          message: "Analysis not found",
        });
      }

      const userId = req.user!.id;

      const result = await db.query(
        `SELECT * FROM face_analyses WHERE id = $1 AND user_id = $2`,
        [id, userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          error: "NOT_FOUND",
          message: "Analysis not found",
        });
      }

      const row = result.rows[0];

      // Reconstruct full FaceAnalysisResult from DB row
      const data: FaceAnalysisResult = {
        overall_score: Number(row.overall_score),
        confidence: row.confidence == null ? null : Number(row.confidence),
        ai_summary: row.ai_summary || "",
        face_shape: row.face_shape as FaceShape,
        symmetry_score: Number(row.symmetry_score),
        golden_ratio_score: Number(row.golden_ratio_score),
        eye_data: row.eye_data as EyeAnalysis,
        eyebrow_data: row.eyebrow_data as EyebrowAnalysis,
        nose_data: row.nose_data as NoseAnalysis,
        lips_data: row.lips_data as LipsAnalysis,
        jaw_data: row.jaw_data as JawAnalysis,
        chin_data: row.chin_data ?? {
          width: "Unavailable",
          projection: "Unavailable",
          balance_assessment: "Not recorded for this report.",
        },
        forehead_data: row.forehead_data as ForeheadAnalysis,
        hairline_data: row.hairline_data as HairlineAnalysis,
        proportions: row.proportions as FaceAnalysisResult["proportions"],
        skin_quality: row.skin_quality as FaceAnalysisResult["skin_quality"],
        hairstyle_recommendations: row.hairstyle_recommendations as FaceAnalysisResult["hairstyle_recommendations"],
        beard_recommendations: row.beard_recommendations as FaceAnalysisResult["beard_recommendations"],
        glasses_recommendations: row.glasses_recommendations as FaceAnalysisResult["glasses_recommendations"],
        strengths: row.strengths as string[],
        style_suggestions: row.style_suggestions as FaceAnalysisResult["style_suggestions"],
        image_url: null,
      };

      return res.json({
        success: true,
        analysisId: row.id,
        data,
      });
    } catch (error) {
      console.error("[face-analysis/:id] Error:", (error as Error).message);
      return res.status(500).json({
        success: false,
        error: "INTERNAL_ERROR",
        message: "Something went wrong. Please try again.",
      });
    }
  }
);

export default router;
