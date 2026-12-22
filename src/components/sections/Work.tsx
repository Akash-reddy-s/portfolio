"use client";
import { useRef, useState } from "react";
import { lenis } from "@/components/motion/SmoothScroll";
import { type Project, projects } from "@/data/portfolio";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { activeScene, beat, chapter, stage } from "@/lib/stage";
import { CaseStudy, ProjectLinks } from "./CaseStudy";
import { controls } from "./Controls";

const last = projects.length;
const smooth = (x: number) => x * x * (3 - 2 * x);

/** Words that roll in and out with their chapter. */
function Words({ children, from = 0 }: { children: string; from?: number }) {
  return children.split(" ").map((word, i) => (
    <span key={i}>
      <span className="swap">
        <span style={{ "--d": from + i } as React.CSSProperties}>{word}</span>
      </span>{" "}
    </span>
  ));
}

function Beats({ items, live }: { items: string[]; live: boolean }) {
  const now = beat.use();
  return (
    <ol className="rise hidden gap-1 text-right lg:grid" style={{ "--d": 6 } as React.CSSProperties}>
      {items.map((b, i) => (
        <li key={b}>
          <span data-on={live && i === now} className="hl inline-block text-lg font-medium">
            {b}
          </span>
        </li>
      ))}
    </ol>
  );
}

export function Work() {
  const root = useRef<HTMLElement>(null);
  const bars = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger>(null);
  const [open, setOpen] = useState<Project | null>(null);
  const now = chapter.use();
  const state = (i: number) => (i === now ? "active" : i < now ? "past" : "next");

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: ({ isActive }) => activeScene.set(isActive ? "work" : null),
      });
      const fills = gsap.utils.toArray<HTMLElement>("[data-fill]", bars.current);
      trigger.current = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: ({ progress }) => {
          const x = progress * last;
          // Each system holds still for a while, then hands over to the next.
          stage.work = Math.floor(x) + smooth(gsap.utils.clamp(0, 1, ((x % 1) - 0.28) / 0.44));
          chapter.set(Math.round(stage.work));
          fills.forEach((f, i) => gsap.set(f, { scaleX: gsap.utils.clamp(0, 1, x - i - 0.5 + (i === last - 1 ? (x - i) * 0.5 : 0)) }));
        },
      });
    },
    { scope: root },
  );

  const goTo = (i: number) => {
    const { start, end } = trigger.current!;
    const top = start + ((end - start) * i) / last;
    if (lenis) lenis.scrollTo(top);
    else scrollTo(0, top);
  };

  // Horizontal drag turns the system; vertical drag still scrolls.
  const drag = useRef<{ x: number; y: number } | null>(null);
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    stage.yaw = gsap.utils.clamp(-1.4, 1.4, stage.yaw + (e.clientX - drag.current.x) * 0.006);
    if (e.pointerType === "mouse") stage.pitch = gsap.utils.clamp(-0.7, 0.7, stage.pitch + (e.clientY - drag.current.y) * 0.004);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const release = () => void (drag.current = null);

  return (
    <>
      <section ref={root} id="work" className="relative z-10 h-[600svh]">
        <div
          data-cursor="Drag"
          onPointerDown={(e) => {
            if (e.button === 0 && !(e.target as Element).closest("a, button, input")) drag.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerMove={onPointerMove}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          className="sticky top-0 h-svh touch-pan-y select-none overflow-clip"
        >
          <header className="chapter flex flex-col justify-end px-(--gutter) pb-28 lg:justify-center lg:pb-0" data-state={state(0)}>
            <p className="meta rise mb-6">03 / Selected work</p>
            <h2 className="title max-w-[12ch]">
              <Words>Four systems. All running.</Words>
            </h2>
            <p className="rise mt-6 max-w-sm" style={{ "--d": 5 } as React.CSSProperties}>
              Scroll to assemble them. Drag to turn them. Every one takes your input.
            </p>
          </header>

          {projects.map((p, i) => (
            <article
              key={p.id}
              data-state={state(i + 1)}
              onFocus={() => i + 1 !== now && goTo(i + 1)}
              className="chapter flex items-end justify-between gap-10 px-(--gutter) pb-24 lg:pb-28 short:pb-20"
            >
              <div className="w-full landscape:w-[40vw]">
                <p className="meta rise mb-3 lg:mb-5">
                  {String(i + 1).padStart(2, "0")} / {p.year}
                </p>
                <h3 className="text-[clamp(1.75rem,min(4.3vw,7.2svh),4.5rem)]">
                  <Words from={1}>{p.title}</Words>
                </h3>
                <p className="rise mt-4 max-w-md max-lg:text-[0.9375rem] lg:mt-6 short:mt-3" style={{ "--d": 5 } as React.CSSProperties}>
                  {p.summary}
                </p>
                <div className="rise mt-4 flex flex-wrap items-center gap-3 lg:mt-7 short:mt-3" style={{ "--d": 7 } as React.CSSProperties}>
                  {controls[p.id]}
                  <button type="button" onClick={() => setOpen(p)} aria-label={`Open case study: ${p.title}`} className="btn bg-bg" data-cursor="Open">
                    Read the case study
                  </button>
                  <ProjectLinks links={p.links} />
                </div>
              </div>
              <Beats items={p.beats} live={now === i + 1} />
            </article>
          ))}

          <div ref={bars} role="group" aria-label="Projects" className="absolute inset-x-(--gutter) bottom-5 grid grid-cols-4 gap-3">
            {projects.map((p, i) => (
              <button key={p.id} type="button" onClick={() => goTo(i + 1)} aria-label={`Go to ${p.short}`} aria-current={now === i + 1} className={`meta min-h-11 text-left transition-colors hover:text-ink ${now === i + 1 ? "text-ink" : ""}`}>
                <span className="mb-2 block h-0.5 overflow-clip bg-line-strong">
                  <span data-fill className="block h-full origin-left scale-x-0 bg-ink" />
                </span>
                <span className="max-md:hidden">{p.short}</span>
              </button>
            ))}
          </div>
        </div>
      </section>
      <CaseStudy project={open} onClose={() => setOpen(null)} />
    </>
  );
}
