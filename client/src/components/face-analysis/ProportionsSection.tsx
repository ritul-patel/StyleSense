"use client";

import type { FaceProportions, ProportionDeviation } from "@/types/face-analysis";
import { Card } from "@/components/ui/card";
import { ScoreRing } from "./ScoreRing";

export interface ProportionsSectionProps {
  proportions: FaceProportions;
}

/** Maps deviation category to color classes */
function getDeviationColor(category: ProportionDeviation["category"]): string {
  switch (category) {
    case "close to ideal":
      return "text-green-600 bg-green-50 border-green-200";
    case "slightly above ideal":
    case "slightly below ideal":
      return "text-amber-600 bg-amber-50 border-amber-200";
    case "far from ideal":
      return "text-red-600 bg-red-50 border-red-200";
    default:
      return "text-gray-600 bg-gray-50 border-gray-200";
  }
}

/** Static proportion metadata for the ratio fields */
const PROPORTION_META: {
  key: keyof Pick<FaceProportions, "face_thirds" | "face_fifths" | "eye_spacing" | "nose_width_ratio" | "lip_width_ratio">;
  label: string;
  landmarks: string;
  ideal: string;
}[] = [
  {
    key: "face_thirds",
    label: "Face Thirds Ratio",
    landmarks: "Hairline to brows, brows to nose base, nose base to chin",
    ideal: "1:1:1",
  },
  {
    key: "face_fifths",
    label: "Face Fifths Ratio",
    landmarks: "Face width divided into five equal segments from ear to ear",
    ideal: "1:1:1:1:1",
  },
  {
    key: "eye_spacing",
    label: "Eye Spacing Ratio",
    landmarks: "Distance between inner eye corners relative to eye width",
    ideal: "1:1:1",
  },
  {
    key: "nose_width_ratio",
    label: "Nose Width Ratio",
    landmarks: "Nose width relative to intercanthal distance",
    ideal: "1.0",
  },
  {
    key: "lip_width_ratio",
    label: "Lip Width Ratio",
    landmarks: "Lip width relative to nose width",
    ideal: "1.618",
  },
];

export function ProportionsSection({ proportions }: ProportionsSectionProps) {
  return (
    <section aria-label="Facial Proportions">
      <Card variant="default" padding="lg">
        {/* Section Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-1 h-6 rounded-full bg-violet-600" />
          <h2 className="text-xl font-semibold text-gray-900">
            Facial Proportions
          </h2>
        </div>

        {/* Golden Ratio Score */}
        <div className="flex flex-col items-center mb-8 p-4 rounded-xl bg-violet-50/50">
          <ScoreRing
            score={proportions.golden_ratio_score}
            label="Golden Ratio"
            size={100}
            strokeWidth={7}
          />
          <p className="mt-2 text-sm text-gray-600 text-center max-w-xs">
            Measures how closely your facial proportions align with classical
            aesthetic standards (phi ratio ≈ 1.618).
          </p>
        </div>

        {/* Proportion Measurements */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {PROPORTION_META.map((meta) => {
            const value = proportions[meta.key];
            // Omit unavailable measurements gracefully
            if (value == null || value === "") return null;

            // Find matching deviation if available
            const deviation = proportions.deviations?.find(
              (d) =>
                d.name.toLowerCase().includes(meta.key.replace(/_/g, " ")) ||
                d.name.toLowerCase().includes(meta.label.toLowerCase())
            );

            return (
              <ProportionCard
                key={meta.key}
                label={meta.label}
                value={value}
                landmarks={meta.landmarks}
                ideal={meta.ideal}
                deviation={deviation}
              />
            );
          })}
        </div>

        {/* Additional Deviations from API */}
        {proportions.deviations && proportions.deviations.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Detailed Deviations
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {proportions.deviations.map((deviation, idx) => (
                <DeviationBadge key={`${deviation.name}-${idx}`} deviation={deviation} />
              ))}
            </div>
          </div>
        )}
      </Card>
    </section>
  );
}

/** Individual proportion measurement card */
function ProportionCard({
  label,
  value,
  landmarks,
  ideal,
  deviation,
}: {
  label: string;
  value: string;
  landmarks: string;
  ideal: string;
  deviation?: ProportionDeviation;
}) {
  return (
    <div className="p-4 rounded-xl border border-gray-100 bg-white">
      <div className="flex items-start justify-between gap-2 mb-1">
        <h3 className="text-sm font-semibold text-gray-900">{label}</h3>
        <span className="text-sm font-mono font-medium text-violet-700 shrink-0">
          {value}
        </span>
      </div>
      <p className="text-xs text-gray-500 mb-2">{landmarks}</p>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          Ideal: <span className="font-medium text-gray-700">{ideal}</span>
        </span>
        {deviation && (
          <span
            className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getDeviationColor(deviation.category)}`}
          >
            {deviation.category}
          </span>
        )}
      </div>
    </div>
  );
}

/** Compact deviation badge for the detailed deviations list */
function DeviationBadge({ deviation }: { deviation: ProportionDeviation }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 bg-white">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {deviation.name}
        </p>
        <p className="text-xs text-gray-500 truncate">{deviation.landmarks}</p>
        <p className="text-xs text-gray-500 mt-0.5">
          Measured: <span className="font-medium">{deviation.measured}</span>
          {" · "}
          Ideal: <span className="font-medium">{deviation.ideal}</span>
        </p>
      </div>
      <span
        className={`ml-2 text-xs px-2 py-0.5 rounded-full border font-medium shrink-0 ${getDeviationColor(deviation.category)}`}
      >
        {deviation.category}
      </span>
    </div>
  );
}

export default ProportionsSection;
