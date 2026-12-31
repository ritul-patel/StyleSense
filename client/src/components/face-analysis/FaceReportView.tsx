import LandmarkPreview from "./LandmarkPreview";
import StyleIllustration from "./StyleIllustration";
import { recommendations } from "@/lib/face-analysis/recommendations";
import type { FaceAnalysisResult } from "@/types/face-analysis";

export default function FaceReportView({ data }: { data: FaceAnalysisResult }) {
  const m = data.measurements;
  const rows = m && [
    ["Forehead to chin / cheek width", m.heightRatio],
    ["Temple width / cheek width", m.templeRatio],
    ["Jaw width / cheek width", m.jawRatio],
    ["Inner eye gap / average eye width", m.eyeRatio],
    ["Mean mirror offset / cheek width", m.mirrorOffset],
  ] as const;
  return (
    <div className="w-full max-w-4xl space-y-6">
      <section className="rounded-3xl border border-violet-100 bg-violet-50 px-6 py-7 sm:px-9">
        <div className={data.overlay ? "grid gap-6 md:grid-cols-[minmax(0,300px)_1fr] md:items-center" : ""}>
        {data.overlay && <LandmarkPreview {...data.overlay} />}
        <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-violet-700">Estimated outline</p>
        <h2 className="my-2 text-3xl font-bold">{data.face_shape}</h2>
        <p className="text-sm leading-relaxed text-gray-700">
          {data.face_shape === "Mixed" && "The outline falls between categories. Use the proportions below to choose styles. "}
          Camera angle, expression and lens distance can change these estimates. Use them as a starting point for styling.
        </p>
        <dl className="mt-5 grid gap-4 sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3 text-sm">
          {[
            ["Relative length", data.length],
            ["Jaw contour", data.jaw],
            ["Eye gap vs. one eye", data.spacing],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-gray-600">{label}</dt>
              <dd className="capitalize font-semibold mt-1">{value}</dd>
            </div>
          ))}
        </dl>
        </div>
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-xl font-semibold">Styles to try</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {recommendations(data).map(({ title, text, example, kind }) => (
            <article key={title} className="rounded-2xl border border-gray-200 bg-white p-5">
              <StyleIllustration kind={kind} profile={data} label={example} />
              <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-violet-700">{title}</p>
              <h3 className="mt-1 mb-2 text-lg font-bold">{example}</h3>
              <p className="text-sm leading-6 text-gray-700">{text}</p>
            </article>
          ))}
        </div>
      </section>
      {rows && (
        <details className="rounded-2xl border border-gray-200 bg-white p-5">
          <summary className="cursor-pointer font-semibold">How this photo was measured</summary>
          <p className="mt-3 text-sm text-gray-600">
            MediaPipe mapped 478 points on your photo and a mirrored copy. We leveled the eye line and averaged the two sets of ratios.
            A ratio of 1.00 means the two distances match.
          </p>
          <dl className="my-4 divide-y divide-gray-100">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 py-2 text-sm">
                <dt>{label}</dt>
                <dd className="font-semibold tabular-nums">{value.toFixed(2)}</dd>
              </div>
            ))}
          </dl>
          <p className="text-sm text-gray-600">
            Mirror offset compares five pairs of points around the center line between the eyes.
            Even a slight turn changes it. These ratios describe this photo and do not rate appearance.
          </p>
        </details>
      )}
    </div>
  );
}
