"use client";

import { motion } from "framer-motion";
import { staggerContainer, staggerItem } from "@/lib/motion";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "./ScoreRing";
import type {
  HairstyleRecommendation,
  BeardRecommendation,
  GlassesRecommendation,
  StyleSuggestions,
} from "@/types/face-analysis";

export interface RecommendationsSectionProps {
  hairstyle_recommendations: HairstyleRecommendation[];
  beard_recommendations: BeardRecommendation[] | null;
  glasses_recommendations: GlassesRecommendation;
  strengths: string[];
  style_suggestions: StyleSuggestions;
}

// --- Hairstyle subsection ---

const difficultyColors: Record<string, string> = {
  easy: "text-green-600 bg-green-50",
  moderate: "text-amber-600 bg-amber-50",
  hard: "text-red-600 bg-red-50",
};

const maintenanceColors: Record<string, string> = {
  low: "text-green-600 bg-green-50",
  medium: "text-amber-600 bg-amber-50",
  high: "text-red-600 bg-red-50",
};

function HairstyleCard({ rec }: { rec: HairstyleRecommendation }) {
  return (
    <Card variant="default" padding="md" className="h-full">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <Typography variant="h4" className="flex-1">
            {rec.name}
          </Typography>
          <ScoreRing score={rec.suitability_score} size={56} strokeWidth={5} />
        </div>

        <div className="flex flex-wrap gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${difficultyColors[rec.difficulty] ?? "bg-gray-50 text-gray-600"}`}
          >
            {rec.difficulty}
          </span>
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${maintenanceColors[rec.maintenance] ?? "bg-gray-50 text-gray-600"}`}
          >
            {rec.maintenance} maintenance
          </span>
        </div>

        <Typography variant="body-sm" muted>
          {rec.explanation}
        </Typography>
      </div>
    </Card>
  );
}

// --- Beard subsection ---

const beardCategoryVariant: Record<string, "success" | "warning" | "error"> = {
  best: "success",
  good: "warning",
  avoid: "error",
};

function BeardSection({ recommendations }: { recommendations: BeardRecommendation[] }) {
  const grouped = {
    best: recommendations.filter((r) => r.category === "best"),
    good: recommendations.filter((r) => r.category === "good"),
    avoid: recommendations.filter((r) => r.category === "avoid"),
  };

  return (
    <div className="space-y-4">
      <Typography variant="h4" className="text-violet-600">
        Beard Recommendations
      </Typography>

      {(["best", "good", "avoid"] as const).map((category) => {
        if (grouped[category].length === 0) return null;
        return (
          <div key={category}>
            <Typography variant="label" className="mb-2 block capitalize">
              {category}
            </Typography>
            <div className="flex flex-wrap gap-2">
              {grouped[category].map((rec) => (
                <Badge key={rec.style} variant={beardCategoryVariant[category]}>
                  {rec.style}
                </Badge>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// --- Glasses subsection ---

function GlassesSection({ recommendations }: { recommendations: GlassesRecommendation }) {
  const sections: { label: string; items: string[] }[] = [
    { label: "Frame Shapes", items: recommendations.frame_shapes },
    { label: "Frame Sizes", items: recommendations.frame_sizes },
    { label: "Materials", items: recommendations.materials },
    { label: "Colors", items: recommendations.colors },
  ];

  return (
    <div className="space-y-4">
      <Typography variant="h4" className="text-violet-600">
        Glasses Recommendations
      </Typography>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {sections.map(({ label, items }) => (
          <div key={label}>
            <Typography variant="label" className="mb-2 block">
              {label}
            </Typography>
            <div className="flex flex-wrap gap-2">
              {items.map((item) => (
                <Badge key={item} variant="neutral">
                  {item}
                </Badge>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Strengths subsection ---

function StrengthsSection({ strengths }: { strengths: string[] }) {
  return (
    <div className="space-y-3">
      <Typography variant="h4" className="text-violet-600">
        Overall Strengths
      </Typography>
      <ul className="space-y-2" role="list">
        {strengths.map((strength, i) => (
          <li key={i} className="flex items-start gap-2">
            <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-violet-500" aria-hidden="true" />
            <Typography variant="body-sm" as="span">
              {strength}
            </Typography>
          </li>
        ))}
      </ul>
    </div>
  );
}

// --- Style Suggestions subsection ---

function StyleSuggestionsSection({ suggestions }: { suggestions: StyleSuggestions }) {
  const entries: { label: string; text: string }[] = [
    { label: "Hairstyle", text: suggestions.hairstyle },
    { label: "Beard", text: suggestions.beard },
    { label: "Glasses", text: suggestions.glasses },
    { label: "Accessories", text: suggestions.accessories },
  ];

  return (
    <div className="space-y-3">
      <Typography variant="h4" className="text-violet-600">
        Style Suggestions
      </Typography>
      <div className="space-y-3">
        {entries.map(({ label, text }) => (
          <div key={label}>
            <Typography variant="label" className="text-violet-600 mb-1 block">
              {label}
            </Typography>
            <Typography variant="body-sm" muted>
              {text}
            </Typography>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- Main Component ---

export function RecommendationsSection({
  hairstyle_recommendations,
  beard_recommendations,
  glasses_recommendations,
  strengths,
  style_suggestions,
}: RecommendationsSectionProps) {
  return (
    <section aria-label="Recommendations">
      <Typography variant="h3" className="text-violet-600 mb-6">
        Recommendations
      </Typography>

      <motion.div
        className="space-y-8"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {/* Hairstyle Recommendations */}
        <motion.div variants={staggerItem}>
          <Typography variant="h4" className="text-violet-600 mb-4">
            Hairstyle Recommendations
          </Typography>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hairstyle_recommendations.map((rec) => (
              <HairstyleCard key={rec.name} rec={rec} />
            ))}
          </div>
        </motion.div>

        {/* Beard Recommendations — conditionally rendered */}
        {beard_recommendations != null && (
          <motion.div variants={staggerItem}>
            <Card variant="default" padding="lg">
              <BeardSection recommendations={beard_recommendations} />
            </Card>
          </motion.div>
        )}

        {/* Glasses Recommendations */}
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg">
            <GlassesSection recommendations={glasses_recommendations} />
          </Card>
        </motion.div>

        {/* Overall Strengths */}
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg">
            <StrengthsSection strengths={strengths} />
          </Card>
        </motion.div>

        {/* Style Suggestions */}
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg">
            <StyleSuggestionsSection suggestions={style_suggestions} />
          </Card>
        </motion.div>
      </motion.div>
    </section>
  );
}
