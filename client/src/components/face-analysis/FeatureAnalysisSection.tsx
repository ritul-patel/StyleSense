"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { staggerContainer, staggerItem } from "@/lib/motion";
import type {
  EyeAnalysis,
  EyebrowAnalysis,
  NoseAnalysis,
  LipsAnalysis,
  JawAnalysis,
  ChinAnalysis,
  ForeheadAnalysis,
  HairlineAnalysis,
} from "@/types/face-analysis";

export interface FeatureAnalysisSectionProps {
  eye_data: EyeAnalysis;
  eyebrow_data: EyebrowAnalysis;
  nose_data: NoseAnalysis;
  lips_data: LipsAnalysis;
  jaw_data: JawAnalysis;
  chin_data: ChinAnalysis;
  forehead_data: ForeheadAnalysis;
  hairline_data: HairlineAnalysis;
}

/** Renders a single labeled value pair */
function AttributePair({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs text-on-surface-variant/70 font-medium uppercase tracking-wide">
        {label}
      </span>
      <span className="text-sm text-on-surface font-medium">{value}</span>
    </div>
  );
}

/** Renders a list of suggestions/recommendations */
function SuggestionsList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-3 pt-3 border-t border-black/5">
      <span className="text-xs text-violet-600 font-semibold uppercase tracking-wide">
        {title}
      </span>
      <ul className="mt-1.5 space-y-1">
        {items.map((item, idx) => (
          <li key={idx} className="text-xs text-on-surface-variant flex items-start gap-1.5">
            <span className="text-violet-500 mt-0.5 shrink-0">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Filters out null/undefined attributes from an object and returns label/value pairs */
function getAttributes(
  data: object,
  excludeKeys: string[] = []
): { label: string; value: string }[] {
  return Object.entries(data)
    .filter(
      ([key, value]) =>
        !excludeKeys.includes(key) &&
        value != null &&
        typeof value !== "object"
    )
    .map(([key, value]) => ({
      label: key.replace(/_/g, " "),
      value: String(value),
    }));
}

interface FeatureCardProps {
  title: string;
  attributes: { label: string; value: string }[];
  suggestions?: string[];
  suggestionsTitle?: string;
}

function FeatureCard({ title, attributes, suggestions, suggestionsTitle }: FeatureCardProps) {
  return (
    <motion.div variants={staggerItem}>
      <Card variant="default" padding="md" className="h-full">
        <h4 className="text-sm font-semibold text-violet-600 mb-3">{title}</h4>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3">
          {attributes.map((attr) => (
            <AttributePair key={attr.label} label={attr.label} value={attr.value} />
          ))}
        </div>
        {suggestions && suggestionsTitle && (
          <SuggestionsList title={suggestionsTitle} items={suggestions} />
        )}
      </Card>
    </motion.div>
  );
}

export function FeatureAnalysisSection({
  eye_data,
  eyebrow_data,
  nose_data,
  lips_data,
  jaw_data,
  chin_data,
  forehead_data,
  hairline_data,
}: FeatureAnalysisSectionProps) {
  const features: FeatureCardProps[] = [
    {
      title: "Eyes",
      attributes: getAttributes(eye_data, ["recommendations"]),
      suggestions: eye_data.recommendations,
      suggestionsTitle: "Recommendations",
    },
    {
      title: "Eyebrows",
      attributes: getAttributes(eyebrow_data, ["suggestions"]),
      suggestions: eyebrow_data.suggestions,
      suggestionsTitle: "Suggestions",
    },
    {
      title: "Nose",
      attributes: getAttributes(nose_data),
    },
    {
      title: "Lips",
      attributes: getAttributes(lips_data, ["suggestions"]),
      suggestions: lips_data.suggestions,
      suggestionsTitle: "Suggestions",
    },
    {
      title: "Jawline",
      attributes: getAttributes(jaw_data),
    },
    {
      title: "Chin",
      attributes: getAttributes(chin_data),
    },
    {
      title: "Forehead",
      attributes: getAttributes(forehead_data),
    },
    {
      title: "Hairline",
      attributes: getAttributes(hairline_data),
    },
  ];

  return (
    <section aria-label="Feature Analysis">
      <motion.h3
        className="text-lg font-semibold text-on-surface mb-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        Feature Analysis
      </motion.h3>
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-4"
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        {features.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </motion.div>
    </section>
  );
}
