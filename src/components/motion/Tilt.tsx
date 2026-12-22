"use client";
import { useRef } from "react";
import { FINE_POINTER, gsap, useGSAP } from "@/lib/gsap";

/** Perspective tilt with a light that follows the cursor. */
export function Tilt({ children, className = "", max = 7 }: { children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(FINE_POINTER, () => {
      const el = ref.current!;
      gsap.set(el, { transformPerspective: 1100 });
      const opts = { duration: 0.7, ease: "power3.out" };
      const rx = gsap.quickTo(el, "rotationX", opts);
      const ry = gsap.quickTo(el, "rotationY", opts);
      const gx = gsap.quickTo(glow.current, "x", opts);
      const gy = gsap.quickTo(glow.current, "y", opts);
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        rx((0.5 - py) * max);
        ry((px - 0.5) * max);
        gx(px * el.offsetWidth);
        gy(py * el.offsetHeight);
        gsap.to(glow.current, { opacity: 1, duration: 0.3 });
      };
      const leave = () => {
        rx(0);
        ry(0);
        gsap.to(glow.current, { opacity: 0, duration: 0.5 });
      };
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });
  });
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {children}
      <div
        ref={glow}
        aria-hidden
        className="pointer-events-none absolute -left-64 -top-64 size-[32rem] rounded-full opacity-0"
        style={{ background: "radial-gradient(closest-side, color-mix(in srgb, var(--ink) 14%, transparent), transparent)" }}
      />
    </div>
  );
}
