"use client";
import { useRef } from "react";
import { FINE_POINTER, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

const COUNT = 16;

/** A picture cut into upright cards that turn to face the visitor, then riffle under the cursor. */
export function Blades({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = ref.current!;
    const blades = gsap.utils.toArray<HTMLElement>("[data-blade]", el);
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.set(blades, { transformPerspective: 900 });
      gsap.fromTo(
        blades,
        { rotationY: -100, opacity: 0 },
        { rotationY: 0, opacity: 1, duration: 1.3, ease: "expo.out", stagger: { each: 0.045, from: "start" }, scrollTrigger: { trigger: el, start: "top 78%", once: true } },
      );
    });
    mm.add(FINE_POINTER, () => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const at = ((e.clientX - r.left) / r.width) * COUNT;
        blades.forEach((b, i) => {
          const d = i + 0.5 - at;
          gsap.to(b, { rotationY: 38 * Math.sign(d) * Math.exp(-d * d * 0.16), scale: 1, duration: 0.5, ease: "power3.out", overwrite: true, opacity: 1 });
        });
      };
      const leave = () => gsap.to(blades, { rotationY: 0, duration: 1.1, ease: "elastic.out(1, 0.55)", stagger: { each: 0.02, from: "center" }, overwrite: true });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
  });
  return (
    <div ref={ref} role="img" aria-label={alt} className={`group relative overflow-clip bg-raise ${className}`}>
      {Array.from({ length: COUNT }, (_, i) => (
        <div key={i} data-blade className="absolute inset-y-0 overflow-hidden" style={{ left: `${(i / COUNT) * 100}%`, width: `${100 / COUNT + 0.1}%` }}>
          <img src={src} alt="" loading="lazy" className="absolute inset-y-0 h-full max-w-none object-cover grayscale contrast-110 transition-[filter] duration-700 group-hover:grayscale-0 group-hover:contrast-100" style={{ width: `${COUNT * 100}%`, left: `${-i * 100}%` }} />
        </div>
      ))}
    </div>
  );
}
