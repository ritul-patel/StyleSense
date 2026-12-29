import type { MetadataRoute } from "next";
import { getPosts } from "./blog/data";
import { site } from "./seo";

// Resolve published posts at request time, including posts published after the build.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = new Set(["/", "/about", "/contact", "/privacy", "/terms", "/blog"]);
  // The API caps each page at 50. updated_at also changes on views, so omit lastmod.
  const limit = 50;
  for (let page = 1; ; page++) {
    const { posts, total } = await getPosts(page, limit);
    for (const post of posts) paths.add("/blog/" + encodeURIComponent(post.slug));
    if (page * limit >= total || !posts.length) break;
  }
  return Array.from(paths, path => ({ url: site + path }));
}
