import {
  FaceShape,
  HairstyleRecommendation,
  BeardRecommendation,
  GlassesRecommendation,
  StyleSuggestions,
  FeatureClassifications,
} from "../../types/face-analysis";

// --- Hairstyle lookup tables keyed by face shape ---

const hairstyleLookup: Record<FaceShape, HairstyleRecommendation[]> = {
  Oval: [
    { name: "Classic Side Part", suitability_score: 92, difficulty: "easy", maintenance: "low", explanation: "Oval faces suit almost any style. A side part adds structure without overwhelming balanced proportions." },
    { name: "Textured Crop", suitability_score: 88, difficulty: "easy", maintenance: "low", explanation: "Adds casual texture on top while keeping sides neat, complementing oval symmetry." },
    { name: "Slicked Back", suitability_score: 85, difficulty: "moderate", maintenance: "medium", explanation: "Exposes the forehead and jawline, highlighting the balanced oval shape." },
    { name: "Quiff", suitability_score: 82, difficulty: "moderate", maintenance: "medium", explanation: "Volume on top adds height without disrupting the natural oval balance." },
  ],
  Round: [
    { name: "Pompadour", suitability_score: 90, difficulty: "moderate", maintenance: "medium", explanation: "Height on top elongates a round face, creating the illusion of a more oval shape." },
    { name: "Faux Hawk", suitability_score: 86, difficulty: "moderate", maintenance: "medium", explanation: "Adds vertical volume and angles to offset facial roundness." },
    { name: "Undercut with Volume", suitability_score: 84, difficulty: "moderate", maintenance: "medium", explanation: "Short sides with volume on top slim the face and add angular definition." },
    { name: "Side Swept Fringe", suitability_score: 80, difficulty: "easy", maintenance: "low", explanation: "An angled fringe breaks the circular symmetry and adds visual length." },
  ],
  Square: [
    { name: "Textured Fringe", suitability_score: 90, difficulty: "easy", maintenance: "low", explanation: "Softens the strong jawline with textured layers across the forehead." },
    { name: "Medium Length Layers", suitability_score: 87, difficulty: "moderate", maintenance: "medium", explanation: "Layers add softness around the angular jawline and temples." },
    { name: "Messy Quiff", suitability_score: 84, difficulty: "easy", maintenance: "low", explanation: "Relaxed texture on top balances the structured jaw and forehead." },
    { name: "Curtain Bangs", suitability_score: 81, difficulty: "easy", maintenance: "low", explanation: "Parted bangs frame the face softly, reducing the boxy appearance." },
  ],
  Diamond: [
    { name: "Side Part with Volume", suitability_score: 91, difficulty: "easy", maintenance: "low", explanation: "Adds width at the forehead and temples, balancing narrow top and bottom." },
    { name: "Textured Crop", suitability_score: 87, difficulty: "easy", maintenance: "low", explanation: "Keeps attention on the eyes and cheekbones, the diamond face's best features." },
    { name: "Fringe Forward", suitability_score: 84, difficulty: "easy", maintenance: "low", explanation: "A forward fringe minimizes a narrow forehead and highlights cheekbones." },
    { name: "Chin-Length Layers", suitability_score: 80, difficulty: "moderate", maintenance: "medium", explanation: "Adds volume near the chin, balancing the wider cheekbone area." },
  ],
  Heart: [
    { name: "Side Swept Style", suitability_score: 90, difficulty: "easy", maintenance: "low", explanation: "Draws attention downward, balancing a wider forehead with a narrower chin." },
    { name: "Medium Textured Layers", suitability_score: 87, difficulty: "moderate", maintenance: "medium", explanation: "Volume at jaw level balances the wider forehead and pointed chin." },
    { name: "Curtain Bangs", suitability_score: 85, difficulty: "easy", maintenance: "low", explanation: "Softens the forehead width and frames the face symmetrically." },
    { name: "Messy Fringe", suitability_score: 82, difficulty: "easy", maintenance: "low", explanation: "A casual fringe conceals forehead width while keeping a relaxed look." },
  ],
  Triangle: [
    { name: "Voluminous Top", suitability_score: 91, difficulty: "moderate", maintenance: "medium", explanation: "Added volume at the crown balances a wider jawline and narrower forehead." },
    { name: "Side Part with Height", suitability_score: 87, difficulty: "easy", maintenance: "low", explanation: "Height and width on top counterbalances the dominant jawline." },
    { name: "Textured Pompadour", suitability_score: 84, difficulty: "moderate", maintenance: "medium", explanation: "Upward volume creates proportion between the narrow top and wide jaw." },
    { name: "Layered Fringe", suitability_score: 80, difficulty: "easy", maintenance: "low", explanation: "Layers across the forehead widen the upper face to match the jawline." },
  ],
  Oblong: [
    { name: "Textured Fringe", suitability_score: 92, difficulty: "easy", maintenance: "low", explanation: "A fringe shortens the face visually, reducing the elongated appearance." },
    { name: "Side Part Classic", suitability_score: 88, difficulty: "easy", maintenance: "low", explanation: "Horizontal emphasis from the part adds width without extra height." },
    { name: "Layered Medium Cut", suitability_score: 85, difficulty: "moderate", maintenance: "medium", explanation: "Side volume at ear level adds width, making the face appear shorter." },
    { name: "Buzz Cut with Fade", suitability_score: 80, difficulty: "easy", maintenance: "low", explanation: "A low-maintenance cut that avoids adding vertical height to the face." },
  ],
};

