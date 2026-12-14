import { notFound } from "next/navigation";

// Moved to /podcast-to-captions (Faisal, Dec 14, 2026). No redirect — this old
// address returns 404 on purpose, same as the other slug moves.
export default function MovedToolPage() {
  notFound();
}
