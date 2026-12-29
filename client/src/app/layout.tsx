import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Providers from "./providers";
import LazyFeedbackWidget from "./components/LazyFeedbackWidget";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next"

// Bundled with the app so builds and first renders never depend on Google Fonts.
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-inter",
  display: "swap",
});

const manrope = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
});

const spaceGrotesk = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  weight: "300 700",
  variable: "--font-space-grotesk",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://stylesense.co.in"),
  title: {
    default: "StyleSense | AI Personal Stylist & Color Analysis",
    template: "%s | StyleSense",
  },
  description: "AI personal stylist that analyzes your skin tone, recommends colors, outfits, and clothing that suit you.",
  keywords: ["AI personal stylist", "skin tone analysis", "outfit recommendations", "color analysis", "seasonal color analysis", "wardrobe assistant"],
  authors: [{ name: "Ritul Patel" }],
  creator: "StyleSense",
  // Only public pages explicitly opt into indexing and provide their own canonical.
  robots: { index: false, follow: false },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#002b92",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} ${spaceGrotesk.variable}`}>
      <head>
        {/* JSON-LD Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: "StyleSense",
                  url: "https://stylesense.co.in",
                  logo: "https://stylesense.co.in/logo.png",
                  founder: { "@type": "Person", name: "Ritul Patel" },
                  foundingLocation: { "@type": "Country", name: "India" },
                  description: "AI personal stylist that analyzes your skin tone, recommends colors, outfits, and clothing that suit you.",
                },
                {
                  "@type": "WebSite",
                  name: "StyleSense",
                  url: "https://stylesense.co.in",
                  description: "AI personal stylist that analyzes your skin tone, recommends colors, outfits, and clothing that suit you.",
                  publisher: { "@type": "Organization", name: "StyleSense" },
                },
              ],
            }),
          }}
        />
      </head>
      <body className="overflow-x-hidden">
        <Providers>{children}</Providers>
        <LazyFeedbackWidget />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
