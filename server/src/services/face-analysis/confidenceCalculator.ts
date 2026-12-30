/**
 * Dynamic Confidence Calculator
 *
 * Calculates a confidence score (0-100) based on the quality and completeness
 * of detected facial landmarks. This replaces the hardcoded confidence: 85.
 *
 * Factors:
 * - Landmark count & coverage
 * - Coordinate validity
 * - Symmetry pair availability
 * - Face geometry sanity checks
 * - Estimated head rotation
 */

import type { LandmarkPoint } from '../../types/face-analysis';

// Landmark IDs required for full analysis
const CRITICAL_LANDMARKS = [
  'left_eye_outer', 'left_eye_inner', 'right_eye_inner', 'right_eye_outer',
  'nose_tip', 'nose_bridge', 'chin', 'left_jaw', 'right_jaw',
  'left_mouth_corner', 'right_mouth_corner',
  'hairline_center',
  'left_nostril', 'right_nostril',
];

const OPTIONAL_LANDMARKS = [
  'left_eyebrow_outer', 'left_eyebrow_inner',
  'right_eyebrow_outer', 'right_eyebrow_inner',
  'brow_center', 'forehead_center',
  'left_cheekbone', 'right_cheekbone',
];

const SYMMETRY_PAIRS: [string, string][] = [
  ['left_eye_outer', 'right_eye_outer'],
  ['left_eye_inner', 'right_eye_inner'],
  ['left_eyebrow_outer', 'right_eyebrow_outer'],
  ['left_eyebrow_inner', 'right_eyebrow_inner'],
  ['left_cheekbone', 'right_cheekbone'],
  ['left_jaw', 'right_jaw'],
  ['left_mouth_corner', 'right_mouth_corner'],
  ['left_nostril', 'right_nostril'],
];

export interface ConfidenceBreakdown {
  overall: number;
  landmark_coverage: number;
  coordinate_validity: number;
  geometry_sanity: number;
  head_rotation_penalty: number;
  warnings: string[];
}

/**
 * Calculates dynamic confidence from landmark data quality.
 * Returns 0-100 where 100 = perfect data quality.
 */
