"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "@/lib/gsap";

type Props = { as?: "h2" | "h3" | "p"; children: React.ReactNode; className?: string };

/** Headings roll up letter by letter from behind each line; paragraphs rise line by line. */
export function RevealLines({ as: Tag = "p", children, className }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const letters = Tag !== "p";
      const split = SplitText.create(ref.current, {
        type: letters ? "lines,words,chars" : "lines",
        mask: "lines",
        linesClass: "line",
        autoSplit: true,
        aria: letters ? "auto" : "none", // aria-label is announced on headings but not on a <p>
        onSplit: (self) =>
          gsap.from(letters ? self.chars : self.lines, {
            yPercent: 130,
            rotation: letters ? 14 : 0,
            transformOrigin: "0% 100%",
            duration: 1.1,
            ease: "expo.out",
            stagger: letters ? 0.022 : 0.085,
            scrollTrigger: { trigger: ref.current, start: "top 86%", once: true },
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

/** Words fill with ink as the reader scrolls through them. */
export function ScrubText({ children, className }: { children: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const split = SplitText.create(ref.current, { type: "words", aria: "none" });
      gsap.fromTo(split.words, { opacity: 0.16 }, {
        opacity: 1,
        ease: "none",
        stagger: 0.1,
        scrollTrigger: { trigger: ref.current, start: "top 82%", end: "bottom 55%", scrub: true },
      });
      return () => split.revert();
    });
  });
  return (
    <p ref={ref} className={className}>
      {children}
    </p>
  );
}

/** Direct children rise and fade in, staggered. */
export function RevealGroup({ children, className, as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "dl" }) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(ref.current!.children, {
        y: 56,
        rotation: 1.5,
        autoAlpha: 0,
        duration: 1,
        ease: "expo.out",
        stagger: 0.09,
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
