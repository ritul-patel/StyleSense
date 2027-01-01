"use client";

import { useEffect, useRef, useState } from "react";
import type { FaceAnalysisResult } from "@/types/face-analysis";

type Overlay = NonNullable<FaceAnalysisResult["overlay"]>;
const outline = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,
  152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
const lines = [[10,152], [54,284], [234,454], [172,397], [133,362]];

export default function LandmarkPreview({ photo, points, width, height }: Overlay) {
  const image = useRef<SVGImageElement>(null);
  const [mode, setMode] = useState("Guides");
  useEffect(() => {
    const url = URL.createObjectURL(photo);
    const element = image.current;
    element?.setAttribute("href", url);
    return () => {
      element?.removeAttribute("href");
      URL.revokeObjectURL(url);
    };
  }, [photo]);

  // Use the detector's image space for both portrait and guides, even after scaling.
  const p = points.map(({x,y}) => [x * width, y * height]);
  const xs = p.map(([x]) => x), ys = p.map(([,y]) => y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const side = Math.max(Math.max(...xs)-Math.min(...xs), Math.max(...ys)-Math.min(...ys)) * 1.32;
  const unit = side / 300;
  return (
    <figure className="mx-auto w-full max-w-sm">
      <svg viewBox={[cx-side/2, cy-side/2, side, side].join(" ")}
        className="w-full rounded-2xl bg-slate-900" role="img"
        aria-label={"Your local portrait · " + mode}>
        <image ref={image} width={width} height={height} preserveAspectRatio="none" />
        {mode !== "Photo" && <>
          <rect width={width} height={height} fill="#180f32" opacity=".22" />
          <polygon points={outline.map(i => p[i].join(",")).join(" ")}
            stroke="#faf5ff" strokeWidth={1.2*unit} fill="none" />
          {mode === "Points" ? p.map(([x,y],i) => (
            <circle key={i} cx={x} cy={y} r={unit} fill="#a7f3d0" stroke="#142a34" strokeWidth={unit*.35} />
          )) : lines.map(([i,j]) => (
            <g key={i} stroke="#172033" strokeWidth={unit}>
              <line x1={p[i][0]} y1={p[i][1]} x2={p[j][0]} y2={p[j][1]} strokeWidth={unit*2.8} />
              <line x1={p[i][0]} y1={p[i][1]} x2={p[j][0]} y2={p[j][1]} stroke="#71ffda" strokeWidth={unit*1.6} />
              {[i,j].map(k => <circle key={k} cx={p[k][0]} cy={p[k][1]} r={unit*3} fill="white" />)}
            </g>
          ))}
        </>}
      </svg>
      <div className="my-3 flex rounded-xl bg-white p-1" role="group" aria-label="Photo overlay">
        {["Photo","Guides","Points"].map(label => (
          <button key={label} type="button" aria-pressed={mode === label} onClick={() => setMode(label)}
            className="flex-1 rounded-lg py-2 text-sm font-semibold text-violet-900 aria-pressed:bg-violet-700 aria-pressed:text-white">{label}</button>
        ))}
      </div>
      <figcaption className="text-xs leading-5 text-gray-700">
        {mode === "Guides" ? "Guides connect the height, temple, cheek, jaw and eye gap landmarks." :
          mode === "Points" ? "All 478 points detected on the original photo." : "Original portrait, cropped to the face."}
        {" "}Only visible on this device. Excluded from saved summaries.
      </figcaption>
    </figure>
  );
}
