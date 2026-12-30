import {
  LandmarkPoint,
  FaceProportions,
  ProportionDeviation,
  FaceShape,
  FeatureClassifications,
} from '../../types/face-analysis';

const GOLDEN_RATIO = 1.618;

// --- Helper functions ---

/**
 * Calculates the Euclidean distance between two landmark points.
 */
export function euclideanDistance(p1: LandmarkPoint, p2: LandmarkPoint): number {
  return Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
}

/**
 * Classifies a measured value's deviation from the ideal.
 * ±5% → "close to ideal"
 * ±5–15% → "slightly above/below ideal"
 * >15% → "far from ideal"
 */
export function classifyDeviation(
  measured: number,
  ideal: number
): ProportionDeviation['category'] {
  if (ideal === 0) return 'far from ideal';
  const deviation = (measured - ideal) / ideal;
  const absDeviation = Math.abs(deviation);

  if (absDeviation <= 0.05) {
    return 'close to ideal';
  } else if (absDeviation <= 0.15) {
    return deviation > 0 ? 'slightly above ideal' : 'slightly below ideal';
  }
  return 'far from ideal';
}

/**
 * Clamps a score to the 0-100 range.
 */
function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)));
}

/**
 * Finds a landmark by its ID prefix. Returns undefined if not found.
 */
function findLandmark(landmarks: LandmarkPoint[], id: string): LandmarkPoint | undefined {
  return landmarks.find((lm) => lm.id === id);
}

// --- Asymmetry detail reporting ---

export interface AsymmetryDetail {
  area: string;
  deviation: number; // 0-1 normalized deviation
}

/**
 * Returns per-pair asymmetry details for explanation generation.
 */
export function getAsymmetryDetails(landmarks: LandmarkPoint[]): AsymmetryDetail[] {
  if (landmarks.length === 0) return [];

  const noseTip = findLandmark(landmarks, 'nose_tip');
  const noseBridge = findLandmark(landmarks, 'nose_bridge');
  const midlineX = noseBridge?.x ?? noseTip?.x ?? 0.5;

  const pairLabels: Record<string, string> = {
    'left_eye_outer:right_eye_outer': 'eyes (outer)',
    'left_eye_inner:right_eye_inner': 'eyes (inner)',
    'left_eyebrow_outer:right_eyebrow_outer': 'eyebrows (outer)',
    'left_eyebrow_inner:right_eyebrow_inner': 'eyebrows (inner)',
    'left_cheekbone:right_cheekbone': 'cheekbones',
    'left_jaw:right_jaw': 'jawline',
    'left_mouth_corner:right_mouth_corner': 'mouth',
    'left_nostril:right_nostril': 'nostrils',
  };

  const PAIRS: [string, string][] = [
    ['left_eye_outer', 'right_eye_outer'],
    ['left_eye_inner', 'right_eye_inner'],
    ['left_eyebrow_outer', 'right_eyebrow_outer'],
    ['left_eyebrow_inner', 'right_eyebrow_inner'],
    ['left_cheekbone', 'right_cheekbone'],
    ['left_jaw', 'right_jaw'],
    ['left_mouth_corner', 'right_mouth_corner'],
    ['left_nostril', 'right_nostril'],
  ];

  const details: AsymmetryDetail[] = [];

  for (const [leftId, rightId] of PAIRS) {
    const leftPoint = findLandmark(landmarks, leftId);
    const rightPoint = findLandmark(landmarks, rightId);

    if (leftPoint && rightPoint) {
      const leftDist = Math.abs(leftPoint.x - midlineX);
      const rightDist = Math.abs(rightPoint.x - midlineX);
      const xDeviation = Math.abs(leftDist - rightDist);
      const yDeviation = Math.abs(leftPoint.y - rightPoint.y);
      const combined = xDeviation * 0.7 + yDeviation * 0.3;

      details.push({
        area: pairLabels[`${leftId}:${rightId}`] || leftId,
        deviation: combined,
      });
    }
  }

  // Sort by most asymmetric first
  details.sort((a, b) => b.deviation - a.deviation);
  return details;
}

// --- Per-Feature Scoring (new 9-category model) ---

export interface FeatureScores {
  faceShapeHarmony: number;   // 0-100
  symmetry: number;           // 0-100
  proportions: number;        // 0-100 (golden ratio)
  eyes: number;               // 0-100
  nose: number;               // 0-100
  jawline: number;            // 0-100
  chin: number;               // 0-100
  forehead: number;           // 0-100
  hairline: number;           // 0-100
}

const FEATURE_WEIGHTS = {
  faceShapeHarmony: 0.20,
  symmetry: 0.20,
  proportions: 0.15,
  eyes: 0.10,
  nose: 0.10,
  jawline: 0.10,
  chin: 0.05,
  forehead: 0.05,
  hairline: 0.05,
};

