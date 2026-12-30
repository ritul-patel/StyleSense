'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { staggerItem } from '@/lib/motion';
import type { FaceAnalysisHistoryItem } from '@/types/face-analysis';

export function HistoryCard({ id, face_shape, created_at }: FaceAnalysisHistoryItem) {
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
          {/* Details */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 group-hover:text-violet-700 transition-colors duration-200">
              {face_shape} outline
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {formattedDate} · {formattedTime}
            </p>
          </div>

          <span className="text-violet-700 font-semibold">View summary →</span>
        </Card>
      </Link>
    </motion.div>
  );
}
