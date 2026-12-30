import { detectFaceLandmarks, FaceAnalysisError } from "./landmarkDetector";

// Mock the @google/genai module
jest.mock("@google/genai", () => {
  const mockGenerateContent = jest.fn();
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => ({
      models: {
        generateContent: mockGenerateContent,
      },
    })),
    Type: {
      OBJECT: "OBJECT",
      ARRAY: "ARRAY",
      STRING: "STRING",
      NUMBER: "NUMBER",
    },
    __mockGenerateContent: mockGenerateContent,
  };
});

// Access the mock
function getMockGenerateContent() {
  return require("@google/genai").__mockGenerateContent as jest.Mock;
}

// Sample valid response
const VALID_RESPONSE = {
  face_count: 1,
  landmarks: [
    { id: "left_eye_outer", x: 0.35, y: 0.4 },
    { id: "right_eye_outer", x: 0.65, y: 0.4 },
    { id: "nose_tip", x: 0.5, y: 0.55 },
  ],
  face_shape: "Oval",
  features: {
    eye_shape: "almond",
    eye_size: "medium",
    eye_distance: "average",
    eye_tilt: "neutral",
    eye_depth: "normal",
    eyebrow_thickness: "medium",
    eyebrow_shape: "arched",
    eyebrow_density: "full",
    eyebrow_position: "normal",
    nose_width: "medium",
    nose_length: "medium",
    nose_bridge_shape: "straight",
    nose_tip: "rounded",
    lip_shape: "full",
    lip_width: "medium",
    lip_fullness: "medium",
    jaw_definition: "moderate",
    jaw_shape: "rounded",
    jaw_sharpness: "soft",
    chin_width: "medium",
    chin_projection: "normal",
    forehead_height: "medium",
    forehead_width: "average",
    hairline_shape: "rounded",
  },
  skin_quality: {
    acne: "none",
    texture: "smooth",
    shine: 20,
    dryness: 30,
    oiliness: 25,
  },
};

describe("detectFaceLandmarks", () => {
  const imageBuffer = Buffer.from("fake-image-data");
  const mimeType = "image/jpeg";

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GEMINI_API_KEY = "test-api-key-12345";
  });

  afterEach(() => {
    delete process.env.GEMINI_API_KEY;
  });

  it("should return parsed landmarks for a valid single-face image", async () => {
    getMockGenerateContent().mockResolvedValue({
      text: JSON.stringify(VALID_RESPONSE),
    });

    const result = await detectFaceLandmarks(imageBuffer, mimeType);

    expect(result.face_shape).toBe("Oval");
    expect(result.landmarks).toHaveLength(3);
    expect(result.landmarks[0]).toEqual({ id: "left_eye_outer", x: 0.35, y: 0.4 });
    expect(result.features.eye_shape).toBe("almond");
    expect(result.skin_quality).not.toBeNull();
    expect(result.skin_quality!.acne).toBe("none");
  });

  it("should return null skin_quality when not provided", async () => {
    const response = { ...VALID_RESPONSE, skin_quality: null };
    getMockGenerateContent().mockResolvedValue({
      text: JSON.stringify(response),
    });

    const result = await detectFaceLandmarks(imageBuffer, mimeType);

    expect(result.skin_quality).toBeNull();
  });

  it("should throw NO_FACE_DETECTED when face_count is 0", async () => {
    const response = { ...VALID_RESPONSE, face_count: 0 };
    getMockGenerateContent().mockResolvedValue({
      text: JSON.stringify(response),
    });

    await expect(detectFaceLandmarks(imageBuffer, mimeType)).rejects.toMatchObject({
      code: "NO_FACE_DETECTED",
      message: expect.stringContaining("No face"),
    });
  });

  it("should throw MULTIPLE_FACES when face_count > 1", async () => {
    const response = { ...VALID_RESPONSE, face_count: 3 };
    getMockGenerateContent().mockResolvedValue({
      text: JSON.stringify(response),
    });

    await expect(detectFaceLandmarks(imageBuffer, mimeType)).rejects.toMatchObject({
      code: "MULTIPLE_FACES",
      message: expect.stringContaining("one face"),
    });
  });

  it("should throw PROCESSING_TIMEOUT on abort/timeout", async () => {
    getMockGenerateContent().mockRejectedValue(
      Object.assign(new Error("The operation was aborted"), { name: "AbortError" })
    );

    await expect(detectFaceLandmarks(imageBuffer, mimeType)).rejects.toMatchObject({
      code: "PROCESSING_TIMEOUT",
    });
  });

  it("should throw INTERNAL_ERROR on invalid JSON response", async () => {
    getMockGenerateContent().mockResolvedValue({
      text: "this is not json at all",
    });

    await expect(detectFaceLandmarks(imageBuffer, mimeType)).rejects.toMatchObject({
      code: "INTERNAL_ERROR",
    });
  });

  it("should throw CONFIGURATION_ERROR when GEMINI_API_KEY is missing", async () => {
    delete process.env.GEMINI_API_KEY;

    await expect(detectFaceLandmarks(imageBuffer, mimeType)).rejects.toMatchObject({
      code: "CONFIGURATION_ERROR",
      message: expect.stringContaining("not configured"),
    });
  });

  it("should throw ANALYSIS_FAILED on generic API errors", async () => {
    getMockGenerateContent().mockRejectedValue(new Error("Network failure"));

    await expect(detectFaceLandmarks(imageBuffer, mimeType)).rejects.toMatchObject({
      code: "ANALYSIS_FAILED",
    });
  });

  it("should handle response wrapped in markdown fences", async () => {
    getMockGenerateContent().mockResolvedValue({
      text: "```json\n" + JSON.stringify(VALID_RESPONSE) + "\n```",
    });

    const result = await detectFaceLandmarks(imageBuffer, mimeType);
    expect(result.face_shape).toBe("Oval");
  });

  it("FaceAnalysisError should have correct properties", () => {
    const err = new FaceAnalysisError("NO_FACE_DETECTED", "Test message");
    expect(err.code).toBe("NO_FACE_DETECTED");
    expect(err.message).toBe("Test message");
    expect(err.name).toBe("FaceAnalysisError");
    expect(err).toBeInstanceOf(Error);
  });
});
