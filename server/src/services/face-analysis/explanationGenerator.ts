/**
 * Explanation Generator
 *
 * Converts measured deviations, feature classifications, and scores
 * into human-readable, feature-specific explanations.
 *
 * Replaces generic text like "Unique facial character" with measurable,
 * data-driven descriptions.
 */

import type {
  FaceShape,
  FeatureClassifications,
  ProportionDeviation,
  LandmarkPoint,
  EyeAnalysis,
  EyebrowAnalysis,
  NoseAnalysis,
  LipsAnalysis,
  JawAnalysis,
  ChinAnalysis,
  ForeheadAnalysis,
  HairlineAnalysis,
} from '../../types/face-analysis';

// --- Face shape explanation based on actual ratios ---

export function explainFaceShape(
  faceShape: FaceShape,
  faceHeightWidthRatio: number | null,
  jawWidth: number | null,
  cheekboneWidth: number | null
): string {
  const ratioDesc = faceHeightWidthRatio
    ? ` Your face height-to-width ratio is ${faceHeightWidthRatio.toFixed(2)}.`
    : '';

  const shapeExplanations: Record<FaceShape, string> = {
    Oval: `Your face is classified as oval — the length is approximately 1.5× the width, with a gently curved jawline and balanced proportions.${ratioDesc}`,
    Round: `Your face is classified as round — the width and length are nearly equal, with soft angles at the jaw and full cheeks.${ratioDesc}`,
    Square: `Your face is classified as square — the forehead, cheekbones, and jaw are approximately the same width, with a strong angular jawline.${ratioDesc}`,
    Diamond: `Your face is classified as diamond — the cheekbones are the widest point, with a narrower forehead and jawline tapering to the chin.${ratioDesc}`,
    Heart: `Your face is classified as heart-shaped — the forehead is wider than the jawline, which tapers to a narrower chin.${ratioDesc}`,
    Triangle: `Your face is classified as triangle — the jawline is wider than the forehead, creating a broader base.${ratioDesc}`,
    Oblong: `Your face is classified as oblong — the length is noticeably greater than the width, with a longer mid-face region.${ratioDesc}`,
  };

  return shapeExplanations[faceShape];
}

// --- Symmetry explanation with specifics ---

export function explainSymmetry(
  score: number,
  asymmetricAreas: { area: string; deviation: number }[]
): string {
  if (score >= 90) {
    return `Your facial symmetry score of ${score}/100 indicates highly balanced features. Both sides of your face are very closely aligned.`;
  }

  if (score >= 75) {
    const topIssue = asymmetricAreas[0];
    const areaNote = topIssue
      ? ` The most notable asymmetry is around your ${topIssue.area}.`
      : '';
    return `Your facial symmetry score of ${score}/100 shows good overall balance with minor natural variations.${areaNote}`;
  }

  if (score >= 60) {
    const issues = asymmetricAreas.slice(0, 2).map(a => a.area).join(' and ');
    return `Your facial symmetry score of ${score}/100 shows moderate natural asymmetry, particularly around your ${issues || 'facial features'}. This is within normal range — most faces show some degree of asymmetry.`;
  }

  const issues = asymmetricAreas.slice(0, 3).map(a => a.area).join(', ');
  return `Your facial symmetry score of ${score}/100 indicates noticeable asymmetry in your ${issues || 'facial features'}. Note: head rotation or angle in the photo can significantly affect this measurement.`;
}

// --- Golden ratio explanation ---

