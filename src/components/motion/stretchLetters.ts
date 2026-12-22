import { gsap } from "@/lib/gsap";

/** Letters grow under the cursor while it is on the heading, never while it is on a control nearby. Returns a cleanup function. */
export function stretchLetters(chars: Element[], heading: HTMLElement, amount = 0.42) {
  gsap.set(chars, { transformOrigin: "50% 86%" });
  const pulls = chars.map((c) => gsap.quickTo(c, "scaleY", { duration: 0.6, ease: "power3.out" }));
  const move = (e: PointerEvent) =>
    chars.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(e.clientX - r.left - r.width / 2) / innerWidth;
      pulls[i](1 + amount * Math.exp(-d * d * 60));
    });
  const leave = () => pulls.forEach((pull) => pull(1));
  heading.addEventListener("pointermove", move);
  heading.addEventListener("pointerleave", leave);
  return () => {
    heading.removeEventListener("pointermove", move);
    heading.removeEventListener("pointerleave", leave);
  };
}