/**
 * Calculates per-feature scores using the 9-category weighted model.
 */
export function calculateFeatureScores(
  landmarks: LandmarkPoint[],
  faceShape: FaceShape,
  features: FeatureClassifications
): FeatureScores {
  const symmetry = calculateSymmetryScore(landmarks);
  const proportions = calculateGoldenRatioScore(landmarks);
  const faceShapeHarmony = calculateFaceShapeHarmonyScore(landmarks, faceShape);
  const eyes = calculateEyeScore(landmarks);
  const nose = calculateNoseScore(landmarks);
  const jawline = calculateJawlineScore(landmarks);
  const chin = calculateChinScore(landmarks, features);
  const forehead = calculateForeheadScore(landmarks);
  const hairline = calculateHairlineScore(landmarks);

  return {
    faceShapeHarmony,
    symmetry,
    proportions,
    eyes,
    nose,
    jawline,
    chin,
    forehead,
    hairline,
  };
}

/**
 * Calculates the weighted overall score from all 9 feature scores.
 */
export function calculateWeightedOverall(featureScores: FeatureScores): number {
  let total = 0;
  for (const [key, weight] of Object.entries(FEATURE_WEIGHTS)) {
    total += featureScores[key as keyof FeatureScores] * weight;
  }
  return clampScore(Math.round(total));
}

/**
 * Scores how well the detected face ratios match the archetype
 * of the classified face shape.
 */
function calculateFaceShapeHarmonyScore(landmarks: LandmarkPoint[], faceShape: FaceShape): number {
  const hairline = findLandmark(landmarks, 'hairline_center');
  const chin = findLandmark(landmarks, 'chin');
  const leftJaw = findLandmark(landmarks, 'left_jaw');
  const rightJaw = findLandmark(landmarks, 'right_jaw');
  const leftCheek = findLandmark(landmarks, 'left_cheekbone');
  const rightCheek = findLandmark(landmarks, 'right_cheekbone');

  if (!hairline || !chin || !leftJaw || !rightJaw) return 50;

  const faceHeight = Math.abs(chin.y - hairline.y);
  const jawWidth = Math.abs(rightJaw.x - leftJaw.x);
  const cheekWidth = leftCheek && rightCheek
    ? Math.abs(rightCheek.x - leftCheek.x)
    : jawWidth;

  if (faceHeight === 0 || jawWidth === 0) return 50;

  const heightWidthRatio = faceHeight / jawWidth;
  const jawToCheekRatio = jawWidth / cheekWidth;

  // Each shape has ideal ratio ranges
  const shapeIdeals: Record<FaceShape, { heightWidth: [number, number]; jawCheek: [number, number] }> = {
    Oval: { heightWidth: [1.3, 1.7], jawCheek: [0.75, 0.95] },
    Round: { heightWidth: [0.9, 1.2], jawCheek: [0.85, 1.05] },
    Square: { heightWidth: [1.0, 1.4], jawCheek: [0.90, 1.10] },
    Diamond: { heightWidth: [1.2, 1.7], jawCheek: [0.60, 0.85] },
    Heart: { heightWidth: [1.2, 1.6], jawCheek: [0.65, 0.85] },
    Triangle: { heightWidth: [1.1, 1.5], jawCheek: [1.00, 1.30] },
    Oblong: { heightWidth: [1.6, 2.2], jawCheek: [0.70, 0.95] },
  };

  const ideal = shapeIdeals[faceShape];
  let score = 100;

  // Penalize deviation from ideal height/width range
  const [hwMin, hwMax] = ideal.heightWidth;
  if (heightWidthRatio < hwMin) {
    score -= ((hwMin - heightWidthRatio) / hwMin) * 150;
  } else if (heightWidthRatio > hwMax) {
    score -= ((heightWidthRatio - hwMax) / hwMax) * 150;
  }

  // Penalize deviation from ideal jaw/cheek range
  const [jcMin, jcMax] = ideal.jawCheek;
  if (jawToCheekRatio < jcMin) {
    score -= ((jcMin - jawToCheekRatio) / jcMin) * 100;
  } else if (jawToCheekRatio > jcMax) {
    score -= ((jawToCheekRatio - jcMax) / jcMax) * 100;
  }

  return clampScore(score);
}

/**
 * Scores eye proportions: spacing, symmetry, and positioning.
 */
