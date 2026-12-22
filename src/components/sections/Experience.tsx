"use client";
import { useRef } from "react";
import { RevealGroup, RevealLines } from "@/components/motion/Reveal";
import { certifications, education, roles } from "@/data/portfolio";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/** One stretch of the career line. Each new role steps the line to the right. */
function Track({ step }: { step: number }) {
  const x = 6 + step * 22;
  const from = step === 0 ? x : x - 22;
  const d = `M${from} 0V6C${from} 22 ${x} 14 ${x} 30V2000`;
  const node = <circle cx={x} cy={34} r={5} />;
  return (
    <div className="absolute inset-y-0 left-0 w-16 overflow-hidden" aria-hidden>
      <svg width={64} height={2000} className="absolute left-0 top-0 text-line-strong">
        <path d={d} fill="none" stroke="currentColor" />
        <g fill="var(--bg)" stroke="currentColor">{node}</g>
      </svg>
      {/* The lit copy is uncovered by clip-path as the visitor scrolls. */}
      <svg data-progress width={64} height={2000} className="absolute left-0 top-0 text-ink">
        <path d={d} fill="none" stroke="currentColor" strokeWidth={2} />
        <g fill="var(--mark)" stroke="currentColor">{node}</g>
      </svg>
    </div>
  );
}

export function Experience() {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-role]").forEach((li) => {
          const height = () => li.offsetHeight;
          gsap.fromTo(
            li.querySelector("[data-progress]"),
            { clipPath: "inset(0px 0px 2000px 0px)" },
            {
              clipPath: () => `inset(0px 0px ${2000 - height()}px 0px)`,
              ease: "none",
              scrollTrigger: { trigger: li, start: "top 62%", end: "bottom 62%", scrub: true, invalidateOnRefresh: true },
            },
          );
        });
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

      <ol className="mt-20 md:mt-28">
        {roles.map((role, i) => (
          <li key={role.period} data-role className="relative pb-20 pl-16 last:pb-10 md:pl-24">
            <Track step={i} />
            <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
              <p className="meta pt-6 text-ink lg:col-span-2">{role.period}</p>
              <RevealGroup className="lg:col-span-5">
                <h3 className="pt-3 text-[clamp(1.75rem,3.2vw,3.25rem)]">{role.title}</h3>
                <p className="mt-3 text-lg text-dim">{role.org}</p>
              </RevealGroup>
              <RevealGroup as="ul" className="grid content-start gap-4 pt-4 lg:col-span-5">
                {(role.summary ? [role.summary] : role.points).map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </RevealGroup>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-x-12 gap-y-16 border-t border-line pt-14 lg:grid-cols-12">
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
              <li key={c.title} className="flex items-baseline justify-between gap-6 border-b border-line py-4">
                <span>
                  {c.title}
                  <span className="block text-dim">{c.issuer}</span>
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
