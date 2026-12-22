import type { System } from "@/data/portfolio";

/** A frame rendered from the live 3D system. The light theme flips it and keeps the highlighter's hue. */
export function SystemStill({ id, className = "" }: { id: System; className?: string }) {
  return <img src={`/systems/${id}.webp`} alt="" loading="lazy" className={`object-contain light:hue-rotate-180 light:invert ${className}`} />;
}
