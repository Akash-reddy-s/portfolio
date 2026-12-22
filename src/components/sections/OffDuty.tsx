"use client";
import { useRef } from "react";
import { RevealLines } from "@/components/motion/Reveal";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

// One delivery: pitched, bounced, hit for six.
const FLIGHT = "M-20 60C190 40 420 150 610 292C690 236 740 214 800 214C900 60 1060 -90 1240 -190";

export function OffDuty({ text }: { text: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION_OK, () => {
        gsap
          .timeline({ defaults: { ease: "none", duration: 1 }, scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 35%", scrub: 0.4 } })
          .fromTo("[data-ball]", { motionPath: { path: FLIGHT, start: 0, end: 0 } }, { motionPath: { path: FLIGHT, start: 0, end: 1 } }, 0)
          .fromTo("[data-seam]", { rotation: 0 }, { rotation: 1500, svgOrigin: "0 0" }, 0)
          .fromTo("[data-trail]", { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 0)
          .fromTo("[data-bat]", { rotation: 70 }, { rotation: -75, svgOrigin: "835 120", duration: 0.16, ease: "power2.in" }, 0.52);
      });
    },
    { scope: root },
  );
  return (
    <div ref={root} className="relative mt-24 md:mt-36">
      <svg viewBox="0 0 1200 320" className="w-full overflow-visible" aria-hidden>
        <defs>
          <mask id="flown">
            <path data-trail d={FLIGHT} pathLength={1} strokeDasharray="1" fill="none" stroke="#fff" strokeWidth="12" />
          </mask>
        </defs>
        <path d="M0 304h1200" stroke="var(--line-strong)" />
        <path d={FLIGHT} mask="url(#flown)" fill="none" stroke="var(--ink)" strokeWidth="1.5" strokeDasharray="2 9" />
        <g stroke="var(--ink)" strokeWidth="4" strokeLinecap="round">
          <path d="M902 304V206M916 304V206M930 304V206" />
          <path d="M900 203h32" strokeWidth="3" />
        </g>
        <g data-bat transform="rotate(-75 835 120)">
          <path d="M835 120v38" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
          <path d="M827 156h16l3 92q-11 9-22 0z" fill="var(--ink)" />
        </g>
        <g data-ball transform="translate(1040 -78)">
          <g data-seam>
            <circle r="15" fill="var(--mark)" stroke="var(--mark-ink)" strokeWidth="1.5" />
            <path d="M-5-14Q5 0-5 14M5-14Q-5 0 5 14" fill="none" stroke="var(--mark-ink)" strokeWidth="1.5" strokeDasharray="3 2" />
          </g>
        </g>
      </svg>
      <RevealLines className="mt-10 max-w-3xl text-[clamp(1.375rem,2.2vw,2.125rem)] font-medium leading-snug tracking-[-0.02em]">{text}</RevealLines>
    </div>
  );
}
