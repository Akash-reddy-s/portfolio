import type { System } from "@/data/portfolio";

/** A frame rendered from the live 3D system, one per theme. Only the visible one is downloaded. */
export function SystemStill({ id, className = "" }: { id: System; className?: string }) {
  return (
    <>
      <img src={`/systems/${id}.webp`} alt="" loading="lazy" className={`object-contain light:hidden ${className}`} />
      <img src={`/systems/${id}-light.webp`} alt="" loading="lazy" className={`hidden object-contain light:block ${className}`} />
    </>
  );
}
