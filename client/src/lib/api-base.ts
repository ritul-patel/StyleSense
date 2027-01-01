function normalizeBaseUrl(value?: string): string {
  const fallback = "https://api.stylesens.in";
  const raw = (value || fallback).trim().replace(/\/api(?:\/v\d+)?\/?$/i, "");
  try {
    return new URL(raw).toString().replace(/\/$/, "");
  } catch {
    return fallback;
  }
}

export const API_BASE_URL = normalizeBaseUrl(process.env.NEXT_PUBLIC_API_URL);
