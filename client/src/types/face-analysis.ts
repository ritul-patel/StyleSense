export type StyleProfile = {
  face_shape: "Oval" | "Round" | "Oblong" | "Square" | "Heart" | "Diamond" | "Mixed";
  length: "compact" | "medium" | "elongated";
  jaw: "tapered" | "moderate" | "broad";
  spacing: "narrower" | "similar" | "wider";
};

export type FaceAnalysisResult = StyleProfile & {
  // Only available during the local session.
  overlay?: { photo: File; points: { x: number; y: number }[]; width: number; height: number };
  measurements?: {
    heightRatio: number;
    jawRatio: number;
    templeRatio: number;
    eyeRatio: number;
    mirrorOffset: number;
  };
};

export type FaceAnalysisHistoryItem = Pick<StyleProfile, "face_shape"> & {
  id: string;
  created_at: string;
};
