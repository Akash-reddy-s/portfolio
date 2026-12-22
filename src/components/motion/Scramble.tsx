"use client";
import { useRef } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

/** Link whose characters scramble on hover. Set it in mono so its width never moves. */
export function ScrambleLink({ label, ...props }: { label: string } & React.ComponentProps<"a">) {
  const text = useRef<HTMLSpanElement>(null);
  const run = () => {
    if (!matchMedia(MOTION_OK).matches) return;
    gsap.to(text.current, { duration: 0.55, overwrite: true, scrambleText: { text: label, chars: "upperAndLowerCase", speed: 0.6 } });
  };
  return (
    <a {...props} aria-label={label} onPointerEnter={run} onFocus={run}>
      <span ref={text} aria-hidden>
        {label}
      </span>
    </a>
  );
}
