"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import { lenis } from "@/components/motion/SmoothScroll";
import type { Project } from "@/data/portfolio";
import { SystemStill } from "./SystemStill";

export function ProjectLinks({ links }: { links: Project["links"] }) {
  if (!links?.live && !links?.github) return null;
  return (
    <>
      {links.live && <a href={links.live} target="_blank" rel="noreferrer" className="btn" data-cursor="Open">Live site</a>}
      {links.github && <a href={links.github} target="_blank" rel="noreferrer" className="btn" data-cursor="Open">GitHub</a>}
    </>
  );
}

const ease = [0.16, 1, 0.3, 1] as const;

/** Case-study drawer on a native modal dialog, which supplies the focus trap, Escape and inert page. */
export function CaseStudy({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!project) return;
    dialog.current!.showModal();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [project]);

  return (
    <dialog
      ref={dialog}
      aria-label={project?.title}
      onCancel={(e) => {
        e.preventDefault(); // let the exit animation finish first
        onClose();
      }}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-ink backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => dialog.current?.close()}>
        {project && (
          <motion.div key={project.id} className="absolute inset-0">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }} onClick={onClose} data-cursor="Close" className="absolute inset-0 bg-black/70" />
            <motion.article
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.75, ease }}
              data-lenis-prevent
              className="absolute inset-y-0 right-0 w-full overflow-y-auto overscroll-contain border-l border-line bg-bg px-(--gutter) pb-16 md:w-[min(56rem,82vw)] md:px-14"
            >
              <div className="meta sticky top-0 z-10 -mx-1 flex min-h-16 items-center justify-between bg-bg px-1">
                <span>Case study, {project.year}</span>
                <button type="button" onClick={onClose} className="min-h-11 px-2 text-ink">
                  Close
                </button>
              </div>
              <h2 className="mt-8 text-[clamp(2.25rem,4.6vw,4.25rem)]">{project.title}</h2>
              <p className="mt-6 max-w-2xl text-[clamp(1.25rem,1.7vw,1.5rem)] leading-snug">{project.summary}</p>
              <motion.div initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} transition={{ duration: 1.1, delay: 0.25, ease }} className="mt-10 border border-line bg-raise">
                <SystemStill id={project.id} className="aspect-[16/10] w-full p-4 md:p-8" />
              </motion.div>

              <h3 className="mt-14 text-2xl">Architecture</h3>
              <ol className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
                {project.flow.map((s, i) => (
                  <motion.li key={s.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.1 * i, ease }} className="relative pt-4">
                    <motion.span aria-hidden initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.9, delay: 0.15 + 0.18 * i, ease }} className="absolute inset-x-0 top-0 h-0.5 origin-left bg-mark outline outline-line" />
                    <strong className="font-medium">{s.name}</strong>
                    <p className="text-dim">{s.detail}</p>
                  </motion.li>
                ))}
              </ol>

              <h3 className="mt-14 text-2xl">What I built</h3>
              <ul className="mt-6 grid max-w-2xl gap-4">
                {project.points.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>

              <h3 className="mt-14 text-2xl">Outcome</h3>
              <p className="mt-6 text-lg leading-relaxed">
                <span className="box-decoration-clone bg-mark px-1.5 py-0.5 text-mark-ink">{project.outcome}</span>
              </p>
              <p className="meta mt-14">{project.stack.join(", ")}</p>
              <div className="mt-8 flex flex-wrap gap-3 empty:hidden">
                <ProjectLinks links={project.links} />
              </div>
            </motion.article>
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