export function explainGoldenRatio(
  score: number,
  deviations: ProportionDeviation[]
): string {
  const closeToIdeal = deviations.filter(d => d.category === 'close to ideal');
  const farFromIdeal = deviations.filter(d => d.category === 'far from ideal');

  if (score >= 85) {
    return `Your golden ratio alignment of ${score}/100 indicates excellent facial proportions. ${closeToIdeal.length} of ${deviations.length} measured ratios are close to classical aesthetic ideals.`;
  }

  if (score >= 65) {
    const strongAreas = closeToIdeal.slice(0, 2).map(d => d.name.toLowerCase()).join(' and ');
    const note = strongAreas ? ` Strongest alignment in your ${strongAreas}.` : '';
    return `Your golden ratio alignment of ${score}/100 shows good proportional balance.${note}`;
  }

  if (farFromIdeal.length > 0) {
    const area = farFromIdeal[0].name.toLowerCase();
    return `Your golden ratio alignment of ${score}/100 shows some deviation from classical proportions, particularly in your ${area} (measured ${farFromIdeal[0].measured} vs ideal ${farFromIdeal[0].ideal}).`;
  }

  return `Your golden ratio alignment of ${score}/100 indicates moderate deviation from classical proportions. This does not indicate unattractiveness — many attractive faces deviate from these mathematical ideals.`;
}

// --- Feature-specific recommendations ---

export function generateEyeRecommendations(
  features: FeatureClassifications,
  eyeSpacingRatio: number | null
): string[] {
  const recs: string[] = [];

  if (features.eye_distance === 'close' || (eyeSpacingRatio !== null && eyeSpacingRatio < 0.85)) {
    recs.push('Light-colored eyeshadow on inner corners can create the illusion of wider spacing');
    recs.push('Avoid heavy eyeliner on inner corners which can make eyes appear closer');
  } else if (features.eye_distance === 'wide' || (eyeSpacingRatio !== null && eyeSpacingRatio > 1.15)) {
    recs.push('Darker shading on inner eye corners can visually reduce spacing');
    recs.push('Frames with a prominent bridge draw attention inward');
  }

  if (features.eye_size === 'small') {
    recs.push('Light, shimmery eyeshadow and curled lashes can open up smaller eyes');
  }

  if (features.eye_tilt === 'downturned') {
    recs.push('Upward-angled liner at the outer corners lifts the eye visually');
  } else if (features.eye_tilt === 'upturned') {
    recs.push('Your natural eye shape is well-suited for cat-eye and wing liner styles');
  }

  if (features.eye_depth === 'deep-set') {
    recs.push('Light matte shades on the lid bring deep-set eyes forward');
  } else if (features.eye_depth === 'prominent' || features.eye_depth === 'protruding') {
    recs.push('Darker matte shades can help set prominent eyes back slightly');
  }

  if (recs.length === 0) {
    recs.push('Your eye proportions are well-balanced — most styles complement your natural shape');
  }

  return recs;
}

export function generateEyebrowSuggestions(
  features: FeatureClassifications,
  faceShape: FaceShape
): string[] {
  const suggestions: string[] = [];

  if (features.eyebrow_thickness === 'thin') {
    suggestions.push('Filling in brows with light strokes can add structural definition');
  } else if (features.eyebrow_thickness === 'thick' || features.eyebrow_thickness === 'bushy') {
    suggestions.push('Professional shaping can define natural fullness without over-thinning');
  }

  // Face shape specific brow advice
  if (faceShape === 'Round') {
    suggestions.push('A higher arch adds vertical definition that elongates round face shapes');
  } else if (faceShape === 'Oblong') {
    suggestions.push('A flatter, straighter brow shape adds horizontal balance to longer faces');
  } else if (faceShape === 'Square') {
    suggestions.push('A soft curved arch softens strong angular jawlines');
  } else if (faceShape === 'Heart') {
    suggestions.push('A rounded soft arch complements heart-shaped faces by framing the eyes gently');
  }

  if (features.eyebrow_density === 'sparse') {
    suggestions.push('Growth serums or microblading can add density to sparse areas');
  }

  if (suggestions.length === 0) {
    suggestions.push('Your brow shape naturally complements your facial structure');
  }

  return suggestions;
}

