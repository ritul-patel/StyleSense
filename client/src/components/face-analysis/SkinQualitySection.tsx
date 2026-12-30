"use client";

import { motion } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Typography } from "@/components/ui/typography";
import { staggerContainer, staggerItem } from "@/lib/motion";
import type { SkinQuality } from "@/types/face-analysis";

interface SkinQualitySectionProps {
  skin_quality: SkinQuality;
}

/** Badge color mapping for acne severity levels */
const acneBadgeColors: Record<SkinQuality["acne"], string> = {
  none: "bg-green-100 text-green-800",
  mild: "bg-yellow-100 text-yellow-800",
  moderate: "bg-orange-100 text-orange-800",
  severe: "bg-red-100 text-red-800",
};

/** Badge color mapping for texture levels */
const textureBadgeColors: Record<SkinQuality["texture"], string> = {
  smooth: "bg-green-100 text-green-800",
  "slightly uneven": "bg-yellow-100 text-yellow-800",
  uneven: "bg-orange-100 text-orange-800",
  rough: "bg-red-100 text-red-800",
};

/** Renders a colored badge for categorical values */
function CategoryBadge({ label, value, colorClass }: { label: string; value: string; colorClass: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs text-on-surface-variant/70 font-medium uppercase tracking-wide">
        {label}
      </span>
      <span className={`inline-flex w-fit px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${colorClass}`}>
        {value}
      </span>
    </div>
  );
}

/** Renders a progress bar with a percentage label for numeric values */
function ProgressIndicator({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs text-on-surface-variant/70 font-medium uppercase tracking-wide">
          {label}
        </span>
        <span className="text-xs font-semibold text-on-surface">{value}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-black/5 overflow-hidden">
        <div
          className="h-full rounded-full bg-violet-500 transition-all duration-500"
          style={{ width: `${Math.min(Math.max(value, 0), 100)}%` }}
        />
      </div>
    </div>
  );
}

export function SkinQualitySection({ skin_quality }: SkinQualitySectionProps) {
  return (
    <section aria-label="Skin Quality">
      <Typography variant="h3" className="text-violet-600 mb-6">
        Skin Quality
      </Typography>

      <motion.div
        variants={staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.div variants={staggerItem}>
          <Card variant="default" padding="lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Categorical indicators */}
              <CategoryBadge
                label="Acne"
                value={skin_quality.acne}
                colorClass={acneBadgeColors[skin_quality.acne]}
              />
              <CategoryBadge
                label="Texture"
                value={skin_quality.texture}
                colorClass={textureBadgeColors[skin_quality.texture]}
              />

              {/* Numeric indicators as progress bars */}
              <ProgressIndicator label="Shine" value={skin_quality.shine} />
              <ProgressIndicator label="Dryness" value={skin_quality.dryness} />
              <ProgressIndicator
                label="Oiliness"
                value={skin_quality.oiliness}
              />
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </section>
  );
}
