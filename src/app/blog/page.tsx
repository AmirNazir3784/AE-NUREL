import { pageMetadata } from "@/lib/site-metadata";
import { publishedPosts, readablePosts } from "@/content/blog/registry";
import { BlogDirectory } from "@/components/blog/blog-directory";
import styles from "@/components/blog/blog.module.css";

export const metadata = {
  ...pageMetadata("AENural Blog", "Practical guides to audio transcription, captions, and subtitle workflows.", "/blog"),
  robots: { index: publishedPosts().length > 0 && process.env.NODE_ENV !== "development", follow: true },
};

export default function BlogPage() {
  const posts = readablePosts();
  return <main id="main-content" className={styles.page}><div className={styles.wrap}>
    <header className={styles.directoryHero}>
      <span className={styles.eyebrow}>The AENural journal</span>
      <h1>AENural Blog</h1>
      <p>Practical guides to audio transcription, video transcription, auto captions, SRT file workflows and subtitle translation.</p>
    </header>
    {posts.length > 0 ? <BlogDirectory posts={posts} /> : <p className={styles.empty}>New guides will appear here when they are published.</p>}
  </div></main>;
}