export function generateLipSuggestions(
  features: FeatureClassifications
): string[] {
  const suggestions: string[] = [];

  if (features.lip_fullness === 'thin') {
    suggestions.push('Slightly overlining the lip edge with a matching pencil adds subtle fullness');
    suggestions.push('Lighter, glossy lip colors create the illusion of volume');
  } else if (features.lip_fullness === 'full' || features.lip_fullness === 'very full') {
    suggestions.push('Matte lipsticks in deeper tones can define full lips elegantly');
  }

  if (features.lip_width === 'narrow') {
    suggestions.push('Extending color slightly beyond the natural corners adds perceived width');
  } else if (features.lip_width === 'wide') {
    suggestions.push('Keeping color within the natural lip line maintains balanced proportions');
  }

  if (features.lip_shape === 'asymmetric' || features.lip_shape === 'uneven') {
    suggestions.push('A lip pencil can even out natural asymmetry for a more balanced appearance');
  }

  if (suggestions.length === 0) {
    suggestions.push('Your lip proportions are well-balanced — most lip colors and styles suit you');
  }

  return suggestions;
}

// --- Chin balance assessment ---

export function assessChinBalance(
  features: FeatureClassifications,
  faceShape: FaceShape
): string {
  const projection = features.chin_projection?.toLowerCase() || '';
  const width = features.chin_width?.toLowerCase() || '';

  if (projection === 'balanced' || projection === 'proportional' || projection === 'normal') {
    if (width === 'average' || width === 'proportional' || width === 'medium') {
      return 'Well-balanced — chin projection and width are proportional to your face shape';
    }
    if (width === 'narrow' || width === 'small') {
      return 'Balanced projection with narrower width — typical of heart and diamond face shapes';
    }
    if (width === 'wide' || width === 'broad') {
      return 'Balanced projection with broader width — contributes to a strong lower face';
    }
  }

  if (projection === 'prominent' || projection === 'forward' || projection === 'strong') {
    return 'Slightly prominent chin projection — creates a defined profile and strong jawline connection';
  }

  if (projection === 'recessed' || projection === 'weak' || projection === 'short') {
    return 'Slightly recessed chin — beard styles that add chin volume can enhance balance';
  }

  // Fallback based on face shape
  const shapeDefaults: Record<FaceShape, string> = {
    Oval: 'Proportional to your oval face structure',
    Round: 'Soft and rounded, consistent with your overall face shape',
    Square: 'Strong and angular, reinforcing your square face structure',
    Diamond: 'Narrower than your cheekbones, characteristic of diamond faces',
    Heart: 'Tapered and pointed, a defining feature of heart-shaped faces',
    Triangle: 'Broad base consistent with your triangle face structure',
    Oblong: 'Proportional length, contributing to your elongated face profile',
  };

  return shapeDefaults[faceShape] || 'Proportional to your overall facial structure';
}

// --- AI Summary Generator (data-driven, replaces template) ---

export function generateDataDrivenSummary(params: {
  faceShape: FaceShape;
  overallScore: number;
  symmetryScore: number;
  goldenRatioScore: number;
  confidence: number;
  strengths: string[];
  deviations: ProportionDeviation[];
  features: FeatureClassifications;
}): string {
  const {
    faceShape, overallScore, symmetryScore, goldenRatioScore,
    confidence, strengths, deviations, features,
  } = params;

  const parts: string[] = [];

  // Opening with face shape and key metric
  const scoreLabel =
    overallScore >= 80 ? 'excellent' :
    overallScore >= 65 ? 'strong' :
    overallScore >= 50 ? 'balanced' : 'moderate';

  parts.push(
    `Your ${faceShape.toLowerCase()} face shape achieved an overall harmony score of ${overallScore}/100, reflecting ${scoreLabel} facial balance.`
  );

  // Mention strongest proportion
  const closeToIdeal = deviations.filter(d => d.category === 'close to ideal');
  if (closeToIdeal.length > 0) {
    parts.push(
      `Your ${closeToIdeal[0].name.toLowerCase()} is particularly well-proportioned (${closeToIdeal[0].measured} vs ideal ${closeToIdeal[0].ideal}).`
    );
  }

  // Mention one real strength
  const realStrength = strengths.find(s =>
    !s.includes('Unique facial character') &&
    !s.includes('Distinctive feature combination') &&
    !s.includes('Versatile face shape')
  );
  if (realStrength) {
    parts.push(`Notable strength: ${realStrength.toLowerCase()}.`);
  }

  // Confidence caveat if low
  if (confidence < 60) {
    parts.push('Note: image quality or angle may affect measurement accuracy.');
  }

  // Closing with recommendation direction
  const recFocus = faceShape === 'Round' || faceShape === 'Oblong'
    ? 'Recommendations focus on creating visual balance through proportion-correcting styles.'
    : 'Recommendations below are tailored to complement your natural proportions.';
  parts.push(recFocus);

  return parts.join(' ');
}

