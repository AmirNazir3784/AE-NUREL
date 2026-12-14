import { notFound } from "next/navigation";

// Removed (Faisal, Dec 14, 2026): no category pages — only All Tools at /tools
// plus the separate extension page. No redirect; this address returns 404.
export default function RemovedPage() {
  notFound();
}
