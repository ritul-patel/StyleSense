"use client";

import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import type { FaceAnalysisResult } from "@/types/face-analysis";
import { CoreScoresSection } from "./CoreScoresSection";
import { FeatureAnalysisSection } from "./FeatureAnalysisSection";
import { ProportionsSection } from "./ProportionsSection";
import { RecommendationsSection } from "./RecommendationsSection";
import { SkinQualitySection } from "./SkinQualitySection";

interface FaceReportViewProps {
  data: FaceAnalysisResult;
}

export default function FaceReportView({ data }: FaceReportViewProps) {
  return (
    <motion.div
      className="w-full max-w-4xl mx-auto flex flex-col gap-8 md:gap-12 px-4 sm:px-6 lg:px-8"
      variants={staggerContainer}
      initial="initial"
      animate="animate"
    >
      {/* Core Scores: overall score, face shape, symmetry */}
      <motion.div variants={staggerItem}>
        <CoreScoresSection
          overall_score={data.overall_score}
          confidence={data.confidence}
          ai_summary={data.ai_summary}
          face_shape={data.face_shape}
          symmetry_score={data.symmetry_score}
        />
      </motion.div>

      {/* Feature Analysis: eyes, eyebrows, nose, lips, jaw, chin, forehead, hairline */}
      <motion.div variants={staggerItem}>
        <FeatureAnalysisSection
          eye_data={data.eye_data}
          eyebrow_data={data.eyebrow_data}
          nose_data={data.nose_data}
          lips_data={data.lips_data}
          jaw_data={data.jaw_data}
          chin_data={data.chin_data}
          forehead_data={data.forehead_data}
          hairline_data={data.hairline_data}
        />
      </motion.div>

      {/* Proportions: ratios + golden ratio */}
      <motion.div variants={staggerItem}>
        <ProportionsSection proportions={data.proportions} />
      </motion.div>

      {/* Recommendations: hairstyle, beard, glasses, strengths, style suggestions */}
      <motion.div variants={staggerItem}>
        <RecommendationsSection
          hairstyle_recommendations={data.hairstyle_recommendations}
          beard_recommendations={data.beard_recommendations}
          glasses_recommendations={data.glasses_recommendations}
          strengths={data.strengths}
          style_suggestions={data.style_suggestions}
        />
      </motion.div>

      {/* Skin Quality: conditional — only rendered if skin_quality is non-null */}
      {data.skin_quality && (
        <motion.div variants={staggerItem}>
          <SkinQualitySection skin_quality={data.skin_quality} />
        </motion.div>
      )}
    </motion.div>
  );
}