function calculateEyeScore(landmarks: LandmarkPoint[]): number {
  const leftOuter = findLandmark(landmarks, 'left_eye_outer');
  const leftInner = findLandmark(landmarks, 'left_eye_inner');
  const rightInner = findLandmark(landmarks, 'right_eye_inner');
  const rightOuter = findLandmark(landmarks, 'right_eye_outer');

  if (!leftOuter || !leftInner || !rightInner || !rightOuter) return 50;

  const scores: number[] = [];

  // Eye spacing ratio (ideal = 1.0)
  const leftWidth = Math.abs(leftInner.x - leftOuter.x);
  const rightWidth = Math.abs(rightOuter.x - rightInner.x);
  const interEye = Math.abs(rightInner.x - leftInner.x);
  const avgWidth = (leftWidth + rightWidth) / 2;

  if (avgWidth > 0) {
    const spacingRatio = interEye / avgWidth;
    const spacingDev = Math.abs(spacingRatio - 1.0);
    scores.push(Math.max(0, 100 - spacingDev * 200));
  }

  // Eye size symmetry (left vs right width match)
  if (leftWidth > 0 && rightWidth > 0) {
    const sizeRatio = Math.min(leftWidth, rightWidth) / Math.max(leftWidth, rightWidth);
    scores.push(sizeRatio * 100);
  }

  // Vertical alignment (eyes should be at same height)
  const yDiff = Math.abs(leftOuter.y - rightOuter.y);
  scores.push(Math.max(0, 100 - yDiff * 500));

  // Eye tilt symmetry
  const leftTilt = leftInner.y - leftOuter.y;
  const rightTilt = rightOuter.y - rightInner.y;
  const tiltDiff = Math.abs(leftTilt - rightTilt);
  scores.push(Math.max(0, 100 - tiltDiff * 500));

  if (scores.length === 0) return 50;
  return clampScore(scores.reduce((a, b) => a + b, 0) / scores.length);
}

/**
 * Scores nose proportions: width ratio, alignment, symmetry.
 */
function calculateNoseScore(landmarks: LandmarkPoint[]): number {
  const noseTip = findLandmark(landmarks, 'nose_tip');
  const noseBridge = findLandmark(landmarks, 'nose_bridge');
  const leftNostril = findLandmark(landmarks, 'left_nostril');
  const rightNostril = findLandmark(landmarks, 'right_nostril');
  const leftEyeInner = findLandmark(landmarks, 'left_eye_inner');
  const rightEyeInner = findLandmark(landmarks, 'right_eye_inner');

  if (!noseTip || !leftNostril || !rightNostril) return 50;

  const scores: number[] = [];

  // Nose alignment (tip should be on midline)
  if (noseBridge) {
    const midline = noseBridge.x;
    const tipDeviation = Math.abs(noseTip.x - midline);
    scores.push(Math.max(0, 100 - tipDeviation * 400));
  }

  // Nostril symmetry
  if (noseTip) {
    const leftDist = Math.abs(leftNostril.x - noseTip.x);
    const rightDist = Math.abs(rightNostril.x - noseTip.x);
    if (leftDist > 0 && rightDist > 0) {
      const symmetryRatio = Math.min(leftDist, rightDist) / Math.max(leftDist, rightDist);
      scores.push(symmetryRatio * 100);
    }
  }

  // Nose width relative to inter-eye distance (ideal ≈ 1.0)
  if (leftEyeInner && rightEyeInner) {
    const noseWidth = Math.abs(rightNostril.x - leftNostril.x);
    const interEye = Math.abs(rightEyeInner.x - leftEyeInner.x);
    if (interEye > 0) {
      const ratio = noseWidth / interEye;
      const dev = Math.abs(ratio - 1.0);
      scores.push(Math.max(0, 100 - dev * 200));
    }
  }

  if (scores.length === 0) return 50;
  return clampScore(scores.reduce((a, b) => a + b, 0) / scores.length);
}

/**
 * Scores jawline: symmetry and definition.
 */
function calculateJawlineScore(landmarks: LandmarkPoint[]): number {
  const leftJaw = findLandmark(landmarks, 'left_jaw');
  const rightJaw = findLandmark(landmarks, 'right_jaw');
  const chin = findLandmark(landmarks, 'chin');

  if (!leftJaw || !rightJaw || !chin) return 50;

  const scores: number[] = [];

  // Jaw symmetry from chin
  const leftDist = euclideanDistance(leftJaw, chin);
  const rightDist = euclideanDistance(rightJaw, chin);
  if (leftDist > 0 && rightDist > 0) {
    const ratio = Math.min(leftDist, rightDist) / Math.max(leftDist, rightDist);
    scores.push(ratio * 100);
  }

  // Jaw horizontal symmetry (equal distance from midline)
  const midX = chin.x;
  const leftFromMid = Math.abs(leftJaw.x - midX);
  const rightFromMid = Math.abs(rightJaw.x - midX);
  if (leftFromMid > 0 && rightFromMid > 0) {
    const hRatio = Math.min(leftFromMid, rightFromMid) / Math.max(leftFromMid, rightFromMid);
    scores.push(hRatio * 100);
  }

  // Jaw vertical alignment (should be at similar height)
  const yDiff = Math.abs(leftJaw.y - rightJaw.y);
  scores.push(Math.max(0, 100 - yDiff * 500));

  if (scores.length === 0) return 50;
  return clampScore(scores.reduce((a, b) => a + b, 0) / scores.length);
}

