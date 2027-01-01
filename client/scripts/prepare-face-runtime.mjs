import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Serve the pinned package from this origin, including the non-SIMD fallback.
const source = dirname(createRequire(import.meta.url).resolve("@mediapipe/tasks-vision"));
const target = fileURLToPath(new URL("../public/mediapipe/", import.meta.url));
mkdirSync(join(target, "wasm"), { recursive: true });
copyFileSync(join(source, "vision_bundle.mjs"), join(target, "vision_bundle.mjs"));
for (const name of readdirSync(join(source, "wasm"))) {
  if (/\.(js|wasm)$/.test(name)) {
    copyFileSync(join(source, "wasm", name), join(target, "wasm", name));
  }
}
