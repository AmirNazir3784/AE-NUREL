"use client";
// Designed content sections for tool pages (Dec 11, 2026): the shared
// system behind the 26-page content rollout, following the method Faisal
// taught on the SRT Editor / SRT Timing Adjuster / Video Compressor
// redesigns — standard hero and tool stay in the page, everything here
// sits below the tool; blue/white only; tinted bands full-bleed with the
// text contained near 1200px; intro text centred with no kicker (the hero
// kicker already says it); FAQ follows the homepage design (sticky heading
// column left, white accordion cards right, plus when closed, minus when
// open); cards are solid white with a light shadow on hover and equal
// heights so inner panels align on one regular line; scroll-reveal
// animation on every section. The words come from Faisal's supplied
// content files, word for word — this component only designs them.
import { useEffect, useRef, useState } from "react";
import { JsonLd } from "@/components/site/json-ld";
import { faqJsonLd } from "@/lib/structured-data";
import { tools } from "@/lib/tools";
import { Icon } from "@/components/ui/icon";
import styles from "./tool-content.module.css";

export type RichSegment =
  | string
  | { b: string }
  | { i: string }
  | { code: string }
  | { a: string; href: string };
export type Rich = readonly RichSegment[];

export type ContentBlock =
  | { kind: "p"; text: Rich }
  | { kind: "steps"; items: readonly Rich[] }
  | { kind: "checks"; items: readonly Rich[] }
  | { kind: "table"; head: readonly Rich[]; rows: readonly (readonly Rich[])[] }
  | { kind: "code"; text: string }
  | { kind: "cards"; items: readonly { title: string; blocks: readonly ContentBlock[] }[] };

export type ToolContentData = {
  intro: readonly Rich[];
  sections: readonly { id: string; heading: string; blocks: readonly ContentBlock[] }[];
  faqId: string;
  faqHeading: string;
  faq: readonly { q: string; a: readonly Rich[] }[];
};

function plain(rich: Rich): string {
  return rich
    .map((seg) => (typeof seg === "string" ? seg : "b" in seg ? seg.b : "i" in seg ? seg.i : "code" in seg ? seg.code : seg.a))
    .join("");
}

