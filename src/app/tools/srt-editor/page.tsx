import { notFound } from "next/navigation";

// The SRT Editor moved to /srt-editor-online (Faisal, Dec 10, 2026).
// NO redirects ever: the old URL returns a 404. This file replaces the
// old page so the old route cannot serve duplicate content at two URLs.
// The old srt-content.tsx and page.module.css next to this file are dead
// code — delete the whole src/app/tools/srt-editor/ folder locally once
// this is confirmed (push-files cannot delete files).
export default function ToolPage() {
  notFound();
}
