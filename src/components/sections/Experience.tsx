"use client";
import { useRef } from "react";
import { Marked } from "@/components/motion/Marked";
import { RevealGroup, RevealLines } from "@/components/motion/Reveal";
import { certifications, education, roles } from "@/data/portfolio";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { MonthsSince } from "./Status";

/** The career line: it steps to the right with every role, and a marker rides it as you scroll. */
function CareerLine() {
  const line = "M14 0V96C14 128 62 112 62 144V236C62 268 110 252 110 284V440";
  const stops = [[14, 40], [62, 184], [110, 324]];
  const nodes = stops.map(([x, y]) => <circle key={y} cx={x} cy={y} r={5.5} />);
  return (
    <svg viewBox="0 0 220 440" className="h-[62svh] w-full overflow-visible" aria-hidden>
      <g fill="var(--bg)" stroke="var(--line-strong)">
        <path d={line} fill="none" />
        {nodes}
      </g>
      <g data-lit fill="var(--ink)" stroke="var(--ink)" strokeWidth="2">
        <path d={line} fill="none" />
        {nodes}
      </g>
      {stops.map(([x, y], i) => (
        <text key={y} x={x + 18} y={y + 4} fill="var(--dim)" fontSize="13" fontFamily="var(--font-jetbrains)">
          {roles[i].period.split(" – ")[0]}
        </text>
      ))}
      <circle data-rider r="9" cx="0" cy="0" fill="var(--mark)" stroke="var(--mark-ink)" strokeWidth="1.5" transform="translate(110 440)" />
      <path data-line d={line} fill="none" />
    </svg>
  );
}

export function Experience() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-role]");
        // A card taller than the screen sticks by its bottom edge instead, so its last lines are never cut off.
        const seat = () =>
          items.forEach((li) => {
            const card = li.querySelector<HTMLElement>("[data-card]")!;
            li.style.top = `${Math.min(innerHeight * 0.18, innerHeight - card.offsetHeight - 20)}px`;
          });
        seat();
        ScrollTrigger.addEventListener("refreshInit", seat);
        // Each new card is filed on top; the one beneath tips back and dims.
        items.slice(1).forEach((item, i) => {
          const under = items.slice(0, i + 1).map((el) => el.querySelector("[data-card]")!);
          under.forEach((card, k) => {
            const depth = under.length - k;
            gsap.to(card, {
              scale: 1 - depth * 0.045,
              rotationX: -5,
              y: depth * -10,
              transformOrigin: "50% 0%",
              ease: "none",
              overwrite: false,
              immediateRender: false,
              scrollTrigger: { trigger: item, start: "top 95%", end: "top 16%", scrub: true },
            });
          });
          gsap.to(under.at(-1)!.querySelector("[data-body]"), {
            opacity: 0.12,
            ease: "none",
            scrollTrigger: { trigger: item, start: "top 70%", end: "top 20%", scrub: true },
          });
        });

        gsap
          .timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: "[data-roles]", start: "top 45%", end: "bottom 85%", scrub: 0.3 } })
          .fromTo("[data-lit]", { clipPath: "inset(-10px -10px 450px -10px)" }, { clipPath: "inset(-10px -10px 0px -10px)" }, 0)
          .fromTo("[data-rider]", { motionPath: { path: "[data-line]", start: 0, end: 0 } }, { motionPath: { path: "[data-line]", start: 0, end: 1 } }, 0);
        return () => {
          ScrollTrigger.removeEventListener("refreshInit", seat);
          items.forEach((li) => (li.style.top = ""));
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="experience" className="section">
      <p className="meta mb-6">04 / Experience & education</p>
      <RevealLines as="h2" className="title max-w-[14ch]">
        Two companies, three steps up.
      </RevealLines>

      <div data-roles className="mt-24 grid gap-x-10 md:mt-32 lg:grid-cols-[13.75rem_1fr]">
        <div className="hidden lg:block">
          <div className="sticky top-[18svh]">
            <CareerLine />
          </div>
        </div>
        <ol>
          {roles.map((role, i) => (
            // Index cards with staggered tabs, so filed ones stay visible behind the current one.
            <li key={role.period} data-role className="sticky top-[18svh] pb-[14svh] [perspective:1400px] last:pb-0 motion-reduce:static">
              <article data-card className="relative border border-line-strong bg-raise">
                <p className="meta absolute bottom-full flex h-10 w-[31%] items-center border border-b-0 border-line-strong bg-raise px-3 text-ink max-md:text-[0.6875rem] md:px-5" style={{ left: `${i * 34.5}%`, marginLeft: -1 }}>
                  {role.period}
                </p>
                <div data-body className="grid min-h-[58svh] content-between gap-8 p-6 md:p-10 xl:grid-cols-2 xl:gap-14">
                  <div>
                    <h3 className="text-[clamp(1.875rem,4vw,4.25rem)]">{role.title}</h3>
                    <p className="mt-4 text-lg text-dim">{role.org}</p>
                  </div>
                  {role.points.length > 0 ? (
                    <ul className="grid content-end gap-4 xl:row-span-2 xl:text-lg">
                      {role.points.map((p, n) => (
                        <li key={p} className="border-t border-line pt-4">
                          <Marked text={p} terms={role.marks} delay={n * 120} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="self-end">
                      <p className="font-display text-[clamp(6rem,17vw,18rem)] font-extrabold leading-none tracking-[-0.06em]">
                        <MonthsSince year={2026} month={5} />
                      </p>
                      <p className="mt-6 text-lg">
                        months in the role, and counting. {role.summary}
                      </p>
                    </div>
                  )}
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-28 grid gap-x-12 gap-y-16 md:mt-40 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="meta">Education, {education.year}</p>
          <RevealLines as="h3" className="mt-5 max-w-[24ch] text-[clamp(1.75rem,3.2vw,3.25rem)]">
            {education.degree}
          </RevealLines>
          <p className="mt-5 text-lg text-dim">
            {education.school}. CGPA {education.cgpa} out of {education.scale}.
          </p>
        </div>
        <div className="lg:col-span-6">
          <p className="meta">Certifications</p>
          <RevealGroup as="ul" className="mt-5">
            {certifications.map((c) => (
              <li key={c.title} className="cert flex items-baseline justify-between gap-6 border-b border-line py-5">
                <span className="text-lg font-medium">
                  {c.title}
                  <span className="block text-base font-normal text-dim">{c.issuer}</span>
                </span>
                <span className="meta">{c.year}</span>
              </li>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
