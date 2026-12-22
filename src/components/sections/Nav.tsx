"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ScrambleLink } from "@/components/motion/Scramble";
import { lenis } from "@/components/motion/SmoothScroll";
import { profile } from "@/data/portfolio";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";

const links = ["About", "Work", "Experience", "Arsenal", "Contact"];

function toggleTheme() {
  const html = document.documentElement;
  const apply = () => {
    const light = html.dataset.theme !== "light";
    html.dataset.theme = light ? "light" : "";
    try {
      localStorage.theme = light ? "light" : "dark";
    } catch {} // private mode: the choice just isn't remembered
  };
  if (document.startViewTransition) document.startViewTransition(apply);
  else apply();
}

export function Nav() {
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);

  useGSAP(() => {
    ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => {
        setHidden(self.direction === 1 && self.scroll() > 200);
        setSolid(self.scroll() > innerHeight * 1.5);
      },
    });
  });

  useEffect(() => {
    if (!menu) return;
    lenis?.stop();
    const close = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    addEventListener("keydown", close);
    return () => {
      lenis?.start();
      removeEventListener("keydown", close);
    };
  }, [menu]);

  const theme = (
    <button type="button" onClick={toggleTheme} className="min-h-11 px-1 hover:text-ink">
      <span className="light:hidden">Light mode</span>
      <span className="hidden light:inline">Dark mode</span>
    </button>
  );

  return (
    <header
      onFocus={() => setHidden(false)}
      className={`fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-out-expo ${hidden && !menu ? "-translate-y-full" : ""}`}
    >
      <div className={`absolute inset-0 -z-10 border-b border-line bg-bg transition-opacity duration-300 ${solid && !menu ? "opacity-100" : "opacity-0"}`} />
      <nav aria-label="Main" className="meta relative z-10 flex min-h-16 items-center justify-between px-(--gutter)">
        <a href="#hero" className="font-display text-xl font-bold tracking-tight text-ink">
          {profile.name}
        </a>
        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <ScrambleLink key={l} label={l} href={`#${l.toLowerCase()}`} className="inline-flex min-h-11 items-center hover:text-ink" />
          ))}
        </div>
        <div className="flex items-center gap-4">
          {theme}
          <button type="button" aria-expanded={menu} aria-controls="menu" onClick={() => setMenu(!menu)} className="min-h-11 px-1 text-ink md:hidden">
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </nav>
      <AnimatePresence>
        {menu && (
          <motion.div
            id="menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-x-0 top-0 flex h-dvh flex-col justify-end gap-1 bg-bg px-(--gutter) pb-10 md:hidden"
          >
            {links.map((l, i) => (
              <motion.a
                key={l}
                href={`#${l.toLowerCase()}`}
                onClick={() => {
                  lenis?.start(); // the anchor scroll begins before the effect cleanup runs
                  setMenu(false);
                }}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1, transition: { delay: 0.12 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] } }}
                className="font-display text-5xl font-bold leading-[1.2] tracking-tight"
              >
                {l}
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
