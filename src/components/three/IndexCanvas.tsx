"use client";
import { PerformanceMonitor } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useState } from "react";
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

export default function IndexCanvas({ low, still }: { low: boolean; still: boolean }) {
  const active = activeScene.use();
  const [maxDpr, setMaxDpr] = useState(low ? 1.25 : 2);
  return (
    <Canvas
      dpr={[Math.min(1, maxDpr), maxDpr]}
      frameloop={active === null ? "never" : still ? "demand" : "always"}
      camera={{ position: [0, 0, 9], fov: 32, near: 0.05, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ visibility: active ? "visible" : "hidden" }}
    >
      <PerformanceMonitor onDecline={() => setMaxDpr((d) => Math.max(0.7, d * 0.75))} />
      <CardRing count={low ? 84 : 132} still={still} />
      <Systems count={low ? 1500 : 2400} still={still} />
      {still && <RedrawOnChange />}
    </Canvas>
  );
}