/**
 * Scores chin proportions relative to face.
 */
function calculateChinScore(landmarks: LandmarkPoint[], features: FeatureClassifications): number {
  const chin = findLandmark(landmarks, 'chin');
  const noseTip = findLandmark(landmarks, 'nose_tip');
  const leftMouth = findLandmark(landmarks, 'left_mouth_corner');
  const rightMouth = findLandmark(landmarks, 'right_mouth_corner');

  if (!chin || !noseTip) return 50;

  const scores: number[] = [];

  // Chin centered on midline
  if (leftMouth && rightMouth) {
    const mouthMidX = (leftMouth.x + rightMouth.x) / 2;
    const chinOffset = Math.abs(chin.x - mouthMidX);
    scores.push(Math.max(0, 100 - chinOffset * 500));
  }

  // Lower face proportion (nose-to-chin vs expected)
  const hairline = findLandmark(landmarks, 'hairline_center');
  if (hairline) {
    const faceHeight = chin.y - hairline.y;
    const lowerThird = chin.y - noseTip.y;
    if (faceHeight > 0) {
      const proportion = lowerThird / faceHeight;
      // Ideal lower third is ~33%
      const dev = Math.abs(proportion - 0.33);
      scores.push(Math.max(0, 100 - dev * 300));
    }
  }

  // Projection assessment from features
  const projection = features.chin_projection?.toLowerCase() || '';
  if (projection === 'balanced' || projection === 'proportional' || projection === 'normal') {
    scores.push(90);
  } else if (projection === 'prominent' || projection === 'forward') {
    scores.push(70);
  } else if (projection === 'recessed' || projection === 'weak') {
    scores.push(65);
  } else {
    scores.push(75); // Unknown = neutral
  }

  if (scores.length === 0) return 50;
  return clampScore(scores.reduce((a, b) => a + b, 0) / scores.length);
}

/**
 * Scores forehead proportions.
 */
function calculateForeheadScore(landmarks: LandmarkPoint[]): number {
  const hairline = findLandmark(landmarks, 'hairline_center');
  const browCenter = findLandmark(landmarks, 'brow_center') ||
    findLandmark(landmarks, 'left_eyebrow_inner');
  const chin = findLandmark(landmarks, 'chin');

  if (!hairline || !browCenter || !chin) return 50;

  const faceHeight = chin.y - hairline.y;
  if (faceHeight <= 0) return 50;

  const foreheadHeight = browCenter.y - hairline.y;
  const proportion = foreheadHeight / faceHeight;

  // Ideal forehead is ~1/3 of face (0.28-0.38)
  if (proportion >= 0.28 && proportion <= 0.38) {
    return clampScore(90 + (1 - Math.abs(proportion - 0.33) / 0.05) * 10);
  }

  const dev = proportion < 0.28
    ? (0.28 - proportion) / 0.28
    : (proportion - 0.38) / 0.38;

  return clampScore(85 - dev * 150);
}

/**
 * Scores hairline regularity and symmetry.
 */
function calculateHairlineScore(landmarks: LandmarkPoint[]): number {
  const hairline = findLandmark(landmarks, 'hairline_center');
  const leftEyeOuter = findLandmark(landmarks, 'left_eye_outer');
  const rightEyeOuter = findLandmark(landmarks, 'right_eye_outer');

  if (!hairline || !leftEyeOuter || !rightEyeOuter) return 50;

  const scores: number[] = [];

  // Hairline centered between eyes
  const eyeMidX = (leftEyeOuter.x + rightEyeOuter.x) / 2;
  const centerDev = Math.abs(hairline.x - eyeMidX);
  scores.push(Math.max(0, 100 - centerDev * 400));

  // Hairline height consistency (should be well above eyes)
  const avgEyeY = (leftEyeOuter.y + rightEyeOuter.y) / 2;
  const gap = avgEyeY - hairline.y;
  // Gap should be positive and reasonable (0.1 - 0.3 of normalized space)
  if (gap > 0.08 && gap < 0.35) {
    scores.push(90);
  } else if (gap > 0.05) {
    scores.push(70);
  } else {
    scores.push(50);
  }

  if (scores.length === 0) return 50;
  return clampScore(scores.reduce((a, b) => a + b, 0) / scores.length);
}

