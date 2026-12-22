"use client";
import { useRef } from "react";
import { stage } from "@/lib/stage";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Endless strip that speeds up, leans and reverses with scroll velocity. */
export function Marquee({ items }: { items: string[] }) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const loop = gsap.to(track.current, { xPercent: -50, duration: 45, ease: "none", repeat: -1, paused: true });
      loop.totalTime(4500); // start far in, so reversing never reaches the beginning
      const skew = gsap.quickTo(track.current, "skewX", { duration: 0.5, ease: "power3.out" });
      let speed = 1;
      let direction = 1;
      const tick = () => {
        const v = stage.scrollVelocity;
        if (Math.abs(v) > 0.5) direction = Math.sign(v);
        speed += (direction * (1 + Math.min(Math.abs(v) / 6, 7)) - speed) * 0.08;
        loop.timeScale(speed);
        skew(gsap.utils.clamp(-14, 14, v * -0.35));
      };
      const trigger = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: ({ isActive }) => {
          loop.paused(!isActive);
          gsap.ticker[isActive ? "add" : "remove"](tick);
        },
      });
      return () => {
        trigger.kill();
        gsap.ticker.remove(tick);
      };
    });
  });
  return (
    <div ref={root} className="relative z-10 overflow-clip border-y border-line bg-bg py-8" aria-hidden>
      <div ref={track} className="flex w-max font-display text-[clamp(2.5rem,6vw,6rem)] font-bold leading-none tracking-[-0.03em]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0">
            {items.map((item) => (
              <span key={item} className="pr-[0.6em]">
                {item}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
