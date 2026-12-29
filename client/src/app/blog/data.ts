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

async function blogRequest(path: string, filtered = false) {
  const origin = process.env.BLOG_API_ORIGIN || API_BASE_URL;
  const response = await fetch(origin + "/api/v1/blog/" + path,
    filtered ? { cache: "no-store" } : { next: { revalidate: 300 } });
  if (response.status === 404 && path.startsWith("posts/")) notFound();
  if (!response.ok) throw new Error("Blog service returned " + response.status);
  return response.json();
}

export const getArticle = cache(async (slug: string): Promise<Article> => {
  if (!slug || slug === "." || slug === "..") notFound();
  return blogRequest("posts/" + encodeURIComponent(slug));
});

export function getPosts(page: number, limit: number, filters: Record<string, string> = {}):
  Promise<{ posts: PostSummary[]; total: number }> {
  const query = new URLSearchParams({ ...filters, page: String(page), limit: String(limit) });
  return blogRequest("posts?" + query, Object.keys(filters).length > 0);
}

export function getCategories(): Promise<Category[]> {
  return blogRequest("categories");
}
