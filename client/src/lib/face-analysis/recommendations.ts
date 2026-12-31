import type { StyleProfile } from "@/types/face-analysis";

const hair = {
  Oval: "Try a side part with cheekbone-length layers. It adds movement while keeping the outline visible.",
  Round: "Try a textured quiff or long layers starting below the chin. Height at the crown draws the eye upward.",
  Oblong: "Try a soft fringe or a mid-length cut with volume near the ears. Both add horizontal lines.",
  Square: "Try a loose side sweep or waves that fall below the jaw. Curved edges contrast with a broader jaw.",
  Heart: "Try a chin-length bob or curls around the jaw to add fullness below the temples.",
  Diamond: "Try curtain bangs or a side fringe with volume near the temples to frame prominent cheekbones.",
  Mixed: "Start with a change of part. Compare a center part and a side sweep in the same light before choosing a cut.",
};
const cuts = {
  Oval: "Side-parted layers", Round: "Textured quiff", Oblong: "Soft fringe",
  Square: "Side-swept waves", Heart: "Chin-length bob", Diamond: "Curtain fringe", Mixed: "Soft side part",
};
const frames = {
  compact: "Try shallow rectangular frames with a defined brow line to add angles without covering the cheeks.",
  medium: "Start with frames about as wide as your cheekbones. Try round lenses for softer lines or rectangles for definition.",
  elongated: "Try deeper lenses with a strong horizontal rim to break up vertical length.",
};
const bridge = {
  narrower: "A light bridge with darker outer corners draws attention outward.",
  similar: "Try an even rim weight, and check that each pupil sits near the center of its lens.",
  wider: "A contrasting bridge draws attention toward the center.",
};

export function recommendations({ face_shape, length, jaw, spacing }: StyleProfile) {
  const beard = length === "elongated"
    ? "Keep the chin short and leave fullness at the sides. A rounded base adds width without extra length."
    : jaw === "tapered"
      ? "Try a short boxed beard with slightly fuller jaw corners to add width below your cheeks."
      : jaw === "broad"
        ? "Try shorter sides and a rounded chin line to contrast with the wider jaw."
        : "Try even stubble with a clean neckline to follow the natural jaw contour.";
  const frameStyle = length === "compact" ? "Slim rectangles" :
    length === "elongated" ? "Deep square frames" : jaw === "broad" ? "Round frames" : "Soft rectangles";
  const beardStyle = length === "elongated" ? "Short rounded beard" :
    jaw === "tapered" ? "Short boxed beard" : jaw === "broad" ? "Rounded chin" : "Even stubble";
  const hairTip = length === "elongated" ? "Keep lift low at the crown to avoid adding length." :
    jaw === "broad" ? "For a softer outline, keep the ends away from the jaw corners." :
    length === "compact" ? "Keep the sides close if you want more height." : "Check where the ends fall when your hair is dry.";
  return [
    { kind: "hair", title: "Hair", example: cuts[face_shape], text: hair[face_shape] + " " + hairTip },
    { kind: "frames", example: frameStyle, title: "Glasses", text: frames[length] + " " + bridge[spacing] },
    { kind: "beard", example: beardStyle, title: "If you wear a beard", text: beard },
  ] as const;
}
