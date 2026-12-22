"use client";
import { useRef, useState } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { RevealLines } from "@/components/motion/Reveal";
import { lenis } from "@/components/motion/SmoothScroll";
import { Tilt } from "@/components/motion/Tilt";
import { type Project, projects } from "@/data/portfolio";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CaseStudy, ProjectLinks } from "./CaseStudy";
import { ProjectDiagram } from "./Diagrams";

export function Work() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Project | null>(null);

  useGSAP(
    () => {
      // Must match the .gallery query in globals.css.
      gsap.matchMedia().add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - innerWidth;
        const tween = gsap.to(el, { x: () => -distance(), ease: "none" });
        const st = ScrollTrigger.create({
          trigger: root.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          animation: tween,
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => gsap.set(bar.current, { scaleX: self.progress }),
        });
        // Each drawing drifts against its frame for depth.
        gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((d) =>
          gsap.fromTo(d, { xPercent: 9 }, {
            xPercent: -9,
            ease: "none",
            scrollTrigger: { trigger: d.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          }),
        );

        // Dragging moves the page scroll, so the pin, the bar and the wheel always agree.
        let startX = 0;
        let startScroll = 0;
        let dragging = false;
        let moved = false;
        const down = (e: PointerEvent) => {
          if (e.button !== 0) return;
          dragging = true;
          moved = false;
          startX = e.clientX;
          startScroll = scrollY;
        };
        const move = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - startX;
          if (Math.abs(dx) > 6) moved = true;
          if (moved) lenis?.scrollTo(gsap.utils.clamp(st.start, st.end, startScroll - dx * 1.6));
        };
        const up = () => void (dragging = false);
        const click = (e: MouseEvent) => {
          if (moved) e.stopPropagation(), e.preventDefault();
          moved = false;
        };
        // Tabbing to an off-screen project brings it into view.
        const focus = (e: FocusEvent) => {
          const target = e.target as HTMLElement;
          if (!target.matches(":focus-visible")) return;
          const x = target.closest("article")!.offsetLeft - innerWidth * 0.12;
          lenis?.scrollTo(gsap.utils.clamp(st.start, st.end, st.start + x));
        };
        el.addEventListener("pointerdown", down);
        addEventListener("pointermove", move);
        addEventListener("pointerup", up);
        el.addEventListener("click", click, true);
        el.addEventListener("focusin", focus);
        return () => {
          el.removeEventListener("pointerdown", down);
          removeEventListener("pointermove", move);
          removeEventListener("pointerup", up);
          el.removeEventListener("click", click, true);
          el.removeEventListener("focusin", focus);
        };
      });
    },
    { scope: root },
  );

  return (
    // The anchor is this wrapper: a pinned element reports its end position to links coming from below.
    <div id="work">
      <section ref={root} className="relative z-10 flex flex-col justify-center overflow-clip bg-bg py-24 lg:h-svh lg:py-0">
        <div className="gallery">
          <div ref={track} data-cursor="Drag" className="flex w-max select-none items-start gap-6 px-(--gutter) lg:items-center lg:gap-[7vw] lg:pr-[14vw]">
            <div className="w-[78vw] shrink-0 md:w-[60vw] snap-start scroll-ml-(--gutter) lg:w-[52vw]">
              <p className="meta mb-6">03 / Selected work</p>
              <RevealLines as="h2" className="title">
                Four systems, opened up.
              </RevealLines>
              <p className="mt-8 max-w-md text-dim">Two retrieve and cite, one takes orders, one looks for threats. Open any of them for the architecture.</p>
            </div>

            {projects.map((p, i) => (
              <article key={p.id} className={`flex w-[86vw] shrink-0 snap-center flex-col gap-7 md:w-[70vw] lg:w-[58vw] ${i % 2 ? "lg:flex-col-reverse" : ""}`}>
                <Tilt max={5} className="border border-line bg-raise">
                  <button type="button" onClick={() => setOpen(p)} data-cursor="View" aria-label={`Open case study: ${p.title}`} className="group grid w-full place-items-center p-4 -outline-offset-4 lg:h-[50svh]">
                    <span data-drift className="block w-full lg:h-full">
                      <ProjectDiagram id={p.id} className="pointer-events-none w-full lg:h-full lg:max-h-[46svh]" />
                    </span>
                  </button>
                </Tilt>
                <div className="grid gap-x-10 gap-y-5 lg:grid-cols-[1.25fr_1fr]">
                  <div>
                    <p className="meta mb-3">
                      {String(i + 1).padStart(2, "0")} / {p.year}
                    </p>
                    <h3 className="text-[clamp(1.75rem,3.1vw,3.25rem)]">{p.title}</h3>
                  </div>
                  <div className="flex flex-col items-start gap-5">
                    <p>{p.outcome}.</p>
                    <p className="meta">{p.stack.join(", ")}</p>
                    <div className="flex flex-wrap gap-3">
                      <Magnetic>
                        <button type="button" onClick={() => setOpen(p)} className="btn" data-cursor="Open">
                          Read the case study
                        </button>
                      </Magnetic>
                      <ProjectLinks links={p.links} />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="absolute inset-x-(--gutter) bottom-8 hidden h-0.5 bg-line motion-safe:lg:block" aria-hidden>
          <div ref={bar} className="h-full origin-left scale-x-0 bg-ink" />
        </div>
      </section>
      <CaseStudy project={open} onClose={() => setOpen(null)} />
    </div>
  );
}
