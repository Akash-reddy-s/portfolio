"use client";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { activeScene, chapter } from "@/lib/stage";
import { CardRing } from "./CardRing";
import { Systems } from "./Systems";

/** In reduced-motion mode nothing loops, so redraw when the section or the theme changes. */
function RedrawOnChange() {
  const scene = activeScene.use();
  const current = chapter.use();
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => invalidate(), [invalidate, scene, current]);
  useEffect(() => {
    const observer = new MutationObserver(() => invalidate());
    observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [invalidate]);
  return null;
}

// The document scene needs 1205 tiles; any more become dust, traffic and rain.
const QUALITY = {
  high: { cards: 132, tiles: 2400, shadows: 2048, taps: 8, sharpest: 2, softest: 1 },
  touch: { cards: 84, tiles: 1500, shadows: 1024, taps: 5, sharpest: 2, softest: 1 },
  software: { cards: 84, tiles: 1230, shadows: 0, taps: 0, sharpest: 1.25, softest: 0.75 },
};
const PIXEL_BUDGET = 6e6;

export default function IndexCanvas({ tier, still }: { tier: keyof typeof QUALITY; still: boolean }) {
  const active = activeScene.use();
  const q = QUALITY[tier];
  // Drawn at up to twice the CSS size even on ordinary screens, where fine edges need it most.
  const [sharpest] = useState(() => Math.min(q.sharpest, Math.max(1, Math.sqrt(PIXEL_BUDGET / (innerWidth * innerHeight)))));
  const [dpr, setDpr] = useState(sharpest);
  const slowdowns = useRef(0);
  return (
    <Canvas
      dpr={dpr}
      frameloop={active === null ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 0, 9], fov: 32, near: 0.05, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ visibility: active ? "visible" : "hidden" }}
    >
      {!still && (
        <PerformanceMonitor
          bounds={(refresh) => (refresh > 100 ? [60, 90] : [42, 56])}
          onDecline={() => {
            slowdowns.current++;
            setDpr((d) => Math.max(q.softest, d - 0.25));
          }}
          // A hiccup recovers; a machine that keeps struggling stays where it is comfortable.
          onIncline={() => slowdowns.current < 4 && setDpr((d) => Math.min(sharpest, d + 0.25))}
        />
      )}
      <CardRing count={q.cards} still={still} />
      <Systems count={q.tiles} shadows={q.shadows} taps={q.taps} still={still} />
      {still && <RedrawOnChange />}
    </Canvas>
  );
}
