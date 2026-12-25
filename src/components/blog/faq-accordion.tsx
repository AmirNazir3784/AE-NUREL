"use client";

import { useId, useState, type ReactNode } from "react";
import shared from "./blog.module.css";

export function FaqAccordion({ items }: { items: readonly { question: string; answer: ReactNode }[] }) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const baseId = useId().replace(/[^a-z0-9]+/gi, "-");
  return (
    <div className={shared.faq}>
      {items.map((item, index) => {
        const open = openFaq === index;
        return (
          <div className={`${shared.faqItem} ${open ? shared.faqItemOpen : ""}`} key={item.question}>
            <h3>
              <button
                className={shared.faqQuestion}
                type="button"
                aria-expanded={open}
                aria-controls={`${baseId}-panel-${index}`}
                onClick={() => setOpenFaq(open ? null : index)}
              >
                {item.question}
              </button>
            </h3>
            <div
              className={`${shared.faqAnswerWrap} ${open ? shared.faqAnswerWrapOpen : ""}`}
              id={`${baseId}-panel-${index}`}
              aria-hidden={!open}
              {...(!open ? { inert: true } : {})}
            >
              <div className={shared.faqAnswerInner}>
                <div className={shared.faqAnswer}>{item.answer}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
