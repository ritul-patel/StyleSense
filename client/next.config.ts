import path from "node:path";
import type { NextConfig } from "next";

import { API_BASE_URL } from "./src/lib/api-base";

// Preview URLs change with every deployment. Keep production's CORS allowlist intact.
const preview = process.env.VERCEL_ENV === "preview";
const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_PREVIEW_PROXY: preview ? "1" : "0" },
  async rewrites() {
    if (!preview) return [];
    // Keep the branch backend isolated from color analysis and the rest of the API.
    const faceOrigin = process.env.FACE_ANALYSIS_PREVIEW_API_URL?.trim();
    const routes = [];
    if (faceOrigin) {
      // Bearer tokens are forwarded, so accept only a configured Render HTTPS origin.
      if (!/^https:\/\/[a-z0-9-]+\.onrender\.com\/?$/.test(faceOrigin)) {
        throw new Error("FACE_ANALYSIS_PREVIEW_API_URL must be a Render HTTPS origin");
      }
      routes.push({
        source: "/api/v1/face-analysis/:path*",
        destination: new URL(faceOrigin).origin + "/api/v1/face-analysis/:path*",
      });
    }
    return [...routes, {
      source: "/api/v1/:path*",
      destination: API_BASE_URL + "/api/v1/:path*",
    }];
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  experimental: {
    optimizePackageImports: [
      "framer-motion",
      "@supabase/supabase-js",
      "lucide-react",
      "posthog-js",
      "react-scroll",
      "lenis",
    ],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75],
    minimumCacheTTL: 31536000, // 1 year - images are content-addressed
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "assets.myntassets.com" },
      { protocol: "https", hostname: "i.pinimg.com" },
      { protocol: "https", hostname: "d2wbq7o4qxi60y.cloudfront.net" },
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "image.hm.com" },
      { protocol: "https", hostname: "imagescdn.allensolly.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "http", hostname: "offduty.in" },
      { protocol: "https", hostname: "uizrytwhgvvwhrdwwyyh.supabase.co" },
    ],
  },
  // Compression handled by Vercel CDN - disable Node.js gzip for faster SSR
  compress: false,
  // TypeScript errors must be fixed - do not suppress in production builds
  typescript: {
    ignoreBuildErrors: false,
  },
  // Headers for static assets
  async headers() {
    return [
      {
        source: "/mediapipe/worker.js",
        headers: [{
          key: "Content-Security-Policy",
          value: "default-src 'none'; connect-src 'self'; script-src 'self' 'wasm-unsafe-eval'",
        }],
      },
      {
        source: "/logo.png",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        source: "/(.*)\\.(png|jpg|jpeg|webp|avif|ico|svg)",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

// Only wrap with Sentry in production builds - it significantly slows dev compilation
const isDev = process.env.NODE_ENV === "development";

export default async function config(): Promise<NextConfig> {
  if (isDev) return nextConfig;
  const { withSentryConfig } = await import("@sentry/nextjs");
  return withSentryConfig(nextConfig, {
    org: "stylesense-42",
    project: "javascript-nextjs",
    silent: true,

    // Source maps
    widenClientFileUpload: true,

    // Tunnel to bypass ad blockers
    tunnelRoute: "/monitoring",

    // Performance
    automaticVercelMonitors: true,
    disableLogger: true,
  });
}
