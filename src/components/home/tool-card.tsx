import Link from "@/components/site/page-link";
import { MenuToolTile } from "@/components/site/free-tools-menu";
import type { Tool } from "@/lib/tools";
export function ToolCard({ tool }: { tool: Tool }) {
  return <Link href={tool.href} className="aen-tool-card"><MenuToolTile href={tool.href} /><h3>{tool.title}</h3><p>{tool.description}</p><span className="aen-free-tag">FREE</span><span className="aen-card-open" aria-hidden="true">Open tool <span>↗</span></span></Link>;
}
