"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PostCard } from "@/components/blog/article-layout";
import type { BlogCategory, BlogPost } from "@/content/blog/registry";
import styles from "@/components/blog/blog.module.css";

const PAGE_SIZE = 6;

const CATEGORIES: readonly BlogCategory[] = ["Auto Captions", "Subtitle Tutorials", "Audio Transcription", "Video & Audio Conversion", "Video to Text"];

export function BlogDirectory({ posts }: { posts: BlogPost[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<BlogCategory | "All">("All");
  // A new search or category starts again from the first page of results;
  // the search and category handlers reset the visible count (not an effect).
  const [visible, setVisible] = useState(PAGE_SIZE);
  const searchRef = useRef<HTMLInputElement>(null);

  // ⌘K / Ctrl+K focuses the search box, as shown in the search bar.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);


  const counts = useMemo(() => {
    const map = new Map<BlogCategory, number>();
    for (const post of posts) map.set(post.category, (map.get(post.category) ?? 0) + 1);
    return map;
  }, [posts]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter(post =>
      (category === "All" || post.category === category) &&
      (needle === "" || `${post.title} ${post.description} ${post.category}`.toLowerCase().includes(needle)));
  }, [posts, query, category]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;

  return <div>
    <div className={styles.searchRow}>
      <label className={styles.searchBox}>
        <svg className={styles.searchIcon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input
          ref={searchRef}
          type="search"
          value={query}
          onChange={event => { setQuery(event.target.value); setVisible(PAGE_SIZE); }}
          placeholder="Search articles, guides & tutorials..."
          aria-label="Search articles, guides and tutorials"
          autoComplete="off"
        />
        <kbd aria-hidden="true">⌘K</kbd>
      </label>
    </div>
    <div className={styles.chips} role="group" aria-label="Filter guides by category">
      <button type="button" className={category === "All" ? `${styles.chip} ${styles.chipActive}` : styles.chip} aria-pressed={category === "All"} onClick={() => { setCategory("All"); setVisible(PAGE_SIZE); }}>
        All Guides <span>({posts.length})</span>
      </button>
      {CATEGORIES.map(item => <button key={item} type="button" className={category === item ? `${styles.chip} ${styles.chipActive}` : styles.chip} aria-pressed={category === item} onClick={() => { setCategory(item); setVisible(PAGE_SIZE); }}>
        {item} <span>({counts.get(item) ?? 0})</span>
      </button>)}
    </div>
    {shown.length > 0 ? <>
      <div className={styles.cardGrid}>{shown.map((post) => <PostCard key={post.id} post={post} headingLevel={3} />)}</div>
      {hasMore && <div className={styles.loadMoreRow}>
        <button type="button" className={styles.loadMore} onClick={() => setVisible(value => value + PAGE_SIZE)}>
          Load more guides <span aria-hidden="true">→</span>
        </button>
      </div>}
    </> : <p className={styles.empty}>
      No guides match{query.trim() ? ` “${query.trim()}”` : ""}{category !== "All" ? ` in ${category}` : ""}.{" "}
      <button type="button" className={styles.emptyClear} onClick={() => { setQuery(""); setCategory("All"); setVisible(PAGE_SIZE); }}>Clear search and filters</button>
    </p>}
  </div>;
}
