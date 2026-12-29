import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getBatch } from "./blog/data";
import { site } from "./seo";

// Resolve published posts at request time, including posts published after the build.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const paths = new Set(["/", "/about", "/contact", "/privacy", "/terms", "/blog"]);
  // The API caps each page at 50. updated_at also changes on views, so omit lastmod.
  let loaded = 0;
  for (let page = 1; ; page++) {
    const batch = await getBatch(page);
    if (!batch) break;
    const { posts, total } = batch;
    loaded += posts.length;
    for (const post of posts) paths.add("/blog/" + encodeURIComponent(post.slug));
    if (loaded >= total || !posts.length) break;
  }
  return Array.from(paths, path => ({ url: site + path }));
}
