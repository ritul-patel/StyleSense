// Classic worker because MediaPipe uses importScripts to load its WASM glue.
// A new worker handles one photo. The page terminates it on completion or cancel.
self.onmessage = async ({ data: file }) => {
  if (!self.OffscreenCanvas || !self.createImageBitmap || !self.WebAssembly) {
    self.postMessage({ error: "On-device analysis needs a newer browser. Try updating your browser." });
    return;
  }
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    self.postMessage({ error: "Could not read this photo. Choose a JPEG, PNG or WebP." });
    return;
  }
  let detector;
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const { FilesetResolver, FaceLandmarker } = await import("/mediapipe/vision_bundle.mjs");
    const files = await FilesetResolver.forVisionTasks("/mediapipe/wasm");
    detector = await FaceLandmarker.createFromOptions(files, {
      baseOptions: { modelAssetPath: "/mediapipe/face_landmarker.task", delegate: "CPU" },
      runningMode: "IMAGE",
      numFaces: 2,
      outputFacialTransformationMatrixes: true,
    });
    const result = detector.detect(canvas);
    if (result.faceLandmarks.length !== 1) {
      self.postMessage({ error: result.faceLandmarks.length
        ? "Choose a photo of just one person."
        : "No face found. Try a clear, well-lit photo facing the camera." });
      return;
    }
    self.postMessage({
      width, height, points: result.faceLandmarks[0],
      pose: result.facialTransformationMatrixes[0]?.data,
    });
  } catch {
    self.postMessage({ error: "The local face model could not run. Reload the page or try another browser." });
  } finally {
    bitmap.close();
    detector?.close();
  }
};
