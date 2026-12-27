"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { projects, site, type Site } from "@/content";
import { Cover } from "./Cover";
import { Loop } from "./Loop";
import { useStill } from "./use-still";

const tones = ["bg-accent text-on-accent", "bg-paper text-bg", "bg-surface text-text"];

/** Large cards that lie down on each other like a deck. */
export function Services() {
  const { title, items } = site.services;
  const list = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 80px", "end end"] });
  return (
    <section id="services" data-section="services" className="relative bg-bg pb-24 md:pb-32">
      <div className="wrap pb-10 pt-14 md:pb-20 md:pt-40">
        <Cover as="h2" className="display text-[clamp(3rem,10vw,12rem)] text-balance">{title}</Cover>
      </div>
      <ol ref={list} className="grid gap-[45vh] md:gap-[12vh] px-[clamp(0.75rem,1.4vw,1.5rem)]">
        {items.map((item, index) => <Service key={item.name} item={item} index={index} count={items.length} progress={scrollYProgress} />)}
      </ol>
    </section>
  );
}

function Service({ item, index, count, progress }: { item: Site["services"]["items"][number]; index: number; count: number; progress: MotionValue<number> }) {
  const film = projects.find((project) => project.slug === item.film)!;
  const still = useStill();
  // Every card that lands on top makes this one a little smaller.
  const covered = (value: number) => (still ? 0 : Math.max(0, value * (count - 1) - index));
  const scale = useTransform(progress, (value) => 1 - covered(value) * 0.028);
  const drift = useTransform(progress, (value) => (still ? "0%" : `${Math.min(1, Math.max(-1, value * (count - 1) - index)) * -7}%`));
  return (
    <li className="sticky [--edge:1.25rem] md:[--edge:5rem]" style={{ top: `calc(var(--edge) + ${index * 0.7}rem)` }}>
      <motion.article style={{ scale }} className={`grid h-[calc(100dvh-6rem)] md:h-[calc(100dvh-9.5rem)] min-h-[33rem] origin-top overflow-hidden rounded-card max-md:grid-rows-[1fr_auto] md:grid-cols-[1fr_minmax(0,38%)] ${tones[index % tones.length]}`}>
        <div className="relative overflow-hidden md:order-2">
          <motion.div style={{ y: drift }} className="absolute inset-x-0 -inset-y-[8%]"><Loop project={film} sizes="(max-width: 768px) 96vw, 38vw" /></motion.div>
        </div>
        <div className="flex flex-col justify-between gap-4 p-5 md:gap-6 md:p-10">
          <h3 className="display text-[clamp(2.4rem,7.2vw,8.5rem)] text-balance">{item.name}</h3>
          <div className="grid gap-5 md:grid-cols-2 md:items-end md:gap-10">
            <p className="max-w-[34ch] text-[1.0625rem] leading-snug md:text-xl md:leading-snug">{item.text}</p>
            <ul className="grid gap-x-6 gap-y-1 font-semibold max-md:grid-cols-2 max-md:text-[0.9375rem] max-md:leading-snug md:text-lg">
              {item.includes.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
        </div>
      </motion.article>
    </li>
  );
}