function RichText({ rich }: { rich: Rich }) {
  return (
    <>
      {rich.map((seg, index) => {
        if (typeof seg === "string") return <span key={index}>{seg}</span>;
        if ("b" in seg) return <strong key={index}>{seg.b}</strong>;
        if ("i" in seg) return <em key={index}>{seg.i}</em>;
        if ("code" in seg) return <code key={index}>{seg.code}</code>;
        const external = /^https?:\/\//.test(seg.href) && !seg.href.startsWith("https://aenural.com");
        return (
          <a key={index} href={seg.href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {seg.a}
          </a>
        );
      })}
    </>
  );
}

/* Balanced split cards (Faisal, Dec 23, 2026): a short prose card beside
   a tall table/long card leaves a huge empty column, so card groups are
   classified by content weight. Extreme imbalance stacks the cards
   full-width (order preserved); similar cards keep the side-by-side
   grid with equal heights. */
function blockWeight(block: ContentBlock): number {
  if (block.kind === "p") return Math.max(1, plain(block.text).length / 90);
  if (block.kind === "table") return 2 + block.rows.length * 1.6;
  if (block.kind === "code") return 1 + block.text.split("\n").length * 0.7;
  if (block.kind === "steps" || block.kind === "checks")
    return block.items.reduce((sum, item) => sum + Math.max(1.6, plain(item).length / 70), 0);
  return block.items.reduce((sum, card) => sum + cardWeight(card.blocks), 0);
}

function cardWeight(blocks: readonly ContentBlock[]): number {
  return 1 + blocks.reduce((sum, block) => sum + blockWeight(block), 0);
}

function cardsLayoutClass(items: readonly { title: string; blocks: readonly ContentBlock[] }[]): string {
  if (items.length < 2) return styles.cards;
  const weights = items.map((card) => cardWeight(card.blocks));
  const max = Math.max(...weights);
  const min = Math.min(...weights);
  const hasTallBlock = items.some((card) =>
    card.blocks.some((block) => block.kind === "table" || block.kind === "code"),
  );
  const extreme = max >= 6 && (max / min >= 2.4 || (hasTallBlock && min <= 3.5));
  return extreme ? `${styles.cards} ${styles.cardsStacked}` : styles.cards;
}

function Block({ block }: { block: ContentBlock }) {
  if (block.kind === "p") {
    return (
      <p className={styles.prose}>
        <RichText rich={block.text} />
      </p>
    );
  }
  if (block.kind === "steps") {
    return (
      <ol className={styles.steps}>
        {block.items.map((item, index) => (
          <li className={styles.step} key={index}>
            <p>
              <RichText rich={item} />
            </p>
          </li>
        ))}
      </ol>
    );
  }
  if (block.kind === "checks") {
    return (
      <ul className={styles.checks}>
        {block.items.map((item, index) => (
          <li className={styles.check} key={index}>
            <span className={styles.checkMark} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="m5 12.5 4.5 4.5L19 7.5" />
              </svg>
            </span>
            <p>
              <RichText rich={item} />
            </p>
          </li>
        ))}
      </ul>
    );
  }
  if (block.kind === "table") {
    return (
      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              {block.head.map((cell, index) => (
                <th key={index} scope="col">
                  <RichText rich={cell} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>
                    <RichText rich={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.kind === "code") {
    return (
      <pre className={styles.code}>
        <code>{block.text}</code>
      </pre>
    );
  }
  return (
    <div className={cardsLayoutClass(block.items)} data-count={block.items.length}>
      {block.items.map((card) => (
        <article className={styles.card} key={card.title}>
          <h3>{card.title}</h3>
          {card.blocks.map((inner, index) => (
            <Block block={inner} key={index} />
          ))}
        </article>
      ))}
    </div>
  );
}

export function ToolContent({ data, route }: { data: ToolContentData; route: string }) {
  const toolName = ({ "/compress-mp4": "MP4 Compress Tool" } as Record<string,string>)[route] ?? tools.find((tool) => tool.href === route)?.title;
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = root.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add(styles.revealed));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add(styles.revealed);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const faqItems = data.faq.map((item) => ({ q: item.q, a: item.a.map(plain).join(" ") }));

  return (
    <div className={styles.content} ref={rootRef}>
      {data.intro.length ? (
        <section className={`${styles.section} ${styles.introSection}`} aria-label="About this tool">
          <div className={styles.container}>
            <div className={`${styles.intro} ${styles.reveal}`} data-reveal><span className="aen-tool-kicker">HOW IT WORKS</span>{toolName ? <h2 className={styles.introHeading}>AENural&apos;s {toolName}</h2> : null}
              <div className={styles.introPanel}>
                <div className={styles.introProse}>
                  {data.intro.map((paragraph, index) => (
                    <p className={index === 0 ? styles.introLead : styles.introText} key={index}>
                      <RichText rich={paragraph} />
                    </p>
                  ))}
                </div>
              </div>
              <div className={styles.introSteps}>
                <div className={styles.introStep}><span className={styles.introStepIcon}><Icon name="upload" size={22} /></span><strong>1. Upload your file</strong></div>
                <div className={styles.introStep}><span className={styles.introStepIcon}><Icon name="wrench" size={22} /></span><strong>2. Choose settings</strong></div>
                <div className={styles.introStep}><span className={styles.introStepIcon}><Icon name="download" size={22} /></span><strong>3. Download</strong></div>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {data.sections.map((section, index) => (
        <section
          className={`${styles.section} ${index % 2 === 0 ? styles.sectionSoft : ""}`}
          id={section.id}
          aria-labelledby={`${section.id}-heading`}
          key={section.id}
        >
          <div className={styles.container}>
            <div className={`${styles.sectionHead} ${styles.reveal}`} data-reveal>
              <h2 id={`${section.id}-heading`}>{section.heading}</h2>
            </div>
            <div className={`${styles.sectionBody} ${styles.reveal}`} data-reveal>
              {section.blocks.every((block) => block.kind === "p") ? (
                <div className={styles.prosePanel}>
                  <div className={styles.proseColumns}>
                    {section.blocks.map((block, blockIndex) => (
                      <Block block={block} key={blockIndex} />
                    ))}
                  </div>
                </div>
              ) : (
                section.blocks.map((block, blockIndex) => (
                  <Block block={block} key={blockIndex} />
                ))
              )}
            </div>
          </div>
        </section>
      ))}

      {data.faq.length ? (
        <section
          className={`${styles.section} ${data.sections.length % 2 === 0 ? styles.sectionSoft : ""}`}
          id={data.faqId}
          aria-labelledby="tool-content-faq-heading"
        >
          <div className={styles.container}>
            <div className={`${styles.faq} ${styles.reveal}`} data-reveal>
              <header className={styles.faqHead}>
                <span className={styles.faqEyebrow}>FAQ</span>
                <h2 id="tool-content-faq-heading">{data.faqHeading}</h2>
              </header>
              <div className={styles.faqList}>
                {data.faq.map((item, index) => {
                  const open = openFaq === index;
                  return (
                    <div className={`${styles.faqItem} ${open ? styles.faqItemOpen : ""}`} key={item.q}>
                      <button
                        className={styles.faqQuestion}
                        type="button"
                        aria-expanded={open}
                        aria-controls={`tool-content-faq-panel-${index}`}
                        onClick={() => setOpenFaq(open ? null : index)}
                      >
                        <span>{item.q}</span>
                        <span className={styles.faqToggle} aria-hidden="true" />
                      </button>
                      <div
                        className={`${styles.faqAnswerWrap} ${open ? styles.faqAnswerWrapOpen : ""}`}
                        id={`tool-content-faq-panel-${index}`}
                        aria-hidden={!open}
                        {...(!open ? { inert: true } : {})}
                      >
                        <div className={styles.faqAnswerInner}>
                          <div className={styles.faqAnswer}>
                            {item.a.map((paragraph, paragraphIndex) => (
                              <p key={paragraphIndex}>
                                <RichText rich={paragraph} />
                              </p>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <JsonLd data={faqJsonLd(route, faqItems)} />
        </section>
      ) : null}
    </div>
  );
}
