import { publicMetadata } from "./seo";
import HomePageClient from "./components/HomePageClient";

export const metadata = publicMetadata(
  "/",
  "Free AI Color Analysis – Find Your Best Colors",
  "Upload a selfie to discover your skin undertone, seasonal color palette and outfit ideas. Try StyleSense free during beta.",
);

export default function HomePage() {
  return <HomePageClient />;
}
