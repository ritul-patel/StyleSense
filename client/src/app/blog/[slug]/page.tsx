import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import Navbar from "@/app/components/Navbar";
import { AppIcon } from "@/components/ui/AppIcon";
import { publicMetadata, site } from "../../seo";
import { getArticle, type Article } from "../data";
import { renderArticle } from "./renderArticle";
import Unavailable from "../Unavailable";
import ShareButton from "./ShareButton";

type Props = { params: Promise<{ slug: string }> };

function details(post: Article) {
  return {
    path: "/blog/" + encodeURIComponent(post.slug),
    description: post.meta_description?.trim() || post.excerpt?.trim() || post.title,
    image: post.og_image?.trim() || post.featured_image || "/og-image.png",
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getArticle((await params).slug);
  if (!post) return { title: "Guide temporarily unavailable" };
  const { path, description, image } = details(post);
  const metadata = publicMetadata(path, post.meta_title?.trim() || post.title, description, image);
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: "article",
      publishedTime: post.published_at || undefined,
      authors: [post.author_name || "StyleSense"],
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getArticle((await params).slug);
  if (!post) return <Unavailable />;
  const { path, description, image } = details(post);
  const { renderedHtml, toc } = renderArticle(post);
  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { month: "long", day: "numeric", year: "numeric" });
  const publisher = { "@type": "Organization", name: "StyleSense", url: site };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        mainEntityOfPage: site + path,
        description,
        datePublished: post.published_at || undefined,
        image: new URL(image, site).href,
        author: post.author_name ? { "@type": "Person", name: post.author_name } : publisher,
        publisher,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: site },
          { "@type": "ListItem", position: 2, name: "Style Guides", item: site + "/blog" },
          { "@type": "ListItem", position: 3, name: post.title, item: site + path },
        ],
      },
    ],
  };

  return (
    <div className="bg-[#fcf9f8] text-[#1b1c1b] min-h-screen" style={{ fontFamily: "Inter, sans-serif" }}>
      <Navbar activePath="none" />
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />

      <article className="pt-24 md:pt-32 pb-20">
        {/* Hero */}
        <header className="max-w-3xl mx-auto px-4 sm:px-6 mb-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
            <Link href="/">Home</Link><span>/</span>
            <Link href="/blog" className="hover:text-[#002b92]">Blog</Link>
            <span>/</span>
            {post.category_name && (
              <>
                <Link href={`/blog?category=${post.category_slug}`} className="hover:text-[#002b92]">{post.category_name}</Link>
                <span>/</span>
              </>
            )}
            <span className="text-gray-600 truncate max-w-[200px]">{post.title}</span>
          </nav>

          {post.category_name && (
            <span className="inline-block px-3 py-0.5 rounded-full text-[10px] font-bold uppercase text-white mb-4" style={{ background: post.category_color || "#002b92" }}>
              {post.category_name}
            </span>
          )}

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight mb-4" style={{ fontFamily: "Manrope, sans-serif" }}>
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg text-[#5a6060] leading-relaxed mb-6">{post.excerpt}</p>
          )}

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6">
            {post.author_name && (
              <div className="flex items-center gap-2">
                {post.author_avatar && <Image width={32} height={32} unoptimized src={post.author_avatar} alt={post.author_name} className="w-8 h-8 rounded-full object-cover" />}
                <span className="font-medium text-[#1b1c1b]">{post.author_name}</span>
              </div>
            )}
            {post.published_at && <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>}
            <span>{post.reading_time} min read</span>
            <ShareButton title={post.title} />
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-10">
            <div className="relative w-full aspect-[2/1] rounded-2xl overflow-hidden">
              <Image
                src={post.featured_image}
                alt={post.featured_image_alt || post.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 900px"
                priority
              />
            </div>
          </div>
        )}

        {/* Content + TOC */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-12">
          {/* Main Content */}
          <div
            className="prose-blog max-w-3xl"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />

          {/* Sticky TOC */}
          {toc.length > 2 && (
            <aside className="hidden lg:block">
              <div className="sticky top-28">
                <h4 className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-3">Table of Contents</h4>
                <nav className="space-y-1.5 border-l-2 border-gray-100 pl-3">
                  {toc.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      className={`block text-xs text-gray-500 hover:text-[#002b92] transition-colors ${item.level === 3 ? "pl-3" : ""}`}
                    >
                      {item.title}
                    </a>
                  ))}
                </nav>
              </div>
            </aside>
          )}
        </div>

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link key={tag.slug} href={`/blog?tag=${tag.slug}`} className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 hover:bg-[#002b92] hover:text-white transition-colors">
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Author Card */}
        {post.author_name && post.author_bio && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-12">
            <div className="bg-white rounded-2xl p-6 border border-gray-100 flex gap-4">
              {post.author_avatar && <Image width={32} height={32} unoptimized src={post.author_avatar} alt={post.author_name} className="w-14 h-14 rounded-full object-cover flex-shrink-0" />}
              <div>
                <h4 className="font-bold text-[#1b1c1b]" style={{ fontFamily: "Manrope, sans-serif" }}>{post.author_name}</h4>
                <p className="text-sm text-gray-500 mt-1">{post.author_bio}</p>
              </div>
            </div>
          </div>
        )}

        {/* Prev/Next Navigation */}
        {(post.prev || post.next) && (
          <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-12 grid grid-cols-2 gap-4">
            {post.prev ? (
              <Link prefetch={false} href={`/blog/${post.prev.slug}`} className="p-4 rounded-xl border border-gray-100 hover:border-[#002b92]/30 transition-colors">
                <span className="text-[10px] text-gray-400 uppercase">Previous</span>
                <p className="text-sm font-semibold mt-1 line-clamp-2">{post.prev.title}</p>
              </Link>
            ) : <div />}
            {post.next ? (
              <Link prefetch={false} href={`/blog/${post.next.slug}`} className="p-4 rounded-xl border border-gray-100 hover:border-[#002b92]/30 transition-colors text-right">
                <span className="text-[10px] text-gray-400 uppercase">Next</span>
                <p className="text-sm font-semibold mt-1 line-clamp-2">{post.next.title}</p>
              </Link>
            ) : <div />}
          </div>
        )}

        {/* Related Posts */}
        {post.related && post.related.length > 0 && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 mt-16">
            <h3 className="text-xl font-bold mb-6" style={{ fontFamily: "Manrope, sans-serif" }}>Related Articles</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {post.related.map((r) => (
                <Link key={r.id} prefetch={false} href={`/blog/${r.slug}`} className="group bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all">
                  {r.featured_image && (
                    <div className="relative h-32 bg-gray-100">
                      <Image src={r.featured_image} alt={r.title} fill className="object-cover group-hover:scale-105 transition-transform" sizes="300px" />
                    </div>
                  )}
                  <div className="p-4">
                    <h4 className="text-sm font-bold line-clamp-2 group-hover:text-[#002b92] transition-colors">{r.title}</h4>
                    <p className="text-[10px] text-gray-400 mt-2">{r.reading_time} min read</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-16 text-center">
          <div className="rounded-2xl p-10 text-white" style={{ background: "linear-gradient(135deg, #002b92, #003ec7)" }}>
            <h3 className="text-2xl font-bold mb-3" style={{ fontFamily: "Manrope, sans-serif" }}>Ready to find your colors?</h3>
            <p className="text-white/80 mb-6">Upload a photo and get personalized recommendations in seconds.</p>
            <Link href="/analysis" className="inline-flex items-center gap-2 bg-white text-[#002b92] px-8 py-3 rounded-full font-bold hover:scale-[1.02] transition-transform">
              Start Free Analysis
              <AppIcon name="arrow_forward" size={18} />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
}
