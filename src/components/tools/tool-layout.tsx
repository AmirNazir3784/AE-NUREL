"use client";
import Link from "@/components/site/page-link";
import { useState, type ComponentProps, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import { MenuToolTile } from "@/components/site/free-tools-menu";
import type { ProductIconName } from "@/lib/icons";
import { tools, type Tool } from "@/lib/tools";
import { JsonLd } from "@/components/site/json-ld";
import { faqJsonLd, toolJsonLd, type FaqItem } from "@/lib/structured-data";
// Breadcrumb removed (Dec 4, 2026, Naveed): the "All Tools / Category /
// Title" nav is gone from every tool page. `category` and `categoryHref`
// stay in the props type so existing callers keep working unchanged.
export function ToolLayout({ children, title, fullWidth = false }: { children: ReactNode; title: string; category: string; categoryHref: string; fullWidth?: boolean }) { const tool = tools.find((t) => t.title === title); return <main id="main-content" className={fullWidth ? "tool-page aen-tool-page aen-tool-page-wide" : "container tool-page aen-tool-page"}>{tool ? <JsonLd data={toolJsonLd(tool)} /> : null}{children}</main>; }
export function ToolHeader({ title, description, toolIcon }: { title: string; description: string; category?: string; categoryIcon?: ComponentProps<typeof Icon>["name"]; toolIcon?: ProductIconName }) {
  const tool = tools.find(item => item.title === title);
  const icon = toolIcon ?? tool?.icon;
  return <header className="tool-header aen-tool-heading">{icon ? <div className="tool-title-line">{tool ? <span className="aen-heading-tool-tile"><MenuToolTile href={tool.href} /></span> : <ToolIcon name={icon} />}<h1>{title}</h1></div> : <h1>{title}</h1>}<p>{description}</p></header>;
}
export type ToolShowcaseProps = {
  ticks?: readonly string[];
  chipA?: string | null;
  chipB?: string | null;
  chipC?: string | null;
  art?: "merge" | "transform" | "split" | "edit" | "web" | "list" | "plain" | "style" | "text" | "shift" | "sync" | "overlap" | "json" | "vtxt" | "sbvin" | "sbvout" | "video" | "audio";
  badgeFrom?: string;
  badgeTo?: string;
  visual?: ReactNode;
};

// Kicker pill (new tool-page order): "CATEGORY · SHORT NAME", derived from the
// tools registry when the caller does not pass one explicitly.
function heroKicker(title: string): string | null {
  const tool = tools.find((t) => t.title === title);
  if (!tool) return null;
  const short = title.replace(/ Converter$/, "").replace(/^Free /, "");
  return `${tool.category.toUpperCase()} · ${short.toUpperCase()}`;
}

export function ToolHero({ title, description, kicker }: { title: string; description: string; kicker?: string } & ToolShowcaseProps) {
  const colon = title.indexOf(": ");
  const main = colon > 0 ? title.slice(0, colon) : title;
  const subhead = colon > 0 ? title.slice(colon + 2) : null;
  const words = main.split(" ");
  const last = words.length > 1 ? words[words.length - 1] : null;
  const head = last ? words.slice(0, -1).join(" ") : main;
  const pill = kicker ?? heroKicker(title);
  return <header className="aen-tool-hero aen-tool-hero-compact">
    {pill ? <span className="aen-tool-kicker">{pill}</span> : null}
    <h1>{head}{last ? <> <span className="aen-hero-accent">{last}</span></> : null}</h1>
    {subhead ? <p className="aen-hero-subhead">{subhead}</p> : null}
    <p>{description}</p>
  </header>;
}

export function ToolShowcase({ ticks = [] }: ToolShowcaseProps) {
  if (!ticks.length) return null;
  return <section className="aen-tool-showcase" aria-label="Tool highlights">
    <ul className="aen-hero-ticks">{ticks.map((tick) => <li key={tick}><span className="aen-tick"><Icon name="check" size={11} /></span>{tick}</li>)}</ul>
  </section>;
}
export function ToolBenefits({ items }: { items: readonly { icon: ReactNode; title: string; text: string }[] }) {
  if (!items.length) return null;
  return <section className="aen-tool-benefits" aria-label="Benefits"><div className="aen-benefits-grid">{items.map((item) => <article className="aen-benefit" key={item.title}><span className="aen-benefit-icon">{item.icon}</span><h2>{item.title}</h2><p>{item.text}</p></article>)}</div></section>;
}
export function ToolWorkspace({ children, label }: { children: ReactNode; label: string }) { return <section className="tool-frame aen-workspace" aria-label={label}>{children}</section>; }
export function RelatedTools({ title, tools = [] }: { title: string; tools?: readonly Tool[] }) { const seen = new Set<string>(); const shown = tools.filter((tool) => { if (!tool || seen.has(tool.href)) return false; seen.add(tool.href); return true; }).slice(0, 9); if (!shown.length) return null; return <section className="related-section aen-related" aria-labelledby="related-title"><div className="aen-related-head"><h2 id="related-title">{title}</h2><Link href="/tools">View all tools<Icon name="arrow" size={15} /></Link></div><div className="v1-related-links">{shown.map((tool) => <Link key={tool.href} href={tool.href}><MenuToolTile href={tool.href} /><span className="aen-related-text"><span>{tool.title}</span><small>{tool.description}</small></span><Icon name="arrow" size={16} /></Link>)}</div></section>; }

export function ToolFaq({ href, items }: { href: string; items: readonly FaqItem[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  if (!items.length) return null;
  const faqId = href.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "tool";
  return <section className="v1-support tool-faq" aria-labelledby="tool-faq-title"><header className="tool-faq-head"><span className="tool-faq-eyebrow">FAQ</span><h2 id="tool-faq-title">Frequently asked questions</h2></header><div className="tool-faq-list">{items.map((item, index) => {
    const open = openFaq === index;
    return <div className={`tool-faq-item${open ? " tool-faq-item-open" : ""}`} key={item.q}>
      <button className="tool-faq-question" type="button" aria-expanded={open} aria-controls={`${faqId}-faq-panel-${index}`} onClick={() => setOpenFaq(open ? null : index)}><span>{item.q}</span><span className="tool-faq-toggle" aria-hidden="true" /></button>
      <div className={`tool-faq-answer-wrap${open ? " tool-faq-answer-wrap-open" : ""}`} id={`${faqId}-faq-panel-${index}`} aria-hidden={!open} {...(!open ? { inert: true } : {})}><div className="tool-faq-answer-inner"><div className="tool-faq-answer"><p>{item.a}</p></div></div></div>
    </div>;
  })}</div><JsonLd data={faqJsonLd(href, items)} /></section>;
}

