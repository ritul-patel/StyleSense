import { unstable_cache } from "next/cache";
import { API_BASE_URL } from "@/lib/api-base";
import { notFound } from "next/navigation";
import { cache } from "react";

export type PostSummary = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featured_image: string;
  featured_image_alt: string;
  published_at: string;
  reading_time: number;
  author_name: string | null;
  author_slug: string | null;
  author_avatar: string | null;
  category_name: string | null;
  category_slug: string | null;
  category_color: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  color: string;
  post_count: number;
};

export type Article = PostSummary & {
  body_md: string;
  body_html: string;
  meta_title: string;
  meta_description: string;
  og_image: string;
  author_bio: string | null;
  tags: { name: string; slug: string }[];
  related: Pick<PostSummary, "id" | "title" | "slug" | "featured_image" | "reading_time">[];
  prev: Pick<PostSummary, "title" | "slug"> | null;
  next: Pick<PostSummary, "title" | "slug"> | null;
};

type Listing = { posts: PostSummary[]; total: number };
const origin = process.env.BLOG_API_ORIGIN || API_BASE_URL;
const batchSize = 50;
let retryAt = 0;

class BlogUnavailable extends Error {}

async function request(path: string) {
  // Never send another request from this instance during the API's cooldown.
  if (Date.now() < retryAt) throw new BlogUnavailable();
  const response = await fetch(origin + "/api/v1/blog/" + path, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  }).catch(() => { throw new BlogUnavailable(); });

  if (response.status === 404 && path.startsWith("posts/")) return null;
  if (response.status === 429) {
    const value = response.headers.get("retry-after");
    const seconds = value && Number.isFinite(Number(value)) ? Number(value)
      : value ? (Date.parse(value) - Date.now()) / 1000 : 60;
    retryAt = Date.now() + Math.max(1, seconds || 60) * 1000;
  }
  if (!response.ok) throw new BlogUnavailable("Blog API HTTP " + response.status);
  return response.json().catch(() => { throw new BlogUnavailable(); });
}

// Throw inside the cache so a failed refresh never replaces a good response.
// Catch outside it for the first visit on a cold instance.
const cachedRequest = unstable_cache(request, ["public-blog-v2", origin], { revalidate: 300 });

async function blogRequest<T>(path: string, filtered = false): Promise<T | undefined> {
  try {
    const result = await (filtered ? request(path) : cachedRequest(path));
    if (result === null) notFound();
    return result;
  } catch (error) {
    if (!(error instanceof BlogUnavailable)) throw error;
    return undefined;
  }
}

export const getArticle = cache(async (slug: string) => {
  if (!slug || slug === "." || slug === "..") notFound();
  return blogRequest<Article>("posts/" + encodeURIComponent(slug));
});

export function getBatch(page: number) {
  return blogRequest<Listing>("posts?page=" + page + "&limit=" + batchSize);
}

export async function getPosts(page: number, limit: number, filters: Record<string, string>) {
  if (Object.keys(filters).length) {
    const query = new URLSearchParams({ ...filters, page: String(page), limit: String(limit) });
    return blogRequest<Listing>("posts?" + query, true);
  }
  // Unfiltered blog pages and sitemap share the same API cache entries.
  const offset = (page - 1) * limit;
  const batch = Math.floor(offset / batchSize) + 1;
  const data = await getBatch(batch);
  if (!data) return;
  const start = offset % batchSize;
  const posts = data.posts.slice(start, start + limit);
  if (start + limit > batchSize && batch * batchSize < data.total) {
    const next = await getBatch(batch + 1);
    if (!next) return;
    posts.push(...next.posts.slice(0, limit - posts.length));
  }
  return { posts, total: data.total };
}

export function getCategories() {
  return blogRequest<Category[]>("categories");
}
