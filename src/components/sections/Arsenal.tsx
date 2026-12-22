"use client";
import { useState } from "react";
import { RevealLines } from "@/components/motion/Reveal";
import { evidence, skills } from "@/data/portfolio";

/** Skill matrix that answers "where did you use that?" for every item. */
export function Arsenal() {
  const [skill, setSkill] = useState("Python");
  const used = evidence.filter((e) => e.stack.includes(skill));
  return (
    <section id="arsenal" className="section">
      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="grid gap-12 lg:col-span-8">
          <div className="mb-4 md:mb-12">
            <p className="meta mb-6">05 / Technical arsenal</p>
            <RevealLines as="h2" className="title max-w-[13ch]">
              Pick a skill, see the proof.
            </RevealLines>
          </div>
          {skills.map((g) => (
            <div key={g.group} className="grid gap-x-8 gap-y-4 border-t border-line pt-6 md:grid-cols-[8rem_1fr]">
              <h3 className="font-mono text-[0.8125rem] font-normal leading-normal tracking-normal text-dim">{g.group}</h3>
              <ul className="flex flex-wrap gap-x-7 gap-y-1">
                {g.items.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      aria-pressed={s === skill}
                      data-on={s === skill}
                      onClick={() => setSkill(s)}
                      onFocus={() => setSkill(s)}
                      onPointerEnter={(e) => e.pointerType === "mouse" && setSkill(s)}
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

        <aside className="sticky bottom-0 z-10 -mx-(--gutter) self-start border-t border-line bg-bg px-(--gutter) py-5 lg:bottom-auto lg:top-28 lg:col-span-4 lg:mx-0 lg:border-l lg:border-t-0 lg:py-0 lg:pl-10 lg:pr-0">
          <p className="meta" aria-live="polite">
            {used.length ? `${skill}: used in ${used.length} of ${evidence.length}` : `${skill}: on my résumé, not in these ${evidence.length}`}
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 lg:mt-6 lg:grid lg:gap-4">
            {evidence.map((e) => {
              const on = used.includes(e);
              return (
                <li key={e.name} className={`transition-opacity duration-300 ${on ? "" : "opacity-55"}`}>
                  <span data-on={on} className="hl inline-block text-[0.9375rem] font-medium lg:text-xl">
                    {e.name}
                  </span>
                  <span className="meta hidden lg:block">{e.kind}</span>
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </section>
  );
}
