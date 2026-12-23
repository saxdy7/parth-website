"use client";

import { Check } from "@phosphor-icons/react";
import Image from "next/image";
import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { projects, site } from "@/content";
import { Cover } from "./Cover";
import { Uncover } from "./Uncover";
import { useStill } from "./use-still";

/** The dark part of the page ends in a curve. The featured package stands among loose pictures. */
export function Packages() {
  const { title, intro, films, items } = site.packages;
  const lead = items.find((item) => item.featured) ?? items[0];
  const rest = items.filter((item) => item !== lead);
  const box = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  return (
    <section ref={box} id="packages" data-section="packages" className="paper relative">
      <div data-light="" className="absolute inset-x-0 bottom-0 top-[7vw]" />
      <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[7vw] w-full text-bg">
        <path d="M0 0H100V1Q50 17 0 1Z" fill="var(--night)" />
      </svg>
      <div className="wrap relative grid gap-x-8 gap-y-14 pb-20 pt-[max(12vw,8rem)] md:grid-cols-12 md:pb-28">
        <div className="flex flex-col justify-center md:col-span-5">
          <Cover as="h2" className="title">{title}</Cover>
          <Cover className="mt-5 max-w-[36ch] text-lg leading-snug text-muted">{intro}</Cover>
          <article className="mt-12">
            <h3 className="strong text-[clamp(2.6rem,4.4vw,4.5rem)] uppercase leading-none tracking-[-0.03em]">{lead.name}</h3>
            <p className="mt-3 max-w-[36ch] text-lg leading-snug">{lead.text}</p>
            {lead.price && <p className="mt-3 text-xl font-semibold">{lead.price}</p>}
            <Includes lines={lead.includes} className="mt-6 sm:grid-cols-2" />
            <a href="#contact" className="button button-solid mt-8">{site.contactLabel}</a>
          </article>
        </div>
        <div className="relative max-md:h-[115vw] md:col-span-6 md:col-start-7 md:min-h-[54vw]">
          <Loose slug={films[0]} progress={scrollYProgress} speed={-0.05} className="left-[4%] top-0 h-[78%] w-[66%]" />
          <Loose slug={films[1]} progress={scrollYProgress} speed={-0.22} className="right-0 top-[24%] z-10 h-[34%] w-[36%] md:-right-[8%]" />
          <Loose slug={films[2]} progress={scrollYProgress} speed={0.16} className="bottom-0 left-[38%] z-10 h-[36%] w-[32%]" />
        </div>
      </div>
      <div className="wrap relative grid gap-x-8 gap-y-14 pb-24 md:grid-cols-12 md:pb-36">
        {rest.map((item, index) => (
          <article key={item.name} className={`md:col-span-5 ${index % 2 ? "md:col-start-7" : ""}`}>
            <h3 className="display text-[clamp(2rem,3.4vw,3.5rem)]">{item.name}</h3>
            <p className="mt-3 max-w-[36ch] text-lg leading-snug text-muted">{item.text}</p>
            {item.price && <p className="mt-3 text-xl font-semibold">{item.price}</p>}
            <Includes lines={item.includes} className="mt-5" />
          </article>
        ))}
      </div>
    </section>
  );
}

function Loose({ slug, progress, speed, className }: { slug: string; progress: MotionValue<number>; speed: number; className: string }) {
  const project = projects.find((item) => item.slug === slug)!;
  const still = useStill();
  const y = useTransform(progress, (value) => (still ? 0 : `${(value - 0.5) * speed * 200}%`));
  return (
    <motion.div style={{ y }} className={`absolute ${className}`}>
      <Uncover className="size-full"><Image src={project.poster} alt={`Still from ${project.title}`} fill sizes="(max-width: 768px) 60vw, 32vw" className="object-cover" /></Uncover>
    </motion.div>
  );
}

function Includes({ lines, className }: { lines: string[]; className: string }) {
  return (
    <ul className={`grid gap-x-8 gap-y-2.5 ${className}`}>
      {lines.map((line) => (
        <li key={line} className="flex items-start gap-3">
          <Check size={20} weight="bold" className="mt-0.5 shrink-0" />
          {line}
        </li>
      ))}
    </ul>
  );
}
