'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { staggerItem } from '@/lib/motion';
import { ScoreRing } from './ScoreRing';

interface HistoryCardProps {
  id: string;
  face_shape: string;
  overall_score: number;
  created_at: string;
}

/**
 * HistoryCard – renders a single face analysis history entry.
 *
 * Displays analysis date, detected face shape, and overall score.
 * Links to the full report view at /face-analysis/result/[id].
 * Uses stagger animation for entrance effects.
 *
 * Validates: Requirements 11.3, 11.4, 13.1
 */
export function HistoryCard({
  id,
  face_shape,
  overall_score,
  created_at,
}: HistoryCardProps) {
  const formattedDate = new Date(created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = new Date(created_at).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <motion.div variants={staggerItem}>
      <Link href={`/face-analysis/result/${id}`} className="block group">
        <Card
          variant="interactive"
          padding="md"
          className="flex items-center gap-4 sm:gap-6 transition-colors duration-200 group-hover:border-violet-200"
        >
          {/* Score indicator */}
          <div className="shrink-0">
            <ScoreRing score={overall_score} size={56} strokeWidth={5} />
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 group-hover:text-violet-700 transition-colors duration-200">
              {face_shape} Face
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formattedDate} · {formattedTime}
            </p>
          </div>

          {/* Score badge */}
          <div className="shrink-0 text-right">
            <span className="inline-flex items-center justify-center rounded-full bg-violet-50 px-3 py-1 text-sm font-bold text-violet-700">
              {overall_score}
            </span>
            <p className="text-xs text-gray-400 mt-1">Score</p>
          </div>
        </Card>
      </Link>
    </motion.div>
  );
}
