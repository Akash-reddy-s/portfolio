import { Blades } from "@/components/motion/Blades";
import { Digits } from "@/components/motion/Digits";
import { Marquee } from "@/components/motion/Marquee";
import { RevealGroup, RevealLines, ScrubText } from "@/components/motion/Reveal";
import { Tilt } from "@/components/motion/Tilt";
import { about, certifications, education, profile, projects } from "@/data/portfolio";
import { OffDuty } from "./OffDuty";
import { Clock, MonthsSince } from "./Status";
import { vignettes } from "./Vignettes";

export function About() {
  const facts = [
    { value: <MonthsSince {...profile.industrySince} />, label: `months in industry since ${profile.industrySince.label}` },
    { value: <Digits value={education.cgpa} />, label: `CGPA out of ${education.scale}, ${education.school}` },
    { value: <Digits value={String(projects.length)} />, label: "projects across AI, security and full-stack" },
    { value: <Digits value={String(certifications.length)} />, label: "certifications in AI, cloud and full-stack" },
  ];
  return (
    <>
      <section id="about" className="section overflow-clip">
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="meta mb-6">02 / About</p>
            <RevealLines as="h2" className="title max-w-[12ch]">
              {about.title}
            </RevealLines>
            <ScrubText className="mt-12 text-[clamp(1.5rem,2.5vw,2.5rem)] font-medium leading-[1.25] tracking-[-0.025em] md:mt-20">{about.lead}</ScrubText>
          </div>

          <div className="max-w-md lg:col-span-4 lg:col-start-9 lg:max-w-none">
            <Tilt>
              <Blades src="/akash.webp" alt="Portrait of Akash S in a charcoal blazer" className="aspect-[4/5] w-full" />
            </Tilt>
            <dl className="meta mt-4 flex justify-between gap-4">
              <div>
                <dt>Now</dt>
                <dd className="text-ink">
                  {profile.role}, {profile.employer}
                </dd>
              </div>
              <div className="whitespace-nowrap text-right">
                <dt>Time in India</dt>
                <dd className="text-ink">
                  <Clock />
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <RevealGroup className="mt-24 grid gap-x-12 gap-y-16 md:mt-36 md:grid-cols-3">
          {about.principles.map((p, i) => {
            const Vignette = vignettes[i];
            return (
              <div key={p.title}>
                <div aria-hidden className="grid h-44 items-center border-t border-line-strong">
                  <Vignette />
                </div>
                <h3 className="mt-4 text-[clamp(1.375rem,1.9vw,1.875rem)] font-semibold leading-tight">{p.title}</h3>
                <p className="mt-3 text-dim">{p.body}</p>
              </div>
            );
          })}
        </RevealGroup>

        <dl className="mt-24 grid grid-cols-2 gap-x-8 gap-y-12 md:mt-36 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-3 max-w-[24ch] text-dim">{f.label}</dt>
              <dd className="font-display text-[clamp(3.75rem,9vw,10rem)] font-bold leading-none tracking-[-0.05em]">{f.value}</dd>
            </div>
          ))}
        </dl>
        <OffDuty text={about.offDuty} />
      </section>
      <Marquee rows={[["Python", "React.js", "LangChain", "PostgreSQL", "Flask"], ["Test it", "Build it", "Ship it", "Cite it", "Repeat"]]} />
    </>
  );
}
