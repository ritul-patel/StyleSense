'use client';

import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteFaceSummary } from '@/lib/face-analysis/api';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { staggerItem } from '@/lib/motion';
import type { FaceAnalysisHistoryItem } from '@/types/face-analysis';

export function HistoryCard({ id, face_shape, created_at, onDeleted }: FaceAnalysisHistoryItem & { onDeleted: (id: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const formattedDate = new Date(created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const formattedTime = new Date(created_at).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <motion.div variants={staggerItem}>
      <div className="flex items-center gap-2">
      <Link href={`/face-analysis/result/${id}`} className="block group min-w-0 flex-1">
        <Card
          variant="interactive"
          padding="md"
          className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-6 transition-colors duration-200 group-hover:border-violet-200"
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

          <span className="text-sm text-violet-700 font-semibold sm:text-base">View summary →</span>
        </Card>
      </Link>
      <button type="button" disabled={busy}
        aria-label={"Delete " + face_shape + " summary from " + formattedDate + " " + formattedTime}
        className="rounded-xl p-3 text-red-700 hover:bg-red-50 disabled:opacity-50"
        onClick={async () => {
          if (!window.confirm("Permanently delete the " + face_shape + " summary from " + formattedDate + " at " + formattedTime + "? This cannot be undone.")) return;
          setBusy(true);
          setFailed(false);
          try {
            await deleteFaceSummary(id);
            onDeleted(id);
          } catch {
            setFailed(true);
            setBusy(false);
          }
        }}>
        <Trash2 size={19} aria-hidden="true" />
      </button>
      </div>
      {failed && <p role="alert" className="text-red-700 text-sm">Couldn’t delete this summary. Refresh history and try again.</p>}
    </motion.div>
  );
}
