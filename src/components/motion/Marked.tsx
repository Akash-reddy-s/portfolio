"use client";
import { useInView } from "motion/react";
import { useRef } from "react";

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Text whose key terms get highlighted, one after another, once it is on screen. */
export function Marked({ text, terms, delay = 0 }: { text: string; terms: string[]; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -22% 0px" });
  // Longest first, so "REST APIs" wins over a shorter term inside it.
  const parts = terms.length ? text.split(new RegExp(`(${[...terms].sort((a, b) => b.length - a.length).map(escape).join("|")})`)) : [text];
  return (
    <span ref={ref}>
      {parts.map((part, i) =>
        i % 2 ? (
          <span key={i} data-on={seen} className="hl inline-block" style={{ "--wait": `${delay + i * 90}ms`, "--pad": "-0.03em" } as React.CSSProperties}>
            {part}
          </span>
        ) : (
          part
        ),
      )}
    </span>
  );
}