// --- Symmetry pairs for left/right comparison ---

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

// --- Main scoring functions ---

/**
 * Calculates facial symmetry score by comparing left/right landmark distances
 * from the vertical center line (nose bridge / midline).
 * Returns 0-100 where 100 is perfect symmetry.
 */
export function calculateSymmetryScore(landmarks: LandmarkPoint[]): number {
  if (landmarks.length === 0) return 50;

  const noseTip = findLandmark(landmarks, 'nose_tip');
  const noseBridge = findLandmark(landmarks, 'nose_bridge');

  // Use nose bridge or nose tip as the midline reference, or calculate from available points
  const midlineX = noseBridge?.x ?? noseTip?.x ?? 0.5;

  let totalDeviation = 0;
  let pairCount = 0;

  for (const [leftId, rightId] of SYMMETRY_PAIRS) {
    const leftPoint = findLandmark(landmarks, leftId);
    const rightPoint = findLandmark(landmarks, rightId);

    if (leftPoint && rightPoint) {
      // Distance from midline for each side
      const leftDist = Math.abs(leftPoint.x - midlineX);
      const rightDist = Math.abs(rightPoint.x - midlineX);

      // Also compare y-coordinates for vertical symmetry
      const xDeviation = Math.abs(leftDist - rightDist);
      const yDeviation = Math.abs(leftPoint.y - rightPoint.y);

      // Combine both deviations (x matters more for symmetry)
      totalDeviation += xDeviation * 0.7 + yDeviation * 0.3;
      pairCount++;
    }
  }

  if (pairCount === 0) return 50;

  // Average deviation normalized. Max expected deviation ~0.15 for very asymmetric faces
  const avgDeviation = totalDeviation / pairCount;
  const normalizedScore = 100 - (avgDeviation / 0.15) * 100;

  return clampScore(normalizedScore);
}

/**
 * Calculates the golden ratio score from facial thirds, fifths, and key proportions.
 * Returns 0-100 where 100 is perfect golden ratio alignment.
 */
export function calculateGoldenRatioScore(landmarks: LandmarkPoint[]): number {
  if (landmarks.length === 0) return 50;

  const scores: number[] = [];

  // --- Facial thirds (forehead-to-brows, brows-to-nose-tip, nose-tip-to-chin) ---
  const hairline = findLandmark(landmarks, 'hairline_center');
  const browCenter = findLandmark(landmarks, 'brow_center') ??
    findLandmark(landmarks, 'left_eyebrow_inner');
  const noseTip = findLandmark(landmarks, 'nose_tip');
  const chin = findLandmark(landmarks, 'chin');

  if (hairline && browCenter && noseTip && chin) {
    const upperThird = browCenter.y - hairline.y;
    const middleThird = noseTip.y - browCenter.y;
    const lowerThird = chin.y - noseTip.y;

    // Ideal: thirds should be roughly equal
    const avgThird = (upperThird + middleThird + lowerThird) / 3;
    if (avgThird > 0) {
      const upperDev = Math.abs(upperThird - avgThird) / avgThird;
      const middleDev = Math.abs(middleThird - avgThird) / avgThird;
      const lowerDev = Math.abs(lowerThird - avgThird) / avgThird;
      const thirdsScore = 100 - ((upperDev + middleDev + lowerDev) / 3) * 200;
      scores.push(Math.max(0, thirdsScore));
    }
  }

  // --- Facial fifths (face divided into 5 equal vertical segments) ---
  const leftEyeOuter = findLandmark(landmarks, 'left_eye_outer');
  const leftEyeInner = findLandmark(landmarks, 'left_eye_inner');
  const rightEyeInner = findLandmark(landmarks, 'right_eye_inner');
  const rightEyeOuter = findLandmark(landmarks, 'right_eye_outer');

  if (leftEyeOuter && leftEyeInner && rightEyeInner && rightEyeOuter) {
    // Eye width should approximate inter-eye distance (one eye width apart)
    const leftEyeWidth = Math.abs(leftEyeInner.x - leftEyeOuter.x);
    const rightEyeWidth = Math.abs(rightEyeOuter.x - rightEyeInner.x);
    const interEyeDist = Math.abs(rightEyeInner.x - leftEyeInner.x);

    const avgEyeWidth = (leftEyeWidth + rightEyeWidth) / 2;
    if (avgEyeWidth > 0) {
      const eyeSpacingRatio = interEyeDist / avgEyeWidth;
      // Ideal ratio is 1.0 (one eye width between eyes)
      const spacingDeviation = Math.abs(eyeSpacingRatio - 1.0);
      const fifthsScore = 100 - spacingDeviation * 200;
      scores.push(Math.max(0, fifthsScore));
    }
  }

  // --- Key golden ratio proportions ---
  // Face width to face height ratio (ideal ~1.618)
  const leftJaw = findLandmark(landmarks, 'left_jaw');
  const rightJaw = findLandmark(landmarks, 'right_jaw');

  if (leftJaw && rightJaw && hairline && chin) {
    const faceWidth = Math.abs(rightJaw.x - leftJaw.x);
    const faceHeight = Math.abs(chin.y - hairline.y);

    if (faceWidth > 0) {
      const heightToWidthRatio = faceHeight / faceWidth;
      const ratioDeviation = Math.abs(heightToWidthRatio - GOLDEN_RATIO) / GOLDEN_RATIO;
      const ratioScore = 100 - ratioDeviation * 200;
      scores.push(Math.max(0, ratioScore));
    }
  }

  // Nose width to mouth width (ideal ~0.618 = 1/golden ratio)
  const leftNostril = findLandmark(landmarks, 'left_nostril');
  const rightNostril = findLandmark(landmarks, 'right_nostril');
  const leftMouthCorner = findLandmark(landmarks, 'left_mouth_corner');
  const rightMouthCorner = findLandmark(landmarks, 'right_mouth_corner');

  if (leftNostril && rightNostril && leftMouthCorner && rightMouthCorner) {
    const noseWidth = Math.abs(rightNostril.x - leftNostril.x);
    const mouthWidth = Math.abs(rightMouthCorner.x - leftMouthCorner.x);

    if (mouthWidth > 0) {
      const noseToMouthRatio = noseWidth / mouthWidth;
      const idealRatio = 1 / GOLDEN_RATIO; // ~0.618
      const noseDeviation = Math.abs(noseToMouthRatio - idealRatio) / idealRatio;
      const noseScore = 100 - noseDeviation * 200;
      scores.push(Math.max(0, noseScore));
    }
  }

  if (scores.length === 0) return 50;

  const avgScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  return clampScore(avgScore);
}

