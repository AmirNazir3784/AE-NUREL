import { notFound } from "next/navigation";

// Moved to /srt-to-json-converter (Faisal, Dec 11, 2026). No redirect — this old
// address returns 404 on purpose, same as the SRT Editor move.
export default function MovedToolPage() {
  notFound();
}
