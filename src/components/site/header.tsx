"use client";
import { PricingLink } from "@/components/site/pricing-link";

import { autoCaptionVisible } from "@/lib/caption-release";
import Link from "@/components/site/page-link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { ToolIcon } from "@/components/ui/icon-tile";
import { searchTools, searchBlogs } from "@/lib/tools";
import { menuNames } from "@/lib/discovery";
import { FreeToolsMenu, MenuToolTile, menuToolCategory } from "./free-tools-menu";
import { AuthPreviewModal } from "./auth-preview-modal";
import styles from "./header-search.module.css";
import { useMemberIdentity } from "./use-member-identity";
export function Header({ membershipPreview = process.env.NODE_ENV === "development", accountsEnabled=false }: { membershipPreview?: boolean;accountsEnabled?:boolean }) {
  const identity=useMemberIdentity(accountsEnabled);
  const pathname = usePathname();
  const searchArea = useRef<HTMLDivElement>(null), searchInput = useRef<HTMLInputElement>(null), searchTrigger = useRef<HTMLButtonElement>(null), resultsList = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const results = query.trim() ? searchTools(query) : []; const blogResults = query.trim() ? searchBlogs(query) : [];
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // The header always stays full while scrolling (Faisal, Dec 11, 2026):
  // no auto-hide state hiding the nav links and search.
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const [toolsOpen, setToolsOpen] = useState(true);
  const [panelQuery, setPanelQuery] = useState("");
  const panelResultsList = useRef<HTMLUListElement>(null);
  const panelResults = panelQuery.trim() ? searchTools(panelQuery) : [];
  const authOrigin = useRef<HTMLElement | null>(null);
  function openAuth(event: React.MouseEvent<HTMLButtonElement>) { authOrigin.current = event.currentTarget; closeMenus(); setAuthOpen(true); }
  function closeMenus() { setSearchOpen(false); setMobileOpen(false); document.querySelectorAll<HTMLDetailsElement>("details[data-site-menu]").forEach(element => { element.open = false; }); }
  useEffect(() => {
    function outside(event: PointerEvent) { document.querySelectorAll<HTMLDetailsElement>("details[data-site-menu]").forEach(element => { if (element.open && event.target instanceof Node && !element.contains(event.target)) element.open = false; }); }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, []);
  useEffect(() => { if (searchOpen) searchInput.current?.focus(); }, [searchOpen]);
  useEffect(() => {
    if (!searchOpen) return;
    function outsideSearch(event: PointerEvent) { if (event.target instanceof Node && searchArea.current && !searchArea.current.contains(event.target)) setSearchOpen(false); }
    document.addEventListener("pointerdown", outsideSearch);
    return () => document.removeEventListener("pointerdown", outsideSearch);
  }, [searchOpen]);
  useEffect(() => { if (!mobileOpen) return; function onKey(event: KeyboardEvent) { if (event.key === "Escape") setMobileOpen(false); } function onPointer(event: PointerEvent) { if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) setMobileOpen(false); } document.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onPointer); return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onPointer); }; }, [mobileOpen]);
  function panelSearchKeys(event: React.KeyboardEvent<HTMLInputElement>) { if (event.key === "Escape") { event.preventDefault(); setMobileOpen(false); return; } if (event.key === "Enter" && panelResults.length) { const link = panelResultsList.current?.querySelector("a"); if (link) { event.preventDefault(); link.click(); } } }
  function toggleSearch() { if (searchOpen) { setSearchOpen(false); return; } closeMenus(); setQuery(""); setActiveIndex(-1); setSearchOpen(true); }

  const popularTools = [
    { title: "Auto Caption Generator", href: "/auto-caption-generator" },
    { title: "Audio to Text", href: "/free-audio-to-text-converter-online" },
    { title: "AI Eye Contact", href: "/ai-eye-contact" },
    { title: "Green Screen Remover", href: "/free-green-screen-remover" },
  ];
  const shownTools = query.trim() ? results.map(tool => ({ title: menuNames[tool.href] ?? tool.title, href: tool.href })) : popularTools;
  const pillClass = (label: string) => label === "Extension" ? styles.pillTeal : label === "Video tool" ? styles.pillAmber : label === "Subtitle editing" ? styles.pillPurple : label === "Audio tool" ? styles.pillOrange : label === "Image tool" ? styles.pillPink : styles.pillBlue;
  function searchKeys(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") { event.preventDefault(); setSearchOpen(false); searchTrigger.current?.focus(); return; }
    if (!shownTools.length) return;
    if (event.key === "ArrowDown") { event.preventDefault(); setActiveIndex(index => (index + 1) % shownTools.length); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActiveIndex(index => index <= 0 ? shownTools.length - 1 : index - 1); }
    else if (event.key === "Enter") { const link = resultsList.current?.querySelectorAll("a")[activeIndex < 0 ? 0 : activeIndex]; if (link) { event.preventDefault(); link.click(); } }
  }

  return <>
    <div className="aen-topbar"><b>Source Window</b> — a new Premiere Pro &amp; After Effects tool from AENural. <Link href="/source-window">Explore →</Link></div>
    <header className="aen-nav"><div className="aen-wrap aen-nav-inner">
      <Link href="/" className="aen-brand" aria-label="AENural home" onClick={closeMenus}><svg className="aen-brand-mark" viewBox="0 0 48 28" aria-hidden="true" focusable="false"><defs><linearGradient id="aen-ae-grad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#22d3ee" /><stop offset=".55" stopColor="#3b82f6" /><stop offset="1" stopColor="#8b5cf6" /></linearGradient></defs><g fill="url(#aen-ae-grad)"><path d="M1 26 L14 3 L27 26 L20.5 26 L14 13.5 L7.5 26 Z" /><path d="M10.8 26 L14 20 L17.2 26 Z" /><path d="M29 3 H47 L45.2 7.8 H30.8 Z" /><path d="M32 11.8 H42 L40.6 16.6 H33.4 Z" /><path d="M32 20.8 H45 L46.8 26 H33.8 Z" /></g></svg><span className="aen-brand-name">AENural</span><span className="aen-brand-divider" aria-hidden="true" /><span className="aen-brand-tagline">tools for the people who edit</span></Link>
      <nav className="aen-nav-links" aria-label="Main navigation">
        <FreeToolsMenu pathname={pathname} onNavigate={closeMenus} />
        {membershipPreview && <PricingLink href="/pricing" onClick={closeMenus} aria-current={pathname === "/pricing" ? "page" : undefined}>Pricing</PricingLink>}
        <Link href="/blog" onClick={closeMenus} aria-current={pathname === "/blog" ? "page" : pathname.startsWith("/blog/") ? "true" : undefined}>Blog</Link>
      </nav>
      <div className="aen-nav-right"><div className={`${styles.searchArea} aen-nav-search`} ref={searchArea} onMouseEnter={() => { closeMenus(); setQuery(""); setActiveIndex(-1); setSearchOpen(true); }} onMouseLeave={() => setSearchOpen(false)}><button className="aen-search-pill" type="button" ref={searchTrigger} aria-label="Search tools" aria-expanded={searchOpen} aria-controls="tool-search-panel" onClick={toggleSearch}><Icon name="search" size={16} /><span>Search</span></button>{searchOpen && <div className={styles.panel} id="tool-search-panel" data-search-panel><div className={styles.inputRow}><Icon name="search" size={20} /><input ref={searchInput} id="tool-search" className={styles.input} type="search" placeholder="Search free tools or guides..." aria-label="Search tools" autoComplete="off" value={query} onChange={event => { setQuery(event.target.value); setActiveIndex(-1); }} onKeyDown={searchKeys} /></div>{shownTools.length ? <ul className={styles.results} ref={resultsList} role="listbox" aria-label="Matching tools" onMouseLeave={() => setActiveIndex(-1)}>{shownTools.map((tool, index) => { const label = menuToolCategory(tool.href); return <li key={tool.href} role="option" aria-selected={index === activeIndex}><Link href={tool.href} className={index === activeIndex ? styles.itemActive : styles.item} onClick={() => setSearchOpen(false)} onMouseEnter={() => setActiveIndex(index)}><MenuToolTile href={tool.href} /><span className={styles.itemText}><strong>{tool.title}</strong></span></Link></li>; })}</ul> : <p className={styles.empty}>No tools found. Try “subtitle” or “timing”.</p>}{blogResults.length ? <><p className={styles.empty}>Guides</p><ul className={styles.results}>{blogResults.map(post => <li key={post.href}><Link href={post.href} className={styles.item} onClick={() => setSearchOpen(false)}><span className={styles.itemText}><strong>{post.title}</strong></span></Link></li>)}</ul></> : null}</div>}</div>{accountsEnabled ? (identity.signedIn || identity.unavailable ? <Link className="aen-sign-in aen-sign-in-desktop" href="/account" onClick={closeMenus}>Account</Link> : <><Link className="aen-sign-in-text aen-sign-in-desktop" href="/sign-in" onClick={closeMenus}>Sign in</Link><Link className="aen-sign-in aen-sign-in-desktop" href="/sign-up" onClick={closeMenus}>Sign Up</Link></>) : process.env.NODE_ENV === "development" && <button className="aen-sign-in aen-sign-in-desktop" type="button" aria-haspopup="dialog" onClick={openAuth}>Sign in</button>}{accountsEnabled&&<Link className="aen-sign-in aen-sign-in-mobile" href={identity.signedIn?"/account":"/sign-in"}>{identity.signedIn?"Account":"Sign in"}</Link>}<div className="aen-mobile-menu" ref={mobileMenuRef}><button className="aen-mobile-toggle" type="button" aria-label="Navigation menu" aria-expanded={mobileOpen} onClick={() => { setSearchOpen(false); setMobileOpen(open => !open); }}><Icon name="menu" size={22} /></button>{mobileOpen && <nav className="aen-mobile-panel" aria-label="Mobile navigation"><div className="aen-mobile-panel-head"><button className="aen-mobile-close" type="button" aria-label="Close menu" onClick={() => setMobileOpen(false)}><Icon name="close" size={22} /></button></div><div className="aen-mobile-search"><Icon name="search" size={19} /><input type="search" placeholder="Search tools, guides, or help..." aria-label="Search tools" autoComplete="off" value={panelQuery} onChange={event => setPanelQuery(event.target.value)} onKeyDown={panelSearchKeys} />{panelQuery.trim() ? (panelResults.length ? <ul ref={panelResultsList}>{panelResults.map(tool => <li key={tool.href}><Link href={tool.href} onClick={() => setMobileOpen(false)}><ToolIcon name={tool.icon} compact /><span><strong>{menuNames[tool.href] ?? tool.title}</strong><small>{tool.group}</small></span><Icon name="arrow" /></Link></li>)}</ul> : <p>No tools found. Try “subtitle” or “timing”.</p>) : null}</div>{accountsEnabled ? <Link className="aen-sign-in aen-sign-in-mobile" href={identity.signedIn||identity.unavailable?"/account":"/sign-in"}><Icon name="user" size={19}/><span>{identity.signedIn||identity.unavailable?"Account":"Sign in"}</span></Link> : process.env.NODE_ENV === "development" && <button className="aen-sign-in aen-sign-in-mobile" type="button" aria-haspopup="dialog" onClick={openAuth}><Icon name="user" size={19} /><span>Sign in</span><Icon name="chevron-right" size={19} /></button>}<div className="aen-mobile-group"><button className="aen-mobile-group-head" type="button" aria-expanded={toolsOpen} onClick={() => setToolsOpen(open => !open)}><Icon name="grid" size={19} /><span>Tools</span><Icon name="chevron" size={19} className={toolsOpen ? "aen-chevron-open" : undefined} /></button>{toolsOpen && <div className="aen-mobile-group-body"><Link href="/source-window" onClick={closeMenus}><Icon name="monitor" size={19} /><span>AENural Source Window</span><Icon name="chevron-right" size={19} /></Link>{autoCaptionVisible() && <><Link href="/auto-caption-generator" onClick={closeMenus}><Icon name="video" size={19} /><span>Auto Caption Generator</span><Icon name="chevron-right" size={19} /></Link></>}<Link href="/free-audio-to-text-converter-online" onClick={closeMenus}><Icon name="volume" size={19} /><span>Audio to Text</span><Icon name="chevron-right" size={19} /></Link><Link href="/tools" onClick={closeMenus}><Icon name="grid" size={19} /><span>All Tools</span><Icon name="chevron-right" size={19} /></Link></div>}</div>{membershipPreview && <><PricingLink href="/pricing" onClick={closeMenus} className="aen-mobile-row"><Icon name="spark" size={19} /><span>Plans &amp; pricing</span><Icon name="chevron-right" size={19} /></PricingLink><Link href="/account" onClick={closeMenus} className="aen-mobile-row"><Icon name="user" size={19} /><span>Account workspace</span><Icon name="chevron-right" size={19} /></Link></>}<Link href="/blog" onClick={closeMenus} className="aen-mobile-row" aria-current={pathname === "/blog" ? "page" : pathname.startsWith("/blog/") ? "true" : undefined}><Icon name="file" size={19} /><span>Blog</span><Icon name="chevron-right" size={19} /></Link></nav>}</div></div>
    </div></header>
    <div className="aen-menu-backdrop" aria-hidden="true" />
    
    {process.env.NODE_ENV === "development" && authOpen && <AuthPreviewModal returnFocus={authOrigin.current} onDismiss={() => setAuthOpen(false)} />}
  </>;
}