// --- Beard lookup tables keyed by face shape ---

interface BeardLookupEntry {
  style: string;
  category: "best" | "good" | "avoid";
}

const beardLookup: Record<FaceShape, BeardLookupEntry[]> = {
  Oval: [
    { style: "stubble", category: "best" },
    { style: "short beard", category: "best" },
    { style: "goatee", category: "good" },
    { style: "full beard", category: "good" },
    { style: "clean shave", category: "good" },
  ],
  Round: [
    { style: "goatee", category: "best" },
    { style: "short beard", category: "best" },
    { style: "stubble", category: "good" },
    { style: "clean shave", category: "good" },
    { style: "full beard", category: "avoid" },
  ],
  Square: [
    { style: "stubble", category: "best" },
    { style: "clean shave", category: "best" },
    { style: "short beard", category: "good" },
    { style: "goatee", category: "good" },
    { style: "full beard", category: "avoid" },
  ],
  Diamond: [
    { style: "full beard", category: "best" },
    { style: "short beard", category: "best" },
    { style: "stubble", category: "good" },
    { style: "goatee", category: "good" },
    { style: "clean shave", category: "avoid" },
  ],
  Heart: [
    { style: "full beard", category: "best" },
    { style: "short beard", category: "best" },
    { style: "stubble", category: "good" },
    { style: "goatee", category: "good" },
    { style: "clean shave", category: "avoid" },
  ],
  Triangle: [
    { style: "stubble", category: "best" },
    { style: "clean shave", category: "best" },
    { style: "goatee", category: "good" },
    { style: "short beard", category: "avoid" },
    { style: "full beard", category: "avoid" },
  ],
  Oblong: [
    { style: "stubble", category: "best" },
    { style: "goatee", category: "good" },
    { style: "clean shave", category: "good" },
    { style: "short beard", category: "good" },
    { style: "full beard", category: "avoid" },
  ],
};

// --- Glasses lookup tables keyed by face shape ---

interface GlassesLookupEntry {
  frame_shapes: string[];
  frame_sizes: string[];
  materials: string[];
  colors: string[];
}