/**
 * Evaluates overall feature balance and harmony.
 * Considers the relative positioning and sizing of all facial features.
 * Returns 0-100 where 100 is perfect harmony.
 */
export function calculateFeatureHarmony(landmarks: LandmarkPoint[]): number {
  if (landmarks.length === 0) return 50;

  const scores: number[] = [];

  // --- Eye position harmony (eyes should be at ~1/3 face height from top) ---
  const hairline = findLandmark(landmarks, 'hairline_center');
  const chin = findLandmark(landmarks, 'chin');
  const leftEyeOuter = findLandmark(landmarks, 'left_eye_outer');
  const rightEyeOuter = findLandmark(landmarks, 'right_eye_outer');

  if (hairline && chin && leftEyeOuter && rightEyeOuter) {
    const faceHeight = chin.y - hairline.y;
    if (faceHeight > 0) {
      const eyeY = (leftEyeOuter.y + rightEyeOuter.y) / 2;
      const eyePosition = (eyeY - hairline.y) / faceHeight;
      // Ideal eye position is around 0.33-0.36 from top
      const idealEyePos = 0.35;
      const eyeDeviation = Math.abs(eyePosition - idealEyePos) / idealEyePos;
      scores.push(Math.max(0, 100 - eyeDeviation * 300));
    }
  }

  // --- Nose proportion harmony (nose tip should be at ~2/3 from hairline) ---
  const noseTip = findLandmark(landmarks, 'nose_tip');

  if (hairline && chin && noseTip) {
    const faceHeight = chin.y - hairline.y;
    if (faceHeight > 0) {
      const nosePosition = (noseTip.y - hairline.y) / faceHeight;
      const idealNosePos = 0.67;
      const noseDeviation = Math.abs(nosePosition - idealNosePos) / idealNosePos;
      scores.push(Math.max(0, 100 - noseDeviation * 300));
    }
  }

  // --- Mouth position harmony (mouth at ~3/4 from hairline to chin) ---
  const leftMouthCorner = findLandmark(landmarks, 'left_mouth_corner');
  const rightMouthCorner = findLandmark(landmarks, 'right_mouth_corner');

  if (hairline && chin && leftMouthCorner && rightMouthCorner) {
    const faceHeight = chin.y - hairline.y;
    if (faceHeight > 0) {
      const mouthY = (leftMouthCorner.y + rightMouthCorner.y) / 2;
      const mouthPosition = (mouthY - hairline.y) / faceHeight;
      const idealMouthPos = 0.75;
      const mouthDeviation = Math.abs(mouthPosition - idealMouthPos) / idealMouthPos;
      scores.push(Math.max(0, 100 - mouthDeviation * 300));
    }
  }

  // --- Feature size balance (left/right eye sizes should match) ---
  const leftEyeInner = findLandmark(landmarks, 'left_eye_inner');
  const rightEyeInner = findLandmark(landmarks, 'right_eye_inner');
  const rightEyeOuterPt = findLandmark(landmarks, 'right_eye_outer');

  if (leftEyeOuter && leftEyeInner && rightEyeInner && rightEyeOuterPt) {
    const leftEyeWidth = Math.abs(leftEyeInner.x - leftEyeOuter.x);
    const rightEyeWidth = Math.abs(rightEyeOuterPt.x - rightEyeInner.x);

    if (leftEyeWidth > 0 && rightEyeWidth > 0) {
      const eyeRatio = Math.min(leftEyeWidth, rightEyeWidth) / Math.max(leftEyeWidth, rightEyeWidth);
      // Ideal ratio is 1.0 (both eyes same size)
      scores.push(eyeRatio * 100);
    }
  }

  // --- Jaw balance (jawline should be symmetric relative to chin) ---
  const leftJaw = findLandmark(landmarks, 'left_jaw');
  const rightJaw = findLandmark(landmarks, 'right_jaw');

  if (leftJaw && rightJaw && chin) {
    const leftDist = euclideanDistance(leftJaw, chin);
    const rightDist = euclideanDistance(rightJaw, chin);

    if (leftDist > 0 && rightDist > 0) {
      const jawRatio = Math.min(leftDist, rightDist) / Math.max(leftDist, rightDist);
      scores.push(jawRatio * 100);
    }
  }

  if (scores.length === 0) return 50;

  const avgScore = scores.reduce((sum, s) => sum + s, 0) / scores.length;
  return clampScore(avgScore);
}

