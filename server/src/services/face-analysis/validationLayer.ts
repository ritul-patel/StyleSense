/**
 * Validation Layer
 *
 * Ensures all face analysis results are internally consistent,
 * within valid ranges, and flags any impossible or suspect values.
 * Runs as a post-processing step before returning results to users.
 */

import type { LandmarkPoint } from '../../types/face-analysis';

export interface ValidationWarning {
  field: string;
  issue: string;
  severity: 'error' | 'warning' | 'info';
}

export interface ValidationResult {
  valid: boolean;
  warnings: ValidationWarning[];
  adjustedScores: {
    symmetry?: number;
    goldenRatio?: number;
    overall?: number;
  };
}

/**
 * Validates all scores are within 0-100 range and flags impossible values.
 */
export function validateScores(scores: {
  symmetry: number;
  goldenRatio: number;
  harmony: number;
  overall: number;
  confidence: number;
}): ValidationResult {
  const warnings: ValidationWarning[] = [];
  const adjustedScores: ValidationResult['adjustedScores'] = {};

  // Range validation
  for (const [key, value] of Object.entries(scores)) {
    if (value < 0 || value > 100) {
      warnings.push({
        field: key,
        issue: `Score ${value} is outside valid range [0-100]`,
        severity: 'error',
      });
    }
    if (!Number.isFinite(value)) {
      warnings.push({
        field: key,
        issue: `Score is not a finite number`,
        severity: 'error',
      });
    }
  }

  // Golden ratio should never be exactly 0 unless calculation completely failed
  if (scores.goldenRatio === 0) {
    warnings.push({
      field: 'goldenRatio',
      issue: 'Golden ratio score is 0 — calculation may have failed',
      severity: 'warning',
    });
  }

  // Consistency: if symmetry is very high (>90), the overall should not be very low (<40)
  if (scores.symmetry > 90 && scores.overall < 40) {
    warnings.push({
      field: 'overall',
      issue: 'Overall score seems inconsistent with high symmetry score',
      severity: 'warning',
    });
  }

  // Consistency: overall should be roughly in range of component scores
  const componentAvg = (scores.symmetry + scores.goldenRatio + scores.harmony) / 3;
  if (Math.abs(scores.overall - componentAvg) > 25) {
    warnings.push({
      field: 'overall',
      issue: 'Overall score deviates significantly from component average',
      severity: 'warning',
    });
  }

  // Low confidence should be flagged
  if (scores.confidence < 50) {
    warnings.push({
      field: 'confidence',
      issue: 'Low confidence — results may be unreliable',
      severity: 'warning',
    });
  }

  return {
    valid: warnings.filter(w => w.severity === 'error').length === 0,
    warnings,
    adjustedScores,
  };
}

/**
 * Validates that landmark data has minimum required coverage
 * for meaningful measurements.
 */
export function validateLandmarkCoverage(landmarks: LandmarkPoint[]): {
  canCalculateSymmetry: boolean;
  canCalculateGoldenRatio: boolean;
  canCalculateProportions: boolean;
  missingCritical: string[];
} {
  const ids = new Set(landmarks.map(l => l.id));

  const symmetryRequired = [
    'left_eye_outer', 'right_eye_outer',
    'nose_tip',
  ];

  const goldenRatioRequired = [
    'hairline_center', 'nose_tip', 'chin',
    'left_jaw', 'right_jaw',
  ];

  const proportionsRequired = [
    'hairline_center', 'chin', 'nose_tip',
    'left_eye_outer', 'left_eye_inner',
    'right_eye_inner', 'right_eye_outer',
  ];

  const missingCritical: string[] = [];
  const allRequired = new Set([...symmetryRequired, ...goldenRatioRequired, ...proportionsRequired]);

  for (const id of allRequired) {
    if (!ids.has(id)) {
      missingCritical.push(id);
    }
  }

  return {
    canCalculateSymmetry: symmetryRequired.every(id => ids.has(id)),
    canCalculateGoldenRatio: goldenRatioRequired.every(id => ids.has(id)),
    canCalculateProportions: proportionsRequired.every(id => ids.has(id)),
    missingCritical,
  };
}

/**
 * Validates proportional ratios are within realistic human ranges.
 */
export function validateProportions(proportions: {
  faceThirdsRaw?: [number, number, number];
  eyeSpacingRatio?: number;
  faceHeightWidthRatio?: number;
  noseToMouthRatio?: number;
}): ValidationWarning[] {
  const warnings: ValidationWarning[] = [];

  // Face height/width ratio should be between 1.0 and 2.2 for humans
  if (proportions.faceHeightWidthRatio !== undefined) {
    if (proportions.faceHeightWidthRatio < 0.8 || proportions.faceHeightWidthRatio > 2.5) {
      warnings.push({
        field: 'faceHeightWidthRatio',
        issue: `Ratio ${proportions.faceHeightWidthRatio.toFixed(2)} is outside realistic human range [0.8-2.5]`,
        severity: 'warning',
      });
    }
  }

  // Eye spacing ratio should be between 0.5 and 2.0
  if (proportions.eyeSpacingRatio !== undefined) {
    if (proportions.eyeSpacingRatio < 0.4 || proportions.eyeSpacingRatio > 2.2) {
      warnings.push({
        field: 'eyeSpacingRatio',
        issue: `Eye spacing ratio ${proportions.eyeSpacingRatio.toFixed(2)} is outside realistic range [0.4-2.2]`,
        severity: 'warning',
      });
    }
  }

  // Face thirds: each third should be between 15% and 50% of total
  if (proportions.faceThirdsRaw) {
    const [upper, middle, lower] = proportions.faceThirdsRaw;
    const total = upper + middle + lower;
    if (total > 0) {
      for (const [name, value] of [['upper', upper], ['middle', middle], ['lower', lower]] as const) {
        const pct = (value as number) / total;
        if (pct < 0.15 || pct > 0.55) {
          warnings.push({
            field: `faceThirds.${name}`,
            issue: `${name} third is ${(pct * 100).toFixed(0)}% of face — outside realistic range [15%-55%]`,
            severity: 'warning',
          });
        }
      }
    }
  }

  return warnings;
}
