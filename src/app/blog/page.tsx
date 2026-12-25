import { pageMetadata } from "@/lib/site-metadata";
import { publishedPosts, readablePosts } from "@/content/blog/registry";
import { BlogDirectory } from "@/components/blog/blog-directory";
import styles from "@/components/blog/blog.module.css";

export const metadata = {
  ...pageMetadata("AENural Blog", "Practical guides to audio to text, video transcription, auto captions, SRT files, subtitle translation and fixing subtitles out of sync.", "/blog"),
  robots: { index: publishedPosts().length > 0 && process.env.NODE_ENV !== "development", follow: true },
};

export default function BlogPage() {
  const posts = readablePosts();
  return <main id="main-content" className={styles.page}><div className={styles.wrap}>
    <header className={styles.directoryHero}>
      <span className={styles.eyebrow}>The AENural journal</span>
      <h1>AENural Blog</h1>
      <p>Practical guides to audio transcription, video transcription, auto captions, SRT file workflows and subtitle translation.</p><p>Read how to convert audio to text, clean up an AI transcript, fix subtitles out of sync, and choose a subtitle translator for translated subtitles. Other published guides cover podcast transcripts, SBV to SRT conversion, CapCut SRT export problems, YouTube translated subtitle tracks, and how to compress a captioned video while keeping the text readable, so you can check the workflow before you open the caption generator, SRT editor or video compressor.</p>
    </header>
    {posts.length > 0 ? <BlogDirectory posts={posts} /> : <p className={styles.empty}>New guides will appear here when they are published.</p>}
  </div></main>;
}
