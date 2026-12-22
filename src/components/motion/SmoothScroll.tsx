"use client";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { stage } from "@/lib/stage";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/** The running Lenis instance; null when the visitor prefers reduced motion. */
export let lenis: Lenis | null = null;

export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const instance = new Lenis({ anchors: true, lerp: 0.11 });
      lenis = instance;
      instance.on("scroll", () => {
        stage.scrollVelocity = instance.velocity;
        ScrollTrigger.update();
      });
      const raf = (time: number) => instance.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      return () => {
        gsap.ticker.remove(raf);
        instance.destroy();
        lenis = null;
      };
    });
  });
  return children;
}
