import Image from "next/image";
import { site } from "@/content";

export function About() {
  const { title, paragraphs, portrait, facts, tools } = site.about;
  return (
    <section id="about" data-section="about" className="wrap py-24 md:py-36">
      <div className="grid items-end gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
        <div className="reveal relative aspect-4/5 overflow-hidden rounded-card bg-surface">
          <Image src={portrait.src} alt={portrait.alt} fill sizes="(max-width: 768px) 92vw, 38vw" className="object-cover object-[60%_30%]" />
        </div>
        <div>
          <h2 className="title reveal">{title}</h2>
          <div className="mt-6 space-y-4">
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="lead reveal max-w-[56ch]">
                {paragraph}
              </p>
            ))}
          </div>
          <ul className="reveal mt-8 flex flex-wrap gap-x-7 gap-y-4" aria-label="Tools">
            {tools.map((tool) => (
              <li key={tool.name}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small logos, nothing to optimise */}
                <img src={tool.logo} alt={tool.name} title={tool.name} width={40} height={40} loading="lazy" className="size-10 object-contain" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <dl className="mt-16 grid gap-8 sm:grid-cols-3 md:mt-24">
        {facts.map((fact) => (
          <div key={fact.label} className="reveal flex flex-col-reverse justify-end gap-1">
            <dt className="max-w-[24ch] text-muted">{fact.label}</dt>
            <dd className="text-5xl font-[650] tracking-[-0.04em] [font-stretch:116%] md:text-7xl">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
