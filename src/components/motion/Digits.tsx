"use client";
import { useInView } from "motion/react";
import { useRef } from "react";

/** A number that rolls into place like an odometer when it scrolls into view. */
export function Digits({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  return (
    <span ref={ref} className="inline-flex leading-none">
      <span className="sr-only">{value}</span>
      {[...value].map((c, i) =>
        /\d/.test(c) ? (
          <span key={i} aria-hidden className="relative inline-block overflow-clip py-[0.08em]">
            <span className="invisible">{c}</span>
            <span
              className="absolute inset-x-0 top-[0.08em] flex flex-col items-center transition-transform duration-[1800ms] ease-out-expo"
              style={{ transform: `translateY(${seen ? Number(c) * -10 : 0}%)`, transitionDelay: `${i * 110}ms` }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n}>{n}</span>
              ))}
            </span>
          </span>
        ) : (
          <span key={i} aria-hidden className="py-[0.08em]">
            {c}
          </span>
        ),
      )}
    </span>
  );
}