/**
 * Calculates overall face analysis score as a weighted composite:
 * symmetry (30%) + golden ratio (30%) + feature harmony (40%)
 * Returns 0-100.
 */
export function calculateOverallScore(
  symmetryScore: number,
  goldenRatioScore: number,
  featureHarmony: number
): number {
  const raw = symmetryScore * 0.3 + goldenRatioScore * 0.3 + featureHarmony * 0.4;
  return clampScore(Math.round(raw));
}

/**
 * Computes all facial proportion ratios and deviations.
 */
export function calculateProportions(landmarks: LandmarkPoint[]): FaceProportions {
  const deviations: ProportionDeviation[] = [];

  // --- Face thirds ---
  const hairline = findLandmark(landmarks, 'hairline_center');
  const browCenter = findLandmark(landmarks, 'brow_center') ??
    findLandmark(landmarks, 'left_eyebrow_inner');
  const noseTip = findLandmark(landmarks, 'nose_tip');
  const chin = findLandmark(landmarks, 'chin');

  let faceThirds = '1:1:1';
  if (hairline && browCenter && noseTip && chin) {
    const upper = browCenter.y - hairline.y;
    const middle = noseTip.y - browCenter.y;
    const lower = chin.y - noseTip.y;
    const total = upper + middle + lower;

    if (total > 0) {
      const uRatio = (upper / total * 3).toFixed(1);
      const mRatio = (middle / total * 3).toFixed(1);
      const lRatio = (lower / total * 3).toFixed(1);
      faceThirds = `${uRatio}:${mRatio}:${lRatio}`;

      // Deviation for each third (ideal is 1/3 each)
      const idealThird = total / 3;
      deviations.push({
        name: 'Upper Third (Forehead)',
        measured: uRatio,
        ideal: '1.0',
        landmarks: 'hairline to brow',
        category: classifyDeviation(upper, idealThird),
      });
      deviations.push({
        name: 'Middle Third (Nose)',
        measured: mRatio,
        ideal: '1.0',
        landmarks: 'brow to nose tip',
        category: classifyDeviation(middle, idealThird),
      });
      deviations.push({
        name: 'Lower Third (Chin)',
        measured: lRatio,
        ideal: '1.0',
        landmarks: 'nose tip to chin',
        category: classifyDeviation(lower, idealThird),
      });
    }
  }

  // --- Face fifths (eye spacing) ---
  const leftEyeOuter = findLandmark(landmarks, 'left_eye_outer');
  const leftEyeInner = findLandmark(landmarks, 'left_eye_inner');
  const rightEyeInner = findLandmark(landmarks, 'right_eye_inner');
  const rightEyeOuter = findLandmark(landmarks, 'right_eye_outer');

  let faceFifths = '1:1:1:1:1';
  let eyeSpacing = '1.0';

  if (leftEyeOuter && leftEyeInner && rightEyeInner && rightEyeOuter) {
    const leftEyeWidth = Math.abs(leftEyeInner.x - leftEyeOuter.x);
    const rightEyeWidth = Math.abs(rightEyeOuter.x - rightEyeInner.x);
    const interEyeDist = Math.abs(rightEyeInner.x - leftEyeInner.x);
    const avgEyeWidth = (leftEyeWidth + rightEyeWidth) / 2;

    if (avgEyeWidth > 0) {
      const spacingRatio = (interEyeDist / avgEyeWidth).toFixed(2);
      eyeSpacing = spacingRatio;

      deviations.push({
        name: 'Eye Spacing',
        measured: spacingRatio,
        ideal: '1.00',
        landmarks: 'inner eye corners',
        category: classifyDeviation(interEyeDist / avgEyeWidth, 1.0),
      });

      // Approximate fifths
      const totalWidth = leftEyeWidth + interEyeDist + rightEyeWidth;
      // Outer segments estimated as same width as eyes
      const outerLeft = leftEyeWidth;
      const outerRight = rightEyeWidth;
      const fullWidth = outerLeft + leftEyeWidth + interEyeDist + rightEyeWidth + outerRight;
      if (fullWidth > 0) {
        const f1 = (outerLeft / fullWidth * 5).toFixed(1);
        const f2 = (leftEyeWidth / fullWidth * 5).toFixed(1);
        const f3 = (interEyeDist / fullWidth * 5).toFixed(1);
        const f4 = (rightEyeWidth / fullWidth * 5).toFixed(1);
        const f5 = (outerRight / fullWidth * 5).toFixed(1);
        faceFifths = `${f1}:${f2}:${f3}:${f4}:${f5}`;
      }
    }
  }

  // --- Nose width ratio ---
  const leftNostril = findLandmark(landmarks, 'left_nostril');
  const rightNostril = findLandmark(landmarks, 'right_nostril');

  let noseWidthRatio = '0.618';
  if (leftNostril && rightNostril && leftEyeInner && rightEyeInner) {
    const noseWidth = Math.abs(rightNostril.x - leftNostril.x);
    const interEyeDist = Math.abs(rightEyeInner.x - leftEyeInner.x);

    if (interEyeDist > 0) {
      const ratio = noseWidth / interEyeDist;
      noseWidthRatio = ratio.toFixed(3);

      deviations.push({
        name: 'Nose Width Ratio',
        measured: ratio.toFixed(3),
        ideal: '1.000',
        landmarks: 'nostril width vs inter-eye distance',
        category: classifyDeviation(ratio, 1.0),
      });
    }
  }

  // --- Lip width ratio ---
  const leftMouthCorner = findLandmark(landmarks, 'left_mouth_corner');
  const rightMouthCorner = findLandmark(landmarks, 'right_mouth_corner');

  let lipWidthRatio = '1.618';
  if (leftMouthCorner && rightMouthCorner && leftNostril && rightNostril) {
    const mouthWidth = Math.abs(rightMouthCorner.x - leftMouthCorner.x);
    const noseWidth = Math.abs(rightNostril.x - leftNostril.x);

    if (noseWidth > 0) {
      const ratio = mouthWidth / noseWidth;
      lipWidthRatio = ratio.toFixed(3);

      deviations.push({
        name: 'Lip-to-Nose Width Ratio',
        measured: ratio.toFixed(3),
        ideal: GOLDEN_RATIO.toFixed(3),
        landmarks: 'mouth width vs nose width',
        category: classifyDeviation(ratio, GOLDEN_RATIO),
      });
    }
  }

  // --- Golden ratio: face height/width ---
  const leftJaw = findLandmark(landmarks, 'left_jaw');
  const rightJaw = findLandmark(landmarks, 'right_jaw');

  if (leftJaw && rightJaw && hairline && chin) {
    const faceWidth = Math.abs(rightJaw.x - leftJaw.x);
    const faceHeight = Math.abs(chin.y - hairline.y);

    if (faceWidth > 0) {
      const ratio = faceHeight / faceWidth;
      deviations.push({
        name: 'Face Height/Width Ratio',
        measured: ratio.toFixed(3),
        ideal: GOLDEN_RATIO.toFixed(3),
        landmarks: 'hairline-to-chin vs jaw width',
        category: classifyDeviation(ratio, GOLDEN_RATIO),
      });
    }
  }

  const goldenRatioScore = calculateGoldenRatioScore(landmarks);

  return {
    face_thirds: faceThirds,
    face_fifths: faceFifths,
    eye_spacing: eyeSpacing,
    nose_width_ratio: noseWidthRatio,
    lip_width_ratio: lipWidthRatio,
    golden_ratio_score: goldenRatioScore,
    deviations,
  };
}
