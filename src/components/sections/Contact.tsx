"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Magnetic } from "@/components/motion/Magnetic";
import { profile } from "@/data/portfolio";
import { FINE_POINTER, gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";
import { activeScene, stage } from "@/lib/stage";
import { Clock } from "./Status";

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [toast, setToast] = useState<string | null>(null);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "max",
        // Not onToggle: a trigger that ends at "max" counts as inactive at the very bottom.
        onEnter: () => activeScene.set("contact"),
        onLeaveBack: () => activeScene.set(null),
        onUpdate: (self) => void (stage.contact = self.progress),
      });
      gsap.matchMedia().add({ motion: MOTION_OK, pointer: FINE_POINTER }, (ctx) => {
        if (!ctx.conditions!.motion) return;
        const split = SplitText.create(title.current, { type: "words,chars", charsClass: "char" });
        gsap.from(split.chars, {
          yPercent: 60,
          rotationX: -80,
          opacity: 0,
          transformOrigin: "50% 100%",
          duration: 1.1,
          ease: "expo.out",
          stagger: 0.035,
          scrollTrigger: { trigger: title.current, start: "top 88%", once: true },
        });
        // Letters stretch toward the cursor as it passes.
        const pulls = split.chars.map((c) => gsap.quickTo(c, "scaleY", { duration: 0.6, ease: "power3.out" }));
        const move = (e: PointerEvent) =>
          split.chars.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const d = Math.abs(e.clientX - r.left - r.width / 2) / innerWidth;
            const near = Math.abs(e.clientY - r.bottom + r.height / 2) < innerHeight * 0.3;
            pulls[i](near ? 1 + 0.42 * Math.exp(-d * d * 60) : 1);
          });
        if (ctx.conditions!.pointer) root.current!.addEventListener("pointermove", move);
        return () => {
          root.current?.removeEventListener("pointermove", move);
          split.revert();
        };
      });
    },
    { scope: root },
  );

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const copy = () =>
    navigator.clipboard.writeText(profile.email).then(
      () => setToast("Email copied"),
      () => setToast("Copy was blocked. Select the address instead."),
    );

  return (
    <section ref={root} id="contact" className="relative z-10 flex min-h-svh flex-col justify-end px-(--gutter) pb-6 pt-[42svh]">
      <p className="meta mb-4">06 / Contact</p>
      <h2 ref={title} className="whitespace-nowrap text-[calc((100vw-2*var(--gutter))/9.04)] font-extrabold leading-[0.95] tracking-[-0.035em]">
        Write to me
      </h2>

      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <button type="button" onClick={copy} data-cursor="Copy" aria-label={`Copy email address ${profile.email}`} className="link select-text py-2 text-left text-[clamp(1.125rem,2.5vw,2.25rem)] font-medium tracking-[-0.02em]">
          {profile.email}
        </button>
        <div className="flex flex-wrap gap-3">
          <Magnetic>
            <a href={`mailto:${profile.email}`} className="btn btn-mark" data-cursor="Open">Send an email</a>
          </Magnetic>
          <Magnetic>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="btn bg-bg" data-cursor="Open">LinkedIn</a>
          </Magnetic>
          <Magnetic>
            <a href={profile.github} target="_blank" rel="noreferrer" className="btn bg-bg" data-cursor="Open">GitHub</a>
          </Magnetic>
          <Magnetic>
            <a href={profile.resume} download className="btn bg-bg" data-cursor="Open">Download résumé</a>
          </Magnetic>
        </div>
      </div>

      <footer className="meta mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-line-strong pt-5">
        <span>{profile.name}, {profile.role}</span>
        <span><Clock /> in India</span>
        <a href="#hero" className="inline-flex min-h-11 items-center text-ink">Back to top</a>
      </footer>

      <div role="status" className="pointer-events-none fixed inset-x-0 bottom-8 z-70 grid place-items-center">
        <AnimatePresence>
          {toast && (
            <motion.p initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="bg-ink px-5 py-3 font-medium text-bg">
              {toast}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
