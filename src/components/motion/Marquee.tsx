"use client";
import { useRef } from "react";
import { stage } from "@/lib/stage";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Two endless strips running against each other. Scroll speed drives, leans and reverses them. */
export function Marquee({ rows }: { rows: [string[], string[]] }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const tracks = gsap.utils.toArray<HTMLElement>("[data-track]");
        const loops = tracks.map((t, i) => {
          const loop = gsap.fromTo(t, { xPercent: i ? -50 : 0 }, { xPercent: i ? 0 : -50, duration: 48, ease: "none", repeat: -1, paused: true });
          loop.totalTime(4800); // start far in, so reversing never reaches the beginning
          return loop;
        });
        const skews = tracks.map((t) => gsap.quickTo(t, "skewX", { duration: 0.5, ease: "power3.out" }));
        let speed = 1;
        let direction = 1;
        const tick = () => {
          const v = stage.scrollVelocity;
          if (Math.abs(v) > 0.5) direction = Math.sign(v);
          speed += (direction * (1 + Math.min(Math.abs(v) / 5, 9)) - speed) * 0.08;
          loops.forEach((l) => l.timeScale(speed));
          skews.forEach((s, i) => s(gsap.utils.clamp(-18, 18, v * (i ? 0.45 : -0.45))));
        };
        const trigger = ScrollTrigger.create({
          trigger: root.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: ({ isActive }) => {
            loops.forEach((l) => l.paused(!isActive));
            gsap.ticker[isActive ? "add" : "remove"](tick);
          },
        });
        return () => {
          trigger.kill();
          gsap.ticker.remove(tick);
        };
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="relative z-10 grid gap-2 overflow-clip border-y border-line bg-bg py-10" aria-hidden>
      {rows.map((items, row) => (
        <div key={row} data-track className={`flex w-max font-display text-[clamp(3rem,8vw,8.5rem)] font-extrabold leading-[1.05] tracking-[-0.045em] ${row ? "outlined" : ""}`}>
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {items.map((item) => (
                <span key={item} className="pr-[0.45em]">
                  {item}
                </span>
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