const glassesLookup: Record<FaceShape, GlassesLookupEntry> = {
  Oval: {
    frame_shapes: ["rectangular", "aviator", "wayfarer", "round"],
    frame_sizes: ["medium", "large"],
    materials: ["acetate", "titanium", "mixed"],
    colors: ["tortoiseshell", "black", "navy", "gold"],
  },
  Round: {
    frame_shapes: ["rectangular", "square", "angular", "cat-eye"],
    frame_sizes: ["medium", "wide"],
    materials: ["metal", "acetate", "titanium"],
    colors: ["black", "dark brown", "gunmetal", "matte black"],
  },
  Square: {
    frame_shapes: ["round", "oval", "aviator", "rimless"],
    frame_sizes: ["medium", "narrow"],
    materials: ["titanium", "acetate", "wire"],
    colors: ["tortoiseshell", "gold", "silver", "transparent"],
  },
  Diamond: {
    frame_shapes: ["oval", "rimless", "cat-eye", "browline"],
    frame_sizes: ["medium", "narrow"],
    materials: ["titanium", "acetate", "mixed"],
    colors: ["gold", "silver", "tortoiseshell", "rose gold"],
  },
  Heart: {
    frame_shapes: ["aviator", "round", "rimless", "light bottom-heavy"],
    frame_sizes: ["medium", "narrow"],
    materials: ["wire", "titanium", "acetate"],
    colors: ["light tortoiseshell", "transparent", "gold", "silver"],
  },
  Triangle: {
    frame_shapes: ["browline", "cat-eye", "semi-rimless", "aviator"],
    frame_sizes: ["wide", "medium"],
    materials: ["acetate", "mixed", "metal"],
    colors: ["bold black", "tortoiseshell", "navy", "burgundy"],
  },
  Oblong: {
    frame_shapes: ["oversized", "round", "square", "wayfarer"],
    frame_sizes: ["large", "oversized"],
    materials: ["acetate", "mixed", "wood"],
    colors: ["tortoiseshell", "bold colors", "black", "transparent"],
  },
};

// --- Exported functions ---

/**
 * Returns personalized hairstyle recommendations based on face shape and features.
 * Always returns at least 3 recommendations.
 * Adjusts scores based on multiple feature characteristics with reasons.
 */
export function getHairstyleRecommendations(
  faceShape: FaceShape,
  features: FeatureClassifications
): HairstyleRecommendation[] {
  const baseRecommendations = [...hairstyleLookup[faceShape]];

  // Adjust scores based on specific feature classifications
  for (const rec of baseRecommendations) {
    const nameLower = rec.name.toLowerCase();
    let explanation = rec.explanation;

    // Forehead height adjustments
    if (features.forehead_height === "high" || features.forehead_height === "tall") {
      if (nameLower.includes("fringe") || nameLower.includes("bangs")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 5);
        explanation += " Particularly beneficial for a higher forehead.";
      }
      if (nameLower.includes("slicked") || nameLower.includes("pompadour")) {
        rec.suitability_score = Math.max(0, rec.suitability_score - 8);
        explanation += " May overemphasize a taller forehead.";
      }
    } else if (features.forehead_height === "low" || features.forehead_height === "short") {
      if (nameLower.includes("fringe") || nameLower.includes("bangs")) {
        rec.suitability_score = Math.max(0, rec.suitability_score - 5);
        explanation += " A fringe may make a shorter forehead appear even smaller.";
      }
      if (nameLower.includes("pompadour") || nameLower.includes("volume") || nameLower.includes("quiff")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 4);
        explanation += " Height on top helps balance a lower forehead.";
      }
    }

    // Hairline adjustments
    if (features.hairline_shape === "receding") {
      if (nameLower.includes("volume") || nameLower.includes("textured")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 3);
      }
      if (nameLower.includes("slicked") || nameLower.includes("buzz")) {
        rec.suitability_score = Math.max(0, rec.suitability_score - 5);
      }
    }

    // Jaw definition adjustments
    if (features.jaw_definition === "strong" || features.jaw_definition === "very defined") {
      // Strong jaws benefit from softer styles
      if (nameLower.includes("textured") || nameLower.includes("layer") || nameLower.includes("messy")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 2);
      }
    } else if (features.jaw_definition === "weak" || features.jaw_definition === "soft") {
      // Weaker jaws benefit from structured styles
      if (nameLower.includes("part") || nameLower.includes("undercut")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 3);
        explanation += " Adds structural definition to complement softer jaw.";
      }
    }

    // Eye distance adjustments for framing
    if (features.eye_distance === "close") {
      if (nameLower.includes("side") || nameLower.includes("swept")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 2);
      }
    } else if (features.eye_distance === "wide") {
      if (nameLower.includes("center") || nameLower.includes("forward")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 2);
      }
    }

    // Face length considerations for oblong/round
    if (faceShape === "Oblong" || faceShape === "Round") {
      if (features.forehead_width === "narrow" && nameLower.includes("volume")) {
        rec.suitability_score = Math.min(100, rec.suitability_score + 2);
      }
    }

    rec.explanation = explanation;
  }

  // Sort by suitability score descending
  baseRecommendations.sort((a, b) => b.suitability_score - a.suitability_score);

  return baseRecommendations;
}

