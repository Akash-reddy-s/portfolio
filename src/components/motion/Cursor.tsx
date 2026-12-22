"use client";
import { useRef } from "react";
import { FINE_POINTER, gsap, useGSAP } from "@/lib/gsap";

/** Replaces the pointer on mouse devices. `data-cursor="View"` on any element sets its label. */
export function Cursor() {
  const root = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(FINE_POINTER, () => {
      const html = document.documentElement;
      const x = gsap.quickTo(root.current, "x", { duration: 0.18, ease: "power3.out" });
      const y = gsap.quickTo(root.current, "y", { duration: 0.18, ease: "power3.out" });
      let state = "";
      let inDialog = false;
      const move = (e: PointerEvent) => {
        if (!html.classList.contains("cursor-on")) {
          html.classList.add("cursor-on");
          gsap.set(root.current, { x: e.clientX, y: e.clientY, autoAlpha: 1 });
          // After gsap.set: its first transform read re-parents fixed elements, which closes popovers.
          root.current!.showPopover();
        }
        x(e.clientX);
        y(e.clientY);
        const target = e.target as Element;
        // A modal dialog opens above everything; re-show the popover to get back on top of it.
        if (inDialog !== !!target.closest("dialog")) {
          inDialog = !inDialog;
          root.current!.hidePopover();
          root.current!.showPopover();
        }
        const label = target.closest<HTMLElement>("[data-cursor]")?.dataset.cursor ?? "";
        const next = label || (target.closest("a, button") ? "·" : "");
        if (next === state) return;
        state = next;
        if (label) pill.current!.textContent = label;
        gsap.to(pill.current, { scale: label ? 1 : 0, duration: 0.35, ease: "expo.out", overwrite: true });
        gsap.to(dot.current, { scale: label ? 0 : next ? 2.4 : 1, duration: 0.35, ease: "expo.out", overwrite: true });
      };
      const leave = () => {
        html.classList.remove("cursor-on");
        gsap.set(root.current, { autoAlpha: 0 });
        if (root.current?.matches(":popover-open")) root.current.hidePopover();
      };
      addEventListener("pointermove", move, { passive: true });
      html.addEventListener("pointerleave", leave);
      return () => {
        leave();
        removeEventListener("pointermove", move);
        html.removeEventListener("pointerleave", leave);
      };
    });
  });
  return (
    <div ref={root} popover="manual" aria-hidden className="pointer-events-none invisible fixed inset-auto left-0 top-0 m-0 size-0 overflow-visible border-0 bg-transparent p-0">
      <div ref={dot} className="absolute -left-1.5 -top-1.5 size-3 rounded-full bg-mark shadow-[0_0_0_1px_rgba(0,0,0,.55)]" />
      <div ref={pill} className="absolute -left-9 -top-9 grid size-18 scale-0 place-items-center rounded-full bg-mark font-mono text-[0.8125rem] font-medium text-mark-ink" />
    </div>
  );
}
