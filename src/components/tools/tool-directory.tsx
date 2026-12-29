import { ToolCard } from "@/components/home/tool-card";
import type { Tool } from "@/lib/tools";
import { majorToolHrefs } from "@/lib/tool-directory-catalog";
export function ToolDirectory({ catalog }: { catalog: readonly Tool[] }) {
  const major = catalog.filter(tool => majorToolHrefs.includes(tool.href as typeof majorToolHrefs[number]));
  const small = catalog.filter(tool => !majorToolHrefs.includes(tool.href as typeof majorToolHrefs[number]));
  const sections = [
    { id: "major-tools", title: "Major tools", members: major },
    { id: "small-tools", title: "Small tools", members: small },
  ];
  return <div className="v1-directory" id="free-tools">{sections.map(section => section.members.length ? <section key={section.id} id={section.id} className="v1-directory-group"><h2>{section.title} <span>{section.members.length}</span></h2><div className="v1-tool-grid">{section.members.map(tool => <ToolCard key={tool.href} tool={tool} />)}</div></section> : null)}</div>;
}
