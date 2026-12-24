"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/content";
import { Cover } from "./Cover";
import { Uncover } from "./Uncover";
import { useStill } from "./use-still";

/** One big sentence, then who is behind it: the portrait on one side, name, story and facts on the other. */
export function About() {
  const { title, paragraphs, facts } = site.about;
  return (
    <section id="about" data-section="about" className="relative bg-bg">
      <div className="grid min-h-dvh place-items-center px-5 pb-40 pt-32 text-center">
        <Cover as="h2" className="display max-w-[16ch] text-[clamp(3rem,8.4vw,10rem)] text-balance">{title}</Cover>
      </div>
      <div className="paper about-panel relative">
        <div data-light="" className="absolute inset-0" />
        <div className="wrap relative grid gap-x-8 gap-y-12 pb-20 pt-6 md:grid-cols-12 md:pb-10 md:pt-0">
          <Portrait />
          <div className="md:col-span-6 md:col-start-7">
            <div className="flex flex-col justify-center gap-6 md:min-h-dvh md:gap-8 md:py-24">
              <Cover as="h3" className="display text-[clamp(2.75rem,5.6vw,6.5rem)]">{site.name}</Cover>
              <Cover className="max-w-[30ch] text-[clamp(1.3rem,2vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.02em]">{paragraphs[0]}</Cover>
              <Cover className="max-w-[46ch] text-[1.0625rem] leading-relaxed text-muted">{paragraphs[1]}</Cover>
            </div>
            <dl className="mt-12 md:mt-0 md:pb-24">
              {facts.map((fact) => (
                <div key={fact.label} className="about-fact">
                  <dt className="order-2 pb-1 text-lg leading-snug md:text-xl md:leading-snug">{fact.label}</dt>
                  <dd className="display whitespace-nowrap text-[clamp(3.5rem,8vw,9rem)]"><Cover as="span" className="inline-block">{fact.value}</Cover></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The photo stays beside the text. It starts as raw grey footage, and scrolling pulls the finished colours over it. */
function Portrait() {
  const { portrait } = site.about;
  const box = useRef<HTMLDivElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.45", "end end"] });
  const raw = useTransform(scrollYProgress, (value) => (still ? 0 : 100 - Math.min(1, value / 0.8) * 100));
  const clip = useTransform(raw, (value) => `inset(0 0 ${value}% 0)`);
  const line = useTransform(raw, (value) => `${100 - value}%`);
  const picture = "object-cover object-[60%_35%]";
  const sizes = "(max-width: 768px) 92vw, 44vw";
  return (
    <div ref={box} className="md:col-span-5">
      <div className="md:sticky md:top-20">
        <Uncover className="aspect-4/5 md:aspect-auto md:h-[calc(100dvh-7rem)]">
          <Image src={portrait.src} alt={portrait.alt} fill sizes={sizes} className={`${picture} contrast-75 grayscale`} />
          <motion.div style={{ clipPath: clip }} className="absolute inset-0">
            <Image src={portrait.src} alt="" fill sizes={sizes} className={picture} />
          </motion.div>
          <motion.span aria-hidden="true" style={{ top: line }} className="absolute inset-x-0 h-1 -translate-y-1/2 bg-accent" />
        </Uncover>
      </div>
    </div>
  );
}
