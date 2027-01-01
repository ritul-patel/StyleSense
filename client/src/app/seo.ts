import type { Metadata } from "next";

export const site = "https://stylesense.co.in";

export function publicMetadata(path: string, title: string, description: string, image = "/og-image.png"): Metadata {
  const url = new URL(path, site).href;
  const branded = title.replace(/\s*[|–-]\s*StyleSense\s*$/i, "").trim() + " | StyleSense";
  return {
    title: { absolute: branded },
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: { title: branded, description, url, siteName: "StyleSense", locale: "en_IN", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title: branded, description, images: [image] },
  };
}
