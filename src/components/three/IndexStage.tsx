"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SystemStill } from "@/components/sections/SystemStill";
import { projects } from "@/data/portfolio";
import { activeScene, chapter } from "@/lib/stage";

const IndexCanvas = dynamic(() => import("./IndexCanvas"), { ssr: false });

type Tier = "high" | "low" | "none";

function detectTier(): Tier {
  const probe = (options?: WebGLContextAttributes) => {
    const gl = document.createElement("canvas").getContext("webgl2", options);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  };
  if (!probe()) return "none";
  const slowGpu = !probe({ failIfMajorPerformanceCaveat: true }); // software rendering
  return slowGpu || matchMedia("(pointer: coarse)").matches || navigator.hardwareConcurrency <= 4 ? "low" : "high";
}

/** One fixed canvas behind the page. Hero and Contact are transparent windows onto it. */
export function IndexStage() {
  const [config, setConfig] = useState<{ tier: Tier; still: boolean } | null>(null);
  const active = activeScene.use();
  const current = chapter.use();
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setConfig({ tier: detectTier(), still: reduced.matches });
    update();
    reduced.addEventListener("change", update);
    return () => reduced.removeEventListener("change", update);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
      {config && config.tier !== "none" && <IndexCanvas key={String(config.still)} low={config.tier === "low"} still={config.still} />}
      {config?.tier === "none" && active === "work" && (
        <div className="absolute inset-x-0 top-0 h-1/2 lg:inset-y-0 lg:left-auto lg:h-full lg:w-[56%]">
          {projects.map((p, i) => (
            <SystemStill key={p.id} id={p.id} className={`absolute inset-0 size-full transition-opacity duration-500 ${current === i + 1 ? "" : "opacity-0"}`} />
          ))}
        </div>
      )}
      {config?.tier === "none" && active === "hero" && (
        <>
          <img src="/ring-dark.webp" alt="" className="size-full object-cover light:hidden" />
          <img src="/ring-light.webp" alt="" className="hidden size-full object-cover light:block" />
        </>
      )}
    </div>
  );
}
