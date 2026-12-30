import { z } from "zod";

// --- Constants ---

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

// UUID v4 regex pattern
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// --- Upload file validation schema ---

export const uploadFileSchema = z.object({
  mimetype: z.enum(ALLOWED_MIME_TYPES, {
    message: "Accepted formats: JPEG, PNG, WebP",
  }),
  size: z
    .number()
    .max(MAX_FILE_SIZE, { message: "File must not exceed 5 MB" }),
});

// --- ID param validation schema ---

export const idParamSchema = z.object({
  id: z.string().regex(UUID_REGEX, { message: "Invalid analysis ID format" }),
});

// --- Response shapes (for documentation/testing) ---

export const successResponseSchema = z.object({
  success: z.literal(true),
  analysisId: z.string(),
  data: z.object({}).passthrough(),
});

export const errorResponseSchema = z.object({
  success: z.literal(false),
  error: z.string(),
  message: z.string(),
});

// --- Helper functions ---

/**
 * Validates an uploaded file's MIME type and size.
 * Returns a result object indicating validity and optional error message.
 */
export function validateUploadFile(
  file: Express.Multer.File
): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype as any)) {
    return { valid: false, error: "Accepted formats: JPEG, PNG, WebP" };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "File must not exceed 5 MB" };
  }

  return { valid: true };
}

/**
 * Validates whether a string is a valid UUID format.
 */
export function isValidUUID(id: string): boolean {
  return UUID_REGEX.test(id);
}