/**
 * Returns beard recommendations categorized as best/good/avoid.
 * Returns null if jawline data is insufficient.
 */
export function getBeardRecommendations(
  faceShape: FaceShape,
  jawDefinition: string,
  jawShape: string
): BeardRecommendation[] | null {
  // Return null if jawline data is insufficient
  if (!jawDefinition || !jawShape) {
    return null;
  }

  const baseRecommendations = beardLookup[faceShape].map((entry) => ({
    style: entry.style,
    category: entry.category,
  }));

  // Adjust based on jaw characteristics
  for (const rec of baseRecommendations) {
    // Strong jawline makes clean shave more appealing
    if (jawDefinition === "strong" || jawDefinition === "very defined") {
      if (rec.style === "clean shave" && rec.category === "avoid") {
        rec.category = "good";
      }
    }
    // Weak jawline benefits from fuller beards
    if (jawDefinition === "weak" || jawDefinition === "soft") {
      if (rec.style === "full beard" && rec.category === "avoid") {
        rec.category = "good";
      }
      if (rec.style === "short beard" && rec.category === "avoid") {
        rec.category = "good";
      }
    }
  }

  return baseRecommendations;
}

/**
 * Returns glasses frame recommendations based on face shape and features.
 * Always returns at least 2 items per category.
 */
export function getGlassesRecommendations(
  faceShape: FaceShape,
  features: FeatureClassifications
): GlassesRecommendation {
  const base = glassesLookup[faceShape];

  const result: GlassesRecommendation = {
    frame_shapes: [...base.frame_shapes],
    frame_sizes: [...base.frame_sizes],
    materials: [...base.materials],
    colors: [...base.colors],
  };

  // Adjust based on eye distance
  if (features.eye_distance === "wide") {
    // Recommend bridge-focused frames for wide-set eyes
    if (!result.frame_shapes.includes("browline")) {
      result.frame_shapes.push("browline");
    }
  } else if (features.eye_distance === "close") {
    // Recommend lighter bridge frames for close-set eyes
    if (!result.frame_shapes.includes("rimless")) {
      result.frame_shapes.push("rimless");
    }
  }

  // Adjust size based on nose characteristics
  if (features.nose_length === "long" || features.nose_bridge_shape === "high") {
    if (!result.frame_sizes.includes("low-bridge fit")) {
      result.frame_sizes.push("low-bridge fit");
    }
  }

  return result;
}

/**
 * Identifies top 3+ positive facial characteristics based on scores and features.
 * @deprecated Use identifyMeasuredStrengths from explanationGenerator for richer output.
 */
export function identifyStrengths(
  scores: { symmetry: number; goldenRatio: number; overall: number },
  features: FeatureClassifications
): string[] {
  const strengths: string[] = [];
  const THRESHOLD = 70;

  // Score-based strengths
  if (scores.symmetry >= THRESHOLD) {
    strengths.push("Excellent facial symmetry");
  }
  if (scores.goldenRatio >= THRESHOLD) {
    strengths.push("Well-balanced facial proportions");
  }
  if (scores.overall >= 80) {
    strengths.push("Strong overall facial harmony");
  }

  // Feature-based strengths
  if (features.jaw_definition === "strong" || features.jaw_definition === "very defined") {
    strengths.push("Well-defined jawline");
  }
  if (features.eyebrow_shape === "arched" || features.eyebrow_shape === "soft arch") {
    strengths.push("Naturally well-shaped eyebrows");
  }
  if (features.lip_fullness === "full" || features.lip_fullness === "medium-full") {
    strengths.push("Balanced lip proportions");
  }
  if (features.eye_shape === "almond" || features.eye_shape === "wide") {
    strengths.push("Attractive eye shape");
  }
  if (features.nose_bridge_shape === "straight") {
    strengths.push("Straight nose bridge profile");
  }
  if (features.forehead_height === "proportional" || features.forehead_height === "medium") {
    strengths.push("Well-proportioned forehead");
  }
  if (features.chin_projection === "balanced" || features.chin_projection === "proportional") {
    strengths.push("Balanced chin projection");
  }

  // If still under 3, add measured feature observations instead of generic text
  if (strengths.length < 3 && features.jaw_shape) {
    strengths.push(`Distinctive ${features.jaw_shape} jawline shape`);
  }
  if (strengths.length < 3 && features.eye_size) {
    strengths.push(`${features.eye_size.charAt(0).toUpperCase() + features.eye_size.slice(1)} ${features.eye_shape || ""} eyes`);
  }
  if (strengths.length < 3 && features.hairline_shape) {
    strengths.push(`${features.hairline_shape.charAt(0).toUpperCase() + features.hairline_shape.slice(1)} hairline`);
  }

  return strengths;
}

