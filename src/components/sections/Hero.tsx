"use client";
import { useRef } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { stretchLetters } from "@/components/motion/stretchLetters";
import { entries, profile } from "@/data/portfolio";
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { activeScene, picked, stage } from "@/lib/stage";
import { Builds } from "./Builds";
import { Availability } from "./Status";

/** The résumé line on the card nearest the cursor. */
function Readout() {
  const entry = entries[picked.use()];
  return (
    <figure className="max-w-sm">
      <blockquote key={entry.text} className="readout text-[0.9375rem] leading-relaxed">
        <span className="box-decoration-clone bg-mark px-1.5 py-0.5 text-mark-ink">{entry.text}</span>
      </blockquote>
      <figcaption className="meta mt-2">
        <span className="bg-bg px-1.5 py-0.5 text-ink">Source: {entry.source}</span>
      </figcaption>
    </figure>
  );
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: ({ isActive }) => activeScene.set(isActive ? "hero" : null),
      });
      gsap.matchMedia().add(MOTION_OK, () => {
        const split = SplitText.create(name.current, { type: "chars" });
        gsap.from(split.chars, { yPercent: 120, duration: 1.2, ease: "expo.out", stagger: 0.05, delay: 0.95 });
        gsap.from("[data-intro]", { y: 28, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.08, delay: 1.25 });

        const release = matchMedia(FINE_POINTER).matches && stretchLetters(split.chars, name.current!, 0.34);

        const out = gsap.timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
            onUpdate: (self) => void (stage.hero = self.progress),
          },
        });
        out
          .to("[data-out]", { yPercent: -40, opacity: 0, ease: "none", duration: 0.35, stagger: 0.04 }, 0)
          .to(name.current, { yPercent: 130, ease: "power2.in", duration: 0.75 }, 0);
        return () => {
          stage.hero = 0;
          if (release) release();
          split.revert();
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="hero" className="relative z-10 h-svh motion-safe:h-[200svh]">
      {/* Clicking open space shuffles the card index. */}
      <div
        onClick={(e) => {
          if (!(e.target as Element).closest("a")) stage.burst = true;
        }}
        className="sticky top-0 flex h-svh flex-col justify-between overflow-clip px-(--gutter) pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-24">
        <div data-out>
          <div data-intro>
            <Availability />
          </div>
        </div>

        <div>
          {/* Above the name, whose letters stretch up into this space. */}
          <div className="relative z-10 mb-6 flex flex-col gap-7 md:mb-4 md:flex-row md:items-end md:justify-between">
            <div data-out className="md:max-w-[46vw]">
              <p data-intro className="font-display text-[clamp(1.75rem,3.5vw,3.75rem)] font-bold leading-[1.08] tracking-[-0.045em]">
                Full-stack developer building
                <Builds items={profile.builds} />
              </p>
              <div data-intro className="mt-6 flex flex-wrap gap-3 md:mt-8">
                <Magnetic>
                  <a href="#work" className="btn btn-mark">
                    See the work
                  </a>
                </Magnetic>
                <Magnetic>
                  <a href={profile.resume} download className="btn bg-bg" data-cursor="Open">
                    Download résumé
                  </a>
                </Magnetic>
              </div>
            </div>
            <div data-out className="hidden min-h-36 items-end md:flex">
              <div data-intro>
                <Readout />
              </div>
            </div>
          </div>
          <h1 ref={name} className="whitespace-nowrap name text-[calc((100vw-2*var(--gutter))/6.08)] font-extrabold leading-[0.86] tracking-[-0.04em]">
            {profile.name}
          </h1>
        </div>
      </div>
    </section>
  );
}
