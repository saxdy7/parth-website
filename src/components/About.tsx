import Image from "next/image";
import { site } from "@/content";

export function About() {
  const { title, paragraphs, portrait, facts, tools } = site.about;
  return (
    <section id="about" data-section="about" data-shot="empty" className="wrap relative py-32 md:pb-24 md:pt-48">
      {/* The words light up one after the other as they are reached. */}
      <h2 className="statement max-w-[15ch] text-[clamp(2.8rem,8.4vw,9rem)] font-semibold leading-[0.95] tracking-[-0.05em] [font-stretch:122%]">
        {title.split(" ").map((word, index) => (
          <span key={index}>{word} </span>
        ))}
      </h2>
      <div className="mt-20 grid gap-14 md:mt-32 md:grid-cols-12 md:gap-8">
        <div className="flex flex-col justify-between gap-14 md:col-span-6">
          <div className="space-y-5">
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="reveal max-w-[46ch] text-lg leading-relaxed text-text/90 md:text-xl md:leading-relaxed">
                {paragraph}
              </p>
            ))}
            <ul className="reveal flex flex-wrap gap-x-6 gap-y-4 pt-5" aria-label="Tools">
              {tools.map((tool) => (
                <li key={tool.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- small logos, nothing to optimise */}
                  <img src={tool.logo} alt={tool.name} title={tool.name} width={40} height={40} loading="lazy" className="size-10 object-contain" />
                </li>
              ))}
            </ul>
          </div>
          <dl className="grid gap-8 sm:grid-cols-3 sm:gap-6">
            {facts.map((fact) => (
              <div key={fact.label} className="reveal flex flex-col-reverse justify-end gap-2">
                <dt className="max-w-[20ch] text-[0.9375rem] leading-snug text-muted">{fact.label}</dt>
                <dd className="whitespace-nowrap text-[clamp(2.25rem,3.4vw,3.5rem)] font-semibold leading-none tracking-[-0.045em] [font-stretch:114%]">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="reveal relative aspect-4/5 overflow-hidden rounded-card bg-surface md:col-span-5 md:col-start-8">
          <Image src={portrait.src} alt={portrait.alt} fill sizes="(max-width: 768px) 92vw, 38vw" className="settles object-cover object-[60%_30%]" />
        </div>
      </div>
    </section>
  );
}
