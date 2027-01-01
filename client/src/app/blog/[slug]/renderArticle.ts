import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import type { Article } from "../data";

const classes: Record<string, string> = {
  a: "link", blockquote: "quote", pre: "code", code: "inline-code",
  div: "callout", p: "p", img: "img", li: "li", ul: "ul", ol: "ol", hr: "hr",
  h2: "h2", h3: "h3", h4: "h4", h5: "h5", h6: "h6",
};

export function renderArticle(post: Pick<Article, "body_md" | "body_html">) {
  // The editor stores Markdown, but imported guides can contain only HTML.
  const raw = post.body_md?.trim()
    ? marked.parse(post.body_md, { async: false })
    : post.body_html || "";
  const clean = sanitizeHtml(raw, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, "img"],
    allowedAttributes: {
      "*": ["class"],
      a: ["href", "title"],
      img: ["src", "alt", "title"],
    },
    allowedSchemes: ["https", "http", "mailto"],
    transformTags: {
      "*": (tag, attributes) => {
        const tagName = tag === "h1" ? "h2" : tag;
        const attribs: Record<string, string> = {};
        if (tagName === "a" && attributes.href) attribs.href = attributes.href;
        if (tagName === "img") {
          attribs.src = attributes.src || "";
          attribs.alt = attributes.alt || "";
        }
        if (Object.hasOwn(classes, tagName)) attribs.class = "blog-" + classes[tagName];
        return { tagName, attribs };
      },
    },
  });

  const toc: { id: string; title: string; level: number }[] = [];
  const renderedHtml = clean.replace(/<h([23])([^>]*)>([\s\S]*?)<\/h\1>/g,
    (_, level, attrs, content: string) => {
      const title = content.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
      const id = "section-" + (toc.length + 1);
      toc.push({ id, title, level: Number(level) });
      return '<h' + level + attrs + ' id="' + id + '">' + content + '</h' + level + '>';
    });
  return { renderedHtml, toc };
}
