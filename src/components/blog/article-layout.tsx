import type { ReactNode } from "react";
import Link from "@/components/site/page-link";
import { relatedPosts, type BlogCategory, type BlogPost } from "@/content/blog/registry";
import { Inline } from "./editorial-draft";
import styles from "./blog.module.css";

// Listing images live in public/blog/. Most are named after the guide's
// slug; replaced images use descriptive SEO filenames and alt text.
const BLOG_IMAGE_OVERRIDES: Record<string, { src: string; alt: string }> = {
  "choose-free-caption-software": {
    src: "/blog/free-caption-software-comparison-workspace.svg",
    alt: "Free caption software comparison workspace with two caption editors",
  },
  "import-srt-capcut-desktop-web": {
    src: "/blog/import-srt-file-capcut-desktop-web-editor.svg",
    alt: "Import an SRT subtitle file into the CapCut desktop and web editor",
  },
  "podcast-captions-multiple-speakers": {
    src: "/blog/podcast-captions-multiple-speakers-microphones.svg",
    alt: "Podcast captions for multiple speakers shown with three microphones",
  },
  "premiere-caption-styles-vs-animation": {
    src: "/blog/premiere-pro-caption-styles-animation-timeline.svg",
    alt: "Premiere Pro caption styles and animation options above an editing timeline",
  },
  "premiere-pro-transcript-to-captions": {
    src: "/blog/premiere-pro-transcript-to-captions-workspace.svg",
    alt: "Premiere Pro transcript converting into timed captions in an editing workspace",
  },
  "subtitle-line-breaks-readable-captions": {
    src: "/blog/readable-subtitle-line-breaks-tv-screen.svg",
    alt: "Readable subtitle line breaks displayed clearly on a TV screen",
  },
  "translated-subtitles-too-long": {
    src: "/blog/shorten-translated-subtitles-editor-workspace.svg",
    alt: "Shortening long translated subtitles in a subtitle editor workspace",
  },
};

export function blogImageForSlug(slug: string): string {
  return BLOG_IMAGE_OVERRIDES[slug]?.src ?? `/blog/${slug}.svg`;
}

export function blogImageAltForSlug(slug: string): string {
  return BLOG_IMAGE_OVERRIDES[slug]?.alt ?? "";
}

const CATEGORY_TAG_CLASS: Record<BlogCategory, string> = {
  "Auto Captions": "tagCaptions",
  "Subtitle Tutorials": "tagSubtitles",
  "Audio Transcription": "tagAudio",
  "Video & Audio Conversion": "tagConversion",
  "Video to Text": "tagVideoText",
};

function formatCardDate(publishedAt: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(publishedAt));
}

export function ArticleLayout({ post, introduction, visual, children }: { post: BlogPost; introduction: string; visual?: ReactNode; children: ReactNode }) {
  const related = relatedPosts(post);
  const contents = <ol>{post.sections.map(section => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>;
  return <main id="main-content" className={styles.page}>
    <div className={styles.wrap}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}><Link href="/">Home</Link>{" "}<span aria-hidden="true">/</span>{" "}<Link href="/blog">Blog</Link>{" "}<span aria-hidden="true">/</span>{" "}<span aria-current="page">{post.title}</span></nav>
      {post.status === "draft" && <p className={styles.draftNotice}>Local draft · Not published</p>}
      <article aria-labelledby="article-title">
        <header className={`${styles.hero} ${!visual ? styles.textHero : ""}`}>
          <div className={styles.heroText}>
            <span className={styles.eyebrow}>{post.category}</span>
            <h1 id="article-title">{post.title}</h1>
            {introduction.split(/\n{2,}/).map((paragraph, index) => <p key={index} className={styles.lede}><Inline text={paragraph} /></p>)}
            {(post.author || post.publishedAt) && <div className={styles.meta}>
              {post.author && <span>{post.author.url ? <a href={post.author.url}>{post.author.name}</a> : post.author.name}</span>}{" "}
              {post.publishedAt && <time dateTime={post.publishedAt}>{new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(post.publishedAt))}</time>}{" "}
              {post.updatedAt && <span>Updated <time dateTime={post.updatedAt}>{new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(post.updatedAt))}</time></span>}
            </div>}
          </div>
          {visual}
        </header>
        <div className={styles.articleGrid}>
          <aside className={styles.desktopToc}><nav aria-label="On this page"><span className={styles.eyebrow}>In this guide</span>{contents}<Link className={styles.backLink} href="/blog">← All articles</Link></nav></aside>
          <div className={styles.prose}>
            <details className={styles.mobileToc}><summary>In this guide</summary><nav aria-label="On this page">{contents}</nav></details>
            {children}
            <div className={styles.articleEnd}><Link href="/blog">← All articles</Link><a href="#article-title">Back to top ↑</a></div>
          </div>
        </div>
      </article>
      {related.length > 0 && <section className={styles.related}><h2>Related reading</h2><div className={styles.cardGrid}>{related.map((item) => <PostCard key={item.id} post={item} headingLevel={3} />)}</div></section>}
    </div>
  </main>;
}

export function PostCard({ post, headingLevel = 2 }: { post: BlogPost; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 3 ? "h3" : "h2";
  return <article className={styles.card}>
    <div className={styles.cardPhoto}>
      <img src={blogImageForSlug(post.slug)} alt={blogImageAltForSlug(post.slug)} width={960} height={600} loading="lazy" decoding="async" />
    </div>
    <div className={styles.cardBody}>
      <span className={`${styles.tag} ${styles[CATEGORY_TAG_CLASS[post.category]]}`}>{post.category}{post.status === "draft" ? " · Local draft" : ""}</span>
      <Heading><Link href={`/blog/${post.slug}`}>{post.title}</Link></Heading>
      <p>{post.description}</p>
      <div className={styles.cardFoot}>
        {post.publishedAt && <time dateTime={post.publishedAt}>{formatCardDate(post.publishedAt)}{post.readMinutes ? ` · ${post.readMinutes} min read` : ""}</time>}
        <span className={styles.cardArrow} aria-hidden="true">→</span>
      </div>
    </div>
  </article>;
}
