import { gsap } from "@/lib/gsap";

/** Letters grow toward the cursor as it passes. Returns a cleanup function. */
export function stretchLetters(chars: Element[], root: HTMLElement, amount = 0.42) {
  gsap.set(chars, { transformOrigin: "50% 86%" });
  const pulls = chars.map((c) => gsap.quickTo(c, "scaleY", { duration: 0.6, ease: "power3.out" }));
  const move = (e: PointerEvent) =>
    chars.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(e.clientX - r.left - r.width / 2) / innerWidth;
      const near = Math.abs(e.clientY - r.bottom + r.height / 2) < innerHeight * 0.26;
      pulls[i](near ? 1 + amount * Math.exp(-d * d * 60) : 1);
    });
  const leave = () => pulls.forEach((pull) => pull(1));
  root.addEventListener("pointermove", move);
  root.addEventListener("pointerleave", leave);
  return () => {
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", leave);
  };
}
