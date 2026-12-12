import Link from "@/components/site/page-link";
import { Icon } from "@/components/ui/icon";
import type { ContentBlock, Rich, ToolContentData } from "@/components/tools/tool-content";
import styles from "./home-sections.module.css";

// Homepage sections below the final hero (Faisal, Dec 12, 2026).
// Design follows his supplied aenural-homepage-v4.html ideas: numbered
// eyebrows, feature sections, CTA bands, best-tools cards, tools
// directory category cards, FAQ accordion, support and closing CTA.
// Words come verbatim from home-content-data.ts; hero is untouched.

const eyebrows: Record<string, string> = {
  "video-to-text": "01 / Browser captions",
  "video-tools": "02 / Video prep",
  "editing-tasks": "03 / Find the right tool",
  "source-window": "04 / Premiere Pro extension",
  "mid-cta": "Choose your workflow",
  "best-tools": "05 / Quick start",
  "tools-directory": "06 / 29 free tools",
  toolkit: "The AENural toolkit",
  support: "Help desk",
  "final-cta": "AENural",
};

function RichText({ rich }: { rich: Rich }) {
  return (
    <>
      {rich.map((seg, index) => {
        if (typeof seg === "string") return <span key={index}>{seg}</span>;
        if ("b" in seg) return <strong key={index}>{seg.b}</strong>;
        if ("i" in seg) return <em key={index}>{seg.i}</em>;
        if ("code" in seg) return <code key={index}>{seg.code}</code>;
        const external = /^https?:\/\//.test(seg.href) && !seg.href.startsWith("https://aenural.com");
        const href = seg.href.replace("https://aenural.com", "") || "/";
        return (
          <a key={index} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {seg.a}
          </a>
        );
      })}
    </>
  );
}

function Blocks({ blocks }: { blocks: readonly ContentBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === "p")
          return (
            <p className={styles.prose} key={index}>
              <RichText rich={block.text} />
            </p>
          );
        if (block.kind === "steps")
          return (
            <ol className={styles.steps} key={index}>
              {block.items.map((item, i) => (
                <li className={styles.step} key={i}>
                  <span className={styles.stepIcon}>
                    <Icon name={i === 0 ? "download" : i === 1 ? "grid" : "spark"} size={22} />
                  </span>
                  <p>
                    <RichText rich={item} />
                  </p>
                </li>
              ))}
            </ol>
          );
        if (block.kind === "checks")
          return (
            <ul className={styles.directoryGrid} key={index}>
              {block.items.map((item, i) => (
                <li className={styles.directoryCard} key={i}>
                  <p>
                    <RichText rich={item} />
                  </p>
                </li>
              ))}
            </ul>
          );
        if (block.kind === "table")
          return (
            <div className={styles.bestGrid} key={index}>
              {block.rows.map((row, i) => (
                <article className={styles.bestCard} key={i}>
                  <span className={styles.bestNum}>{String(i + 1).padStart(2, "0")}</span>
                  <p className={styles.bestTask}>
                    <RichText rich={row[0]} />
                  </p>
                  <h3>
                    <RichText rich={row[1]} />
                  </h3>
                  <p className={styles.bestResult}>
                    <RichText rich={row[2]} />
                  </p>
                </article>
              ))}
            </div>
          );
        return null;
      })}
    </>
  );
}

export function HomeSections({ data }: { data: ToolContentData }) {
  const byId = new Map(data.sections.map((s) => [s.id, s]));
  const order = [
    "video-to-text",
    "video-tools",
    "editing-tasks",
    "source-window",
    "mid-cta",
    "best-tools",
    "tools-directory",
    "toolkit",
  ];
  return (
    <div className={styles.root}>
      <section className={styles.introBand} aria-label="About AENural">
        <div className={styles.wrap}>
          {data.intro.map((paragraph, i) => (
            <p className={i === 0 ? styles.introLead : styles.introText} key={i}>
              <RichText rich={paragraph} />
            </p>
          ))}
        </div>
      </section>

      {order.map((id, index) => {
        const section = byId.get(id);
        if (!section) return null;
        const band = id === "source-window" || id === "tools-directory" || index % 2 === 1;
        const cta = id === "mid-cta";
        return (
          <section
            key={id}
            id={id}
            className={`${styles.section} ${band ? styles.band : ""} ${cta ? styles.ctaBand : ""}`}
            aria-labelledby={`${id}-title`}
          >
            <div className={styles.wrap}>
              <span className={styles.eyebrow}>{eyebrows[id]}</span>
              <h2 id={`${id}-title`} className={styles.heading}>
                {section.heading}
              </h2>
              <Blocks blocks={section.blocks} />
              {cta ? (
                <div className={styles.actions}>
                  <Link className={styles.primaryBtn} href="/auto-caption-generator">
                    Browser captions
                  </Link>
                  <Link className={styles.ghostBtn} href="/source-window">
                    Source Window
                  </Link>
                </div>
              ) : null}
            </div>
          </section>
        );
      })}

      <section id={data.faqId} className={styles.section} aria-labelledby="faq-title">
        <div className={`${styles.wrap} ${styles.faqGrid}`}>
          <div className={styles.faqHead}>
            <span className={styles.eyebrow}>07 / Help desk</span>
            <h2 id="faq-title" className={styles.heading}>
              {data.faqHeading}
            </h2>
          </div>
          <div className={styles.faqList}>
            {data.faq.map((item, i) => (
              <details className={styles.faqItem} key={i}>
                <summary>
                  <span>{item.q}</span>
                  <span className={styles.faqToggle} aria-hidden="true" />
                </summary>
                {item.a.map((paragraph, j) => (
                  <p key={j}>
                    <RichText rich={paragraph} />
                  </p>
                ))}
              </details>
            ))}
          </div>
        </div>
      </section>

      {["support", "final-cta"].map((id) => {
        const section = byId.get(id);
        if (!section) return null;
        const closing = id === "final-cta";
        return (
          <section
            key={id}
            id={id}
            className={`${styles.section} ${closing ? styles.closing : styles.band}`}
            aria-labelledby={`${id}-title`}
          >
            <div className={`${styles.wrap} ${styles.centered}`}>
              <span className={styles.eyebrow}>{eyebrows[id]}</span>
              <h2 id={`${id}-title`} className={styles.heading}>
                {section.heading}
              </h2>
              <Blocks blocks={section.blocks} />
              <div className={styles.actions}>
                {closing ? (
                  <>
                    <Link className={styles.primaryBtn} href="/auto-caption-generator">
                      Create captions
                    </Link>
                    <Link className={styles.ghostBtn} href="/tools">
                      Explore all tools
                    </Link>
                  </>
                ) : (
                  <Link className={styles.primaryBtn} href="/help">
                    Visit the Help Center
                  </Link>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