export function calculateConfidence(landmarks: LandmarkPoint[]): ConfidenceBreakdown {
  const warnings: string[] = [];

  if (landmarks.length === 0) {
    return {
      overall: 0,
      landmark_coverage: 0,
      coordinate_validity: 0,
      geometry_sanity: 0,
      head_rotation_penalty: 0,
      warnings: ['No landmarks detected'],
    };
  }

  // --- 1. Landmark Coverage (40% weight) ---
  const landmarkIds = new Set(landmarks.map(l => l.id));

  const criticalFound = CRITICAL_LANDMARKS.filter(id => landmarkIds.has(id)).length;
  const criticalTotal = CRITICAL_LANDMARKS.length;
  const criticalRatio = criticalFound / criticalTotal;

  const optionalFound = OPTIONAL_LANDMARKS.filter(id => landmarkIds.has(id)).length;
  const optionalTotal = OPTIONAL_LANDMARKS.length;
  const optionalRatio = optionalFound / optionalTotal;

  // Critical landmarks are much more important
  const coverageScore = (criticalRatio * 0.75 + optionalRatio * 0.25) * 100;

  if (criticalRatio < 0.7) {
    warnings.push(`Only ${criticalFound}/${criticalTotal} critical landmarks detected`);
  }

  // --- 2. Coordinate Validity (20% weight) ---
  let validCoords = 0;
  for (const lm of landmarks) {
    if (lm.x >= 0 && lm.x <= 1 && lm.y >= 0 && lm.y <= 1) {
      validCoords++;
    }
  }
  const coordValidityScore = (validCoords / landmarks.length) * 100;

  if (coordValidityScore < 100) {
    warnings.push(`${landmarks.length - validCoords} landmarks have out-of-range coordinates`);
  }

  // --- 3. Geometry Sanity (25% weight) ---
  let geometryScore = 100;
  const geometryChecks: boolean[] = [];

  const find = (id: string) => landmarks.find(l => l.id === id);

  // Check: eyes should be above nose
  const leftEye = find('left_eye_outer');
  const noseTip = find('nose_tip');
  if (leftEye && noseTip) {
    geometryChecks.push(leftEye.y < noseTip.y);
  }

  // Check: chin should be below nose
  const chin = find('chin');
  if (noseTip && chin) {
    geometryChecks.push(chin.y > noseTip.y);
  }

  // Check: hairline should be above eyes
  const hairline = find('hairline_center');
  if (hairline && leftEye) {
    geometryChecks.push(hairline.y < leftEye.y);
  }

  // Check: mouth should be between nose and chin
  const mouth = find('left_mouth_corner');
  if (noseTip && chin && mouth) {
    geometryChecks.push(mouth.y > noseTip.y && mouth.y < chin.y);
  }

  // Check: left eye should be left of right eye
  const rightEye = find('right_eye_outer');
  if (leftEye && rightEye) {
    geometryChecks.push(leftEye.x < rightEye.x);
  }

  // Check: face has reasonable height/width ratio (0.8 - 2.5)
  const leftJaw = find('left_jaw');
  const rightJaw = find('right_jaw');
  if (hairline && chin && leftJaw && rightJaw) {
    const height = Math.abs(chin.y - hairline.y);
    const width = Math.abs(rightJaw.x - leftJaw.x);
    if (width > 0) {
      const ratio = height / width;
      geometryChecks.push(ratio >= 0.8 && ratio <= 2.5);
    }
  }

  if (geometryChecks.length > 0) {
    const passedChecks = geometryChecks.filter(Boolean).length;
    geometryScore = (passedChecks / geometryChecks.length) * 100;
    if (geometryScore < 80) {
      warnings.push('Some facial geometry checks failed — possible detection errors');
    }
  }

  // --- 4. Head Rotation Estimate (15% weight, penalty) ---
  let rotationPenalty = 0;

  // Estimate rotation from asymmetry in x-distances from midline
  const noseBridge = find('nose_bridge') || noseTip;
  if (noseBridge && leftEye && rightEye) {
    const midX = noseBridge.x;
    const leftDist = Math.abs(leftEye.x - midX);
    const rightDist = Math.abs(rightEye.x - midX);

    if (leftDist > 0 && rightDist > 0) {
      const asymmetryRatio = Math.min(leftDist, rightDist) / Math.max(leftDist, rightDist);
      // Perfect frontal = 1.0, heavy rotation < 0.5
      if (asymmetryRatio < 0.6) {
        rotationPenalty = 40; // Heavy rotation
        warnings.push('Significant head rotation detected — accuracy reduced');
      } else if (asymmetryRatio < 0.75) {
        rotationPenalty = 20; // Moderate rotation
        warnings.push('Moderate head rotation detected — some measurements may be less accurate');
      } else if (asymmetryRatio < 0.85) {
        rotationPenalty = 10; // Slight rotation
      }
    }
  }

  // Also check vertical rotation (L/R eye y-difference)
  if (leftEye && rightEye) {
    const yDiff = Math.abs(leftEye.y - rightEye.y);
    if (yDiff > 0.05) {
      rotationPenalty = Math.max(rotationPenalty, 15);
      if (yDiff > 0.08) {
        warnings.push('Head tilt detected — symmetry measurements may be less accurate');
      }
    }
  }

  const rotationScore = Math.max(0, 100 - rotationPenalty);

  // --- Weighted final confidence ---
  const overall = Math.round(
    coverageScore * 0.40 +
    coordValidityScore * 0.20 +
    geometryScore * 0.25 +
    rotationScore * 0.15
  );

  return {
    overall: Math.max(0, Math.min(100, overall)),
    landmark_coverage: Math.round(coverageScore),
    coordinate_validity: Math.round(coordValidityScore),
    geometry_sanity: Math.round(geometryScore),
    head_rotation_penalty: rotationPenalty,
    warnings,
  };
}
