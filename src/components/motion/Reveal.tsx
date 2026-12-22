"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

type Props = { as?: "h2" | "h3" | "p" | "div"; children: React.ReactNode; className?: string; delay?: number };

/** Masked line-by-line reveal as the element scrolls into view. */
export function RevealLines({ as: Tag = "p", children, className, delay = 0 }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const split = SplitText.create(ref.current, {
        type: "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        aria: "none", // whole lines still read in order; an aria-label on a <p> would not be announced
        onSplit: (self) =>
          gsap.from(self.lines, {
            yPercent: 118,
            duration: 1,
            ease: "expo.out",
            stagger: 0.085,
            delay,
            scrollTrigger: { trigger: ref.current, start: "top 88%", once: true },
          }),
      });
      return () => split.revert();
    });
  });
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}

/** Direct children rise and fade in, staggered. */
export function RevealGroup({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "dl" }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(ref.current!.children, {
        y: 36,
        autoAlpha: 0,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: ref.current, start: "top 86%", once: true },
      });
    });
  });
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
