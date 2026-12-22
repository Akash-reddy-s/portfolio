"use client";
import { useEffect, useState } from "react";
import { MOTION_OK } from "@/lib/gsap";

/** The highlighted word in the hero. Each new one is drawn over the last like a marker stroke. */
export function Builds({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!matchMedia(MOTION_OK).matches) return;
    const id = setInterval(() => setI((n) => n + 1), 2400);
    return () => clearInterval(id);
  }, []);
  const now = i % items.length;
  const before = i > 0 ? (i - 1) % items.length : -1;
  return (
    <span className="mt-[0.14em] grid justify-items-start">
      <span className="sr-only">{items.join(", ")}</span>
      {items.map((item, n) => (
        <span key={item} aria-hidden data-build={n === now ? "in" : n === before ? "out" : ""} className="build col-start-1 row-start-1 bg-mark px-[0.16em] pb-[0.08em] text-mark-ink">
          <span className="inline-block">{item}</span>
        </span>
      ))}
    </span>
  );
}
