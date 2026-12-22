"use client";
import { useEffect, useRef, useState } from "react";
import { RevealLines } from "@/components/motion/Reveal";
import { evidence, skills } from "@/data/portfolio";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** Browsed automatically until the visitor picks something. */
const tour = ["Python", "RAG", "React.js", "LangChain", "REST APIs", "PostgreSQL", "SQL", "Neural Networks", "Celery", "Qdrant"];

/** Skill matrix that answers "where did you use that?" by drawing a thread to every place it was used. */
export function Arsenal() {
  const root = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const threads = useRef<SVGGElement>(null);
  const [skill, setSkill] = useState("Python");
  const [touring, setTouring] = useState(false);
  const used = evidence.filter((e) => e.stack.includes(skill));

  const choose = (s: string) => {
    setTouring(false);
    setSkill(s);
  };

  // Threads follow their ends, because the evidence column is sticky and slides past the skills.
  useEffect(() => {
    const draw = () => {
      const box = board.current!.getBoundingClientRect();
      const from = board.current!.querySelector('[aria-pressed="true"]')!.getBoundingClientRect();
      const x1 = from.right - box.left + 8;
      const y1 = from.top + from.height / 2 - box.top;
      board.current!.querySelectorAll('[data-proof][data-on="true"]').forEach((el, i) => {
        const to = el.getBoundingClientRect();
        const x2 = to.left - box.left - 14;
        const y2 = to.top + to.height / 2 - box.top;
        const bend = Math.max(60, (x2 - x1) * 0.55);
        const thread = threads.current!.children[i];
        thread.querySelector("path")!.setAttribute("d", `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`);
        thread.querySelector("circle")!.setAttribute("transform", `translate(${x2} ${y2})`);
      });
    };
    draw();
    const st = ScrollTrigger.create({ trigger: board.current, start: "top bottom", end: "bottom top", onUpdate: draw, onRefresh: draw });
    return () => st.kill();
  }, [skill]);

  useEffect(() => {
    if (!touring) return;
    const id = setInterval(() => setSkill((s) => tour[(tour.indexOf(s) + 1) % tour.length]), 2200);
    return () => clearInterval(id);
  }, [touring]);

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-group]").forEach((g) =>
          gsap.from(g.querySelectorAll("li"), {
            yPercent: gsap.utils.wrap([120, -120]),
            rotation: gsap.utils.wrap([-14, 10, 18, -8]),
            opacity: 0,
            duration: 1.1,
            ease: "back.out(1.5)",
            stagger: { each: 0.035, from: "random" },
            scrollTrigger: { trigger: g, start: "top 84%", once: true },
          }),
        );
        ScrollTrigger.create({ trigger: board.current, start: "top 55%", once: true, onEnter: () => setTouring(true) });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="arsenal" className="section">
      <div ref={board} className="relative isolate grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="grid gap-12 lg:col-span-8">
          <div className="mb-4 md:mb-12">
            <p className="meta mb-6">05 / Technical arsenal</p>
            <RevealLines as="h2" className="title max-w-[13ch]">
              Pick a skill, see the proof.
            </RevealLines>
          </div>
          {skills.map((g) => (
            <div key={g.group} data-group className="grid gap-x-8 gap-y-4 border-t border-line pt-6 md:grid-cols-[8rem_1fr]">
              <h3 className="font-mono text-[0.8125rem] font-normal leading-normal tracking-normal text-dim">{g.group}</h3>
              <ul className="flex flex-wrap gap-x-7 gap-y-1">
                {g.items.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      aria-pressed={s === skill}
                      data-on={s === skill}
                      onClick={() => choose(s)}
                      onFocus={() => choose(s)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && choose(s)}
                      className="hl min-h-11 font-display text-[clamp(1.5rem,2.7vw,2.625rem)] font-semibold leading-tight tracking-[-0.03em]"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <aside className="sticky bottom-0 z-10 -mx-(--gutter) self-start border-t border-line bg-bg px-(--gutter) py-5 lg:bottom-auto lg:top-28 lg:col-span-4 lg:mx-0 lg:border-t-0 lg:bg-transparent lg:py-0 lg:pl-16 lg:pr-0">
          <p className="meta" aria-live={touring ? "off" : "polite"}>
            {used.length ? `${skill}: used in ${used.length} of ${evidence.length}` : `${skill}: on my résumé, not in these ${evidence.length}`}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 lg:mt-8 lg:grid lg:gap-5">
            {evidence.map((e) => {
              const on = used.includes(e);
              return (
                <li key={e.name} className={`transition-[opacity,transform] duration-500 ease-out-expo ${on ? "lg:translate-x-3" : "opacity-55"}`}>
                  <span data-proof data-on={on} className="hl inline-block text-[0.9375rem] font-medium lg:text-2xl">
                    {e.name}
                  </span>
                  <span className="meta hidden lg:block">{e.kind}</span>
                </li>
              );
            })}
          </ul>
        </aside>

        <svg className="pointer-events-none absolute inset-0 -z-10 hidden size-full overflow-visible lg:block" aria-hidden>
          <g ref={threads} key={skill}>
            {used.map((e, i) => (
              <g key={e.name} className="thread" style={{ "--wait": `${i * 90}ms` } as React.CSSProperties}>
                <path pathLength={1} fill="none" stroke="var(--dim)" strokeWidth="1.25" />
                <circle r="5" fill="var(--mark)" stroke="var(--mark-ink)" />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
