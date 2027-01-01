import type { FaceAnalysisResult, StyleProfile } from "../../types/face-analysis";

export type Point = { x: number; y: number };
export type Detection = {
  points: Point[];
  width: number;
  height: number;
  pose: ArrayLike<number>;
};

// These bands describe a 2D outline in a photo. They are styling heuristics,
// not anatomical standards. Leave ambiguous outlines unclassified.
function outline(h: number, jaw: number, temple: number): StyleProfile["face_shape"] {
  if (h >= 1.31) return "Oblong";
  if (jaw <= 0.75 && temple >= 0.9) return "Heart";
  if (jaw <= 0.76 && temple <= 0.82) return "Diamond";
  if (h <= 1.16 && jaw >= 0.82) return "Square";
  if (h <= 1.1 && jaw >= 0.76 && jaw <= 0.8) return "Round";
  if (h >= 1.14 && h <= 1.27 && jaw > 0.75 && jaw <= 0.8) return "Oval";
  return "Mixed";
}

export function measureFace({ points, width, height, pose }: Detection) {
  const retry = "Try an upright, front-facing photo with a relaxed expression and both cheeks visible.";
  if (points.length !== 478 || ![width, height].every(n => Number.isFinite(n) && n > 0)
    || !points.every(p => Number.isFinite(p.x) && Number.isFinite(p.y))) {
    throw new Error("Face landmarks were incomplete. Try a clearer photo.");
  }
  if (points.some(p => p.x < 0.01 || p.x > 0.99 || p.y < 0.01 || p.y > 0.99)) {
    throw new Error("Include the whole face with room above your forehead and below your chin.");
  }
  // The rotation matrix includes the face's forward axis. Its z component
  // decreases as the face turns away in yaw or pitch, independent of roll.
  if (pose?.length !== 16 || !Number.isFinite(pose[10]) || pose[10] > 1.001 || pose[10] < Math.cos(16 * Math.PI / 180)) {
    throw new Error(retry);
  }
  const pixels = points.map(p => ({ x: p.x * width, y: p.y * height }));
  const a = pixels[33], b = pixels[263];
  if (Math.hypot(b.y - a.y, b.x - a.x) < 30) throw new Error(retry);
  const roll = Math.atan2(b.y - a.y, b.x - a.x);
  if (Math.abs(roll) > Math.PI / 8) throw new Error(retry);
  const c = Math.cos(roll), s = Math.sin(roll);
  const p = pixels.map(point => {
    const dx = point.x - (a.x + b.x) / 2;
    const dy = point.y - (a.y + b.y) / 2;
    return { x: dx * c + dy * s, y: dy * c - dx * s };
  });
  const span = (l: number, r: number) => p[r].x - p[l].x;
  const cheeks = span(234, 454);
  if (cheeks < 96) throw new Error("Your face is too small in this photo. Use a closer, higher-resolution portrait.");
  const h = (p[152].y - p[10].y) / cheeks;
  const jaw = span(172, 397) / cheeks;
  const temple = span(54, 284) / cheeks;
  const leftEye = span(33, 133), rightEye = span(362, 263);
  const gap = span(133, 362) / ((leftEye + rightEye) / 2);
  if (h < 0.85 || h > 1.65 || jaw < 0.5 || jaw > 1.1 || temple < 0.55 || temple > 1.15
    || Math.min(leftEye, rightEye) < cheeks * 0.1 || gap < 0.45 || gap > 2.25
    || Math.abs(p[1].x) > cheeks * 0.09) throw new Error(retry);

  // Reflect across the vertical through the outer-eye midpoint, after leveling.
  const pairs = [[54, 284], [234, 454], [172, 397], [61, 291], [133, 362]];
  const mirrorOffset = pairs.reduce((sum, [l, r]) =>
    sum + Math.hypot(p[l].x + p[r].x, p[l].y - p[r].y), 0) / pairs.length / cheeks;

  // A wide open mouth moves the chin and inflates the height estimate.
  if (Math.abs(p[14].y - p[13].y) > cheeks * 0.075) {
    throw new Error("Relax your jaw and gently close your lips for a more consistent outline.");
  }
  return classify({ heightRatio: h, jawRatio: jaw, templeRatio: temple, eyeRatio: gap, mirrorOffset });
}

type Ratios = NonNullable<FaceAnalysisResult["measurements"]>;

function classify(measurements: Ratios) {
  const { heightRatio: h, jawRatio: jaw, templeRatio: temple, eyeRatio: gap } = measurements;
  return {
    face_shape: outline(h, jaw, temple),
    length: h < 1.13 ? "compact" : h > 1.25 ? "elongated" : "medium",
    jaw: jaw <= 0.75 ? "tapered" : jaw >= 0.82 ? "broad" : "moderate",
    spacing: gap < 0.9 ? "narrower" : gap > 1.1 ? "wider" : "similar",
    measurements,
  } satisfies FaceAnalysisResult;
}

// Compare scale-independent measurements, never average the mirrored coordinates.
export function compareScans(original: Detection, mirror: Detection): FaceAnalysisResult {
  const first = measureFace(original);
  const second = measureFace(mirror);
  const mean = { ...first.measurements };
  for (const key of Object.keys(mean) as (keyof Ratios)[]) {
    const a = first.measurements[key], b = second.measurements[key];
    const tolerance = key === "eyeRatio" ? 0.18 : 0.06;
    if (Math.abs(a - b) > tolerance) {
      throw new Error("The two measurements varied too much. Try brighter light and face the camera straight on.");
    }
    mean[key] = (a + b) / 2;
  }
  const result: FaceAnalysisResult = classify(mean);
  if (first.face_shape !== second.face_shape) result.face_shape = "Mixed";
  if (first.jaw !== second.jaw) result.jaw = "moderate";
  if (first.length !== second.length) result.length = "medium";
  if (first.spacing !== second.spacing) result.spacing = "similar";
  return result;
}
