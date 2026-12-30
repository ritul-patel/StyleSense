'use client';

import { motion, useReducedMotion } from 'framer-motion';

interface ScoreRingProps {
  score: number;
  label?: string;
  size?: number;
  strokeWidth?: number;
}

/**
 * ScoreRing – circular SVG score visualization.
 *
 * Renders a ring with an animated fill representing the score percentage.
 * Uses framer-motion to animate the stroke-dashoffset on mount.
 * Violet accent (#7C3AED) for the filled portion, gray-200 for the track.
 */
export function ScoreRing({
  score,
  label,
  size = 120,
  strokeWidth = 8,
}: ScoreRingProps) {
  const reduced = useReducedMotion();

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - score / 100);

  return (
    <div
      className="flex flex-col items-center gap-2"
      role="meter"
      aria-valuenow={score}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label ? `${label}: ${score} out of 100` : `Score: ${score} out of 100`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="block"
      >
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-gray-200"
        />
        {/* Animated foreground */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#7C3AED"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reduced ? offset : circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }
          }
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        {/* Score number centered */}
        <text
          x="50%"
          y="50%"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-current text-gray-900 font-bold"
          style={{ fontSize: size * 0.28 }}
        >
          {score}
        </text>
      </svg>
      {label && (
        <span className="text-sm text-gray-600 font-medium text-center">
          {label}
        </span>
      )}
    </div>
  );
}
