'use client';

import { motion } from 'framer-motion';
import { staggerContainer, staggerItem } from '@/lib/motion';
import { Card } from '@/components/ui/card';
import { Typography } from '@/components/ui/typography';
import { ScoreRing } from './ScoreRing';
import type { FaceShape } from '@/types/face-analysis';

interface CoreScoresSectionProps {
  overall_score: number | null | undefined;
  confidence: number | null | undefined;
  ai_summary: string | null | undefined;
  face_shape: FaceShape | null | undefined;
  symmetry_score: number | null | undefined;
}

// Face shape characteristics for display
const faceShapeInfo: Record<FaceShape, { characteristics: string; strengths: string; suggestions: string }> = {
  Oval: {
    characteristics: "Balanced proportions with a gently rounded jawline and forehead slightly wider than the chin.",
    strengths: "Naturally balanced proportions suit most styles. The versatile shape allows experimentation.",
    suggestions: "Almost any style works. Try textured crops or side parts to highlight balanced proportions.",
  },
  Round: {
    characteristics: "Similar face width and length with soft, rounded angles and a full cheek area.",
    strengths: "Youthful appearance with soft features that convey approachability and warmth.",
    suggestions: "Opt for styles with height and volume on top to elongate facial appearance. Angular frames add definition.",
  },
  Square: {
    characteristics: "Strong, angular jawline with a broad forehead. Width and length are roughly equal.",
    strengths: "Defined jaw and strong bone structure project confidence and symmetry.",
    suggestions: "Choose softer, layered styles to complement your strong angular jawline. Round frames soften features.",
  },
  Diamond: {
    characteristics: "Narrow forehead and chin with wide, prominent cheekbones creating a diamond silhouette.",
    strengths: "Striking cheekbones are a standout feature that photographs beautifully.",
    suggestions: "Styles with side volume balance cheekbones. Fringes work well for the forehead area.",
  },
  Heart: {
    characteristics: "Wider forehead tapering to a narrow, pointed chin with high cheekbones.",
    strengths: "Elegant taper and prominent cheekbones create a naturally photogenic profile.",
    suggestions: "Side-swept styles and medium layers balance a wider forehead with a narrower chin.",
  },
  Triangle: {
    characteristics: "Narrow forehead widening to a prominent, strong jawline.",
    strengths: "Strong jawline conveys determination and provides excellent structure for facial hair.",
    suggestions: "Add volume on top to create balance with a prominent jawline. Bold upper frames draw attention upward.",
  },
  Oblong: {
    characteristics: "Face length noticeably greater than width with a long, straight cheek line.",
    strengths: "Elongated features look elegant and balanced with the right framing styles.",
    suggestions: "Styles with side volume and bangs help add width. Oversized or round frames visually shorten the face.",
  },
};

function FallbackMessage() {
  return (
    <Typography variant="body-sm" muted className="italic">
      Could not be determined
    </Typography>
  );
}

export function CoreScoresSection({
  overall_score,
  confidence,
  ai_summary,
  face_shape,
  symmetry_score,
}: CoreScoresSectionProps) {
  const hasOverallScore = overall_score != null;
  const hasFaceShape = face_shape != null;
  const hasSymmetryScore = symmetry_score != null;

  return (
    <section aria-label="Core Scores">
      <Typography variant="h3" className="text-violet-600 mb-6">
        Core Scores
      </Typography>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-3 gap-6"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Overall Score */}
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg" className="h-full">
            <div className="flex flex-col items-center gap-4">
              <Typography variant="h4" className="text-violet-600">
                Overall Score
              </Typography>

              {hasOverallScore ? (
                <>
                  <ScoreRing score={overall_score} label="Overall" size={140} />
                  {ai_summary != null && (
                    <Typography variant="body-sm" muted className="text-center mt-2">
                      {ai_summary}
                    </Typography>
                  )}
                  {confidence != null && (
                    <Typography variant="caption" muted className="text-center">
                      Confidence: {confidence}%
                    </Typography>
                  )}
                </>
              ) : (
                <FallbackMessage />
              )}
            </div>
          </Card>
        </motion.div>

        {/* Face Shape */}
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg" className="h-full">
            <div className="flex flex-col gap-3">
              <Typography variant="h4" className="text-violet-600">
                Face Shape
              </Typography>

              {hasFaceShape ? (
                <>
                  <Typography variant="h2" className="text-center">
                    {face_shape}
                  </Typography>
                  <Typography variant="body-sm" muted>
                    {faceShapeInfo[face_shape].characteristics}
                  </Typography>
                  <div className="mt-2">
                    <Typography variant="label" className="text-violet-600">
                      Strengths
                    </Typography>
                    <Typography variant="body-sm" muted className="mt-1">
                      {faceShapeInfo[face_shape].strengths}
                    </Typography>
                  </div>
                  <div className="mt-2">
                    <Typography variant="label" className="text-violet-600">
                      Style Tips
                    </Typography>
                    <Typography variant="body-sm" muted className="mt-1">
                      {faceShapeInfo[face_shape].suggestions}
                    </Typography>
                  </div>
                </>
              ) : (
                <FallbackMessage />
              )}
            </div>
          </Card>
        </motion.div>

        {/* Facial Symmetry */}
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg" className="h-full">
            <div className="flex flex-col items-center gap-4">
              <Typography variant="h4" className="text-violet-600">
                Facial Symmetry
              </Typography>

              {hasSymmetryScore ? (
                <>
                  <ScoreRing score={symmetry_score} label="Symmetry" size={140} />
                  <Typography variant="body-sm" muted className="text-center mt-2">
                    {symmetry_score >= 85
                      ? "Excellent bilateral balance. Your left and right sides are highly consistent."
                      : symmetry_score >= 70
                        ? "Good facial balance with minor natural asymmetries that add character."
                        : symmetry_score >= 50
                          ? "Moderate asymmetry detected. Most people have some degree of facial asymmetry."
                          : "Notable asymmetry present. This is natural and does not impact attractiveness significantly."}
                  </Typography>
                </>
              ) : (
                <FallbackMessage />
              )}
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </section>
  );
}
