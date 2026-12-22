import { RevealGroup, RevealLines } from "@/components/motion/Reveal";
import { Marquee } from "@/components/motion/Marquee";
import { Tilt } from "@/components/motion/Tilt";
import { about, certifications, education, profile, projects } from "@/data/portfolio";
import { Clock, MonthsInIndustry } from "./Status";

export function About() {
  const facts = [
    { value: <MonthsInIndustry />, label: `months in industry since ${profile.industrySince.label}` },
    { value: education.cgpa, label: `CGPA out of ${education.scale}, ${education.school}` },
    { value: projects.length, label: "projects across AI, security and full-stack" },
    { value: certifications.length, label: "certifications in AI, cloud and full-stack" },
  ];
  return (
    <>
      <section id="about" className="section">
        <div className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="meta mb-6">02 / About</p>
            <RevealLines as="h2" className="title max-w-[12ch]">
              {about.title}
            </RevealLines>
            <RevealLines className="mt-12 text-[clamp(1.375rem,2.2vw,2.125rem)] font-medium leading-[1.28] tracking-[-0.02em] md:mt-20">{about.lead}</RevealLines>
          </div>

          <div className="max-w-md lg:col-span-4 lg:col-start-9 lg:max-w-none">
            <Tilt className="border border-line">
              <img src="/akash.webp" width={877} height={877} loading="lazy" alt="Portrait of Akash S in a charcoal blazer" className="aspect-[4/5] w-full object-cover grayscale contrast-110 transition-[filter] duration-700 hover:grayscale-0 hover:contrast-100" />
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

        <RevealGroup className="mt-20 grid gap-x-12 gap-y-10 md:mt-28 md:grid-cols-3">
          {about.principles.map((p) => (
            <div key={p.title} className="border-t border-line-strong pt-6">
              <h3 className="font-sans text-xl font-medium leading-snug tracking-tight">{p.title}</h3>
              <p className="mt-3 text-dim">{p.body}</p>
            </div>
          ))}
        </RevealGroup>

        <RevealGroup as="dl" className="mt-20 grid grid-cols-2 gap-x-8 gap-y-12 md:mt-32 lg:grid-cols-4">
          {facts.map((f) => (
            <div key={f.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-3 max-w-[24ch] text-dim">{f.label}</dt>
              <dd className="font-display text-[clamp(3.5rem,7.5vw,8rem)] font-bold leading-none tracking-[-0.05em]">{f.value}</dd>
            </div>
          ))}
        </RevealGroup>
        <RevealLines className="mt-20 max-w-3xl text-[clamp(1.25rem,1.7vw,1.625rem)] leading-snug md:ml-auto md:mt-28">{about.offDuty}</RevealLines>
      </section>
      <Marquee items={["Read", "Split", "Embed", "Retrieve", "Cite", "Ship"]} />
    </>
  );
}
