"use client";
import { useRef } from "react";
import { FINE_POINTER, gsap, useGSAP } from "@/lib/gsap";

/** Pulls its child toward the cursor while hovered. */
export function Magnetic({ children, strength = 0.35 }: { children: React.ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(FINE_POINTER, () => {
      const el = ref.current!;
      const target = el.firstElementChild!;
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        gsap.to(target, {
          x: (e.clientX - r.left - r.width / 2) * strength,
          y: (e.clientY - r.top - r.height / 2) * strength,
          duration: 0.5,
          ease: "power3.out",
          overwrite: true,
        });
      };
      const leave = () => gsap.to(target, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)", overwrite: true });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
  });
  return (
    <span ref={ref} className="inline-block">
      {children}
    </span>
  );
}
