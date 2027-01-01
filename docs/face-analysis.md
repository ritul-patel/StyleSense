# Face Analysis

The signed-in page runs MediaPipe Face Landmarker on the user's device. It uses no external inference API. Color analysis has a separate pipeline.

## Setup

Run **npm run dev** or **npm run build** in client. The pre-scripts copy the pinned MediaPipe Tasks Vision bundle and WASM files from node_modules to the local public directory. When invoking Next directly, first run **node scripts/prepare-face-runtime.mjs**. The browser fetches these assets only during analysis.

The repository includes Google's [float16 Face Landmarker model, version 1](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task). Its SHA-256 is 64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff. See the [MediaPipe web guide](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker/web_js).

## Processing and interpretation

A dedicated worker processes one portrait using the same-origin model. The worker requires WebAssembly, OffscreenCanvas and createImageBitmap. It checks for multiple faces and returns landmarks to the page in memory. The page terminates the worker on completion, cancellation or timeout. There is no cloud fallback.

The geometry code converts normalized points to pixels, corrects the eye-line tilt and compares widths with cheek width. It checks face size, crop, pose, mouth opening and landmark consistency. The worker detects the original and horizontally mirrored photo independently. We average their ratios, request another photo for large discrepancies and use Mixed when the outline labels disagree. This reduces sensitivity to orientation but cannot correct lens distortion. Mirror offset measures the mean distance between reflected pairs relative to cheek width. Camera angle and expression affect these measurements.

Shape labels and styling suggestions use heuristic bands. A mixed result means that the outline does not fit a single band. The thresholds have not been validated against a labeled population. Before tuning, compare repeated front-facing portraits with consent, tracking retake frequency and how often a label changes across different devices and lighting.

The live report can show the photo, five measurement guides or all 478 points. The component revokes the photo URL on unmount. Opening saved history starts a separate session without the photo or overlay. The hair, glasses and beard examples are locally rendered SVG illustrations based on the summary categories.

## Optional history

Apply [the schema](../server/sql/face_analyses_schema.sql) to the target database before deploying the summary routes. The script preserves old records and excludes legacy reports without a style profile from history. Local analysis works independently of these endpoints.

- POST /api/v1/face-analysis/reports accepts only face_shape, length, jaw and spacing categories after the user chooses Save summary.
- GET /api/v1/face-analysis/history lists the user's saved summaries. GET /api/v1/face-analysis/:id returns one profile for that account.
- DELETE /api/v1/face-analysis/:id removes one summary after confirmation in History. The server requires a valid ID, signed-in ownership and a non-null style profile. Missing and foreign IDs both return 404.
- Clearing analysis history or deleting the account removes saved summaries.

## Branch previews

When the production API lacks the feature routes, deploy the same commit to an isolated Render web service. Set **FACE_ANALYSIS_PREVIEW_API_URL** in Vercel for that preview branch only, using the verified Render HTTPS origin without a path. Redeploy the preview after setting it. This destination receives account bearer tokens, so verify that the service belongs to StyleSense. Other routes keep the existing API origin. Production ignores the override.

## Verification

From client with Node 24, run **node --test tests/face-analysis.test.mjs**. From server, run **npm test -- --runInBand src/routes/face-analysis**.

In a supported browser, check a blank image, multiple faces, a small face, a rotated portrait and a well-lit frontal portrait. Inspect network requests for the local worker, JS, WASM and model. Verify no portrait or landmarks leave the device. Save a summary, check the four categorical fields in the request and reopen the entry from history.