/**
 * Generates combined style suggestions across all recommendation categories.
 */
export function generateStyleSuggestions(
  faceShape: FaceShape,
  features: FeatureClassifications
): StyleSuggestions {
  const hairstyleSuggestions: Record<FaceShape, string> = {
    Oval: "Most styles work well. Try textured crops or side parts to highlight balanced proportions.",
    Round: "Opt for styles with height and volume on top to elongate facial appearance.",
    Square: "Choose softer, layered styles to complement your strong angular jawline.",
    Diamond: "Styles with side volume balance cheekbones. Fringes work well for the forehead.",
    Heart: "Side-swept styles and medium layers balance a wider forehead with a narrower chin.",
    Triangle: "Add volume on top to create balance with a prominent jawline.",
    Oblong: "Fringes and side volume shorten the face visually. Avoid excessive top height.",
  };

  const beardSuggestions: Record<FaceShape, string> = {
    Oval: "Most beard styles suit your face. Stubble or a short beard enhances definition.",
    Round: "A goatee or shaped short beard adds angles. Avoid full rounded beards.",
    Square: "Light stubble or clean shave showcases your jawline. Avoid bulky beards.",
    Diamond: "A fuller beard adds width to your chin, balancing prominent cheekbones.",
    Heart: "A beard adds volume at the chin, balancing a wider forehead.",
    Triangle: "Keep facial hair minimal to avoid adding bulk to an already strong jaw.",
    Oblong: "Stubble adds width without length. Avoid long beards that elongate further.",
  };

  const glassesSuggestions: Record<FaceShape, string> = {
    Oval: "Most frame shapes work. Rectangular or aviator frames add subtle structure.",
    Round: "Angular or rectangular frames add definition and offset facial roundness.",
    Square: "Round or oval frames soften angular features. Try rimless for subtlety.",
    Diamond: "Oval or rimless frames complement cheekbones without competing visually.",
    Heart: "Light, bottom-heavy frames balance a wider forehead. Try aviators.",
    Triangle: "Bold upper frames like browlines draw attention upward to balance the jaw.",
    Oblong: "Oversized or round frames add width and visually shorten the face.",
  };

  const accessorySuggestions: Record<FaceShape, string> = {
    Oval: "Balanced proportions work with most accessories. Try classic stud earrings or a fedora hat.",
    Round: "Angular accessories like rectangular watches or pointed earrings add definition.",
    Square: "Rounded accessories soften angles. Try hoop earrings or a beanie hat.",
    Diamond: "Statement earrings highlight cheekbones. Scarves add softness at the neckline.",
    Heart: "Drop earrings draw the eye down. Wide-brimmed hats balance the forehead.",
    Triangle: "Visors or caps with structure at the crown balance a wide jawline.",
    Oblong: "Wide scarves and choker-style necklaces add horizontal emphasis.",
  };

  return {
    hairstyle: hairstyleSuggestions[faceShape],
    beard: beardSuggestions[faceShape],
    glasses: glassesSuggestions[faceShape],
    accessories: accessorySuggestions[faceShape],
  };
}
