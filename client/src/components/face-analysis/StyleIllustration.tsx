import type { StyleProfile } from "@/types/face-analysis";

const fringe = {
  Oval: "M65 72Q51 10 113 13Q159 8 155 81Q146 57 130 35Q113 57 75 56L62 110Z",
  Round: "M68 74L62 39Q60 25 80 25Q99 -2 139 9L130 17L151 16Q163 32 151 68L142 44Q112 51 84 40Z",
  Heart: "M56 109Q42 5 112 10Q177 6 165 115L139 118L148 55Q115 67 74 54L79 119Z",
  Square: "M60 84C35 59 57 9 106 12C163 3 173 47 153 83L136 33Q117 61 79 67L65 101Z",
  Diamond: "M65 84Q43 11 109 15Q172 9 154 85Q119 67 110 39Q96 63 65 84Z",
  Oblong: "M64 79Q47 11 109 13Q165 8 155 78L144 60L123 63L119 52L115 63L93 59L89 51L86 59L74 57Z",
  Mixed: "M66 79Q48 16 99 14Q159 4 154 78L141 53Q120 50 96 33Q84 52 71 58Z",
};

export default function StyleIllustration({ kind, profile, label }: {
  kind: "hair" | "frames" | "beard"; profile: StyleProfile; label: string;
}) {
  const { length, jaw, face_shape, spacing } = profile;
  const rounded = length === "medium" && jaw === "broad";
  const lensHeight = length === "compact" ? 37 : length === "elongated" ? 65 : 50;
  const stubble = length !== "elongated" && jaw === "moderate";
  const base = length === "elongated" ? "Q110 145 62 98" :
    jaw === "tapered" ? "L149 127Q110 143 71 127L62 98" : "Q110 166 62 98";
  return (
    <svg viewBox="0 0 220 150" role="img" aria-label={label + " illustration"}
      className="w-full rounded-xl bg-violet-50">
      <circle cx="110" cy="76" r="68" fill={kind === "frames" ? "#ccede6" : "#e4dcfa"} />
      {kind === "frames" ? (
        <g stroke="#272038" fill="none" strokeWidth="5">
          <path d="M97 70Q110 62 123 70" strokeWidth={spacing === "wider" ? 9 : spacing === "similar" ? 5 : 3} />
          <path d="M23 64L12 60M197 64L208 60" strokeWidth={spacing === "narrower" ? 11 : 6} />
          {[60,160].map(x => (
            <g key={x}>
              <rect x={x-38} y={75-lensHeight/2} width="76" height={lensHeight}
                rx={rounded ? 38 : length === "compact" ? 9 : 17} fill="#f6fffe" />
              <path d={"M"+(x-22)+" 78l13 -13m-4 19l18 -18"} stroke="#d2eae9" strokeWidth="4" />
            </g>
          ))}
        </g>
      ) : (
        <g fill="#30233e">
          {kind === "hair" && face_shape !== "Round" && (
            <path d={face_shape === "Square" ? "M57 48Q34 72 48 90T36 136H178Q162 111 173 92T159 40Z" :
              face_shape === "Oval" ? "M59 45L47 137L172 142L154 39Z" : "M63 44Q51 90 64 113H156Q169 80 154 40Z"} />
          )}
          <path d="M91 99V131L52 150H168L129 131V99Z" fill="#b97758" />
          <path d="M65 58Q66 17 110 17Q154 17 155 58L151 91Q142 119 110 126Q78 119 69 91Z" fill="#e8ac82"/>
          <path d="M81 73q8 -5 16 0M123 73q8 -5 16 0M110 76l-4 12h7M101 101q9 4 18 0"
            fill="none" stroke="#593537" strokeWidth="2.4" strokeLinecap="round" />
          {kind === "hair" ? <path d={fringe[face_shape]} /> : <>
            <path d="M64 74Q43 6 109 12Q169 7 155 74L142 44Q100 52 76 43Z" />
            <path opacity={stubble ? .48 : 1} d={"M62 69Q77 97 96 96Q110 88 124 96Q143 97 158 69L158 98"+base+"ZM96 102Q110 97 124 102Q112 114 96 102Z"} fillRule="evenodd" />
          </>}
        </g>
      )}
    </svg>
  );
}