// --- Strengths identifier (improved, no generic fallbacks) ---

export function identifyMeasuredStrengths(
  scores: { symmetry: number; goldenRatio: number; harmony: number; overall: number },
  features: FeatureClassifications,
  deviations: ProportionDeviation[],
  faceShape: FaceShape
): string[] {
  const strengths: string[] = [];

  // Score-based strengths with specifics
  if (scores.symmetry >= 80) {
    strengths.push('High facial symmetry — both sides of your face are well-balanced');
  } else if (scores.symmetry >= 70) {
    strengths.push('Good facial symmetry');
  }

  if (scores.goldenRatio >= 80) {
    strengths.push('Excellent proportional alignment with classical aesthetic ratios');
  } else if (scores.goldenRatio >= 70) {
    strengths.push('Well-balanced facial proportions');
  }

  if (scores.harmony >= 80) {
    strengths.push('Strong feature placement harmony — eyes, nose, and mouth are well-positioned');
  }

  // Proportion-based strengths
  const idealProps = deviations.filter(d => d.category === 'close to ideal');
  for (const prop of idealProps.slice(0, 2)) {
    strengths.push(`Well-proportioned ${prop.name.toLowerCase()} (${prop.measured} ≈ ideal ${prop.ideal})`);
  }

  // Feature-based strengths with explanations
  if (features.jaw_definition === 'strong' || features.jaw_definition === 'very defined') {
    strengths.push('Well-defined jawline providing strong facial structure');
  }

  if (features.eyebrow_shape === 'arched' || features.eyebrow_shape === 'soft arch') {
    strengths.push('Naturally well-shaped eyebrow arch');
  }

  if (features.lip_fullness === 'full' || features.lip_fullness === 'medium-full') {
    strengths.push('Balanced lip volume');
  }

  if (features.eye_shape === 'almond') {
    strengths.push('Almond eye shape — versatile and suits many styling approaches');
  }

  if (features.nose_bridge_shape === 'straight') {
    strengths.push('Straight nose bridge profile');
  }

  if (features.forehead_height === 'proportional' || features.forehead_height === 'medium') {
    strengths.push('Well-proportioned forehead height');
  }

  if (features.chin_projection === 'balanced' || features.chin_projection === 'proportional') {
    strengths.push('Balanced chin projection');
  }

  // Face shape specific strengths
  if (faceShape === 'Oval') {
    strengths.push('Oval face shape — the most versatile for hairstyles and accessories');
  }

  // If we still have fewer than 3, add measured observations (not generic filler)
  if (strengths.length < 3) {
    if (features.jaw_shape) {
      strengths.push(`Distinctive ${features.jaw_shape.toLowerCase()} jawline shape`);
    }
    if (features.eye_size && strengths.length < 3) {
      strengths.push(`${features.eye_size.charAt(0).toUpperCase() + features.eye_size.slice(1)} eye size with ${features.eye_shape || 'natural'} shape`);
    }
    if (features.hairline_shape && strengths.length < 3) {
      strengths.push(`${features.hairline_shape.charAt(0).toUpperCase() + features.hairline_shape.slice(1)} hairline pattern`);
    }
  }

  return strengths.slice(0, 8); // Cap at 8 max
}
