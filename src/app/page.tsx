import { Cursor } from "@/components/motion/Cursor";
import { Preloader } from "@/components/motion/Preloader";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { About } from "@/components/sections/About";
import { Arsenal } from "@/components/sections/Arsenal";
import { Contact } from "@/components/sections/Contact";
import { Experience } from "@/components/sections/Experience";
import { Hero } from "@/components/sections/Hero";
import { Nav } from "@/components/sections/Nav";
import { Work } from "@/components/sections/Work";
import { IndexStage } from "@/components/three/IndexStage";

export default function Page() {
  return (
    <SmoothScroll>
      <a href="#about" className="fixed left-4 top-4 z-[95] -translate-y-24 bg-ink px-4 py-3 text-bg focus:translate-y-0">
        Skip to content
      </a>
      <Preloader />
      <Nav />
      <IndexStage />
      <main>
        <Hero />
        <About />
        <Work />
        <Experience />
        <Arsenal />
        <Contact />
      </main>
      <div className="grain" aria-hidden />
      <Cursor />
    </SmoothScroll>
  );
}
