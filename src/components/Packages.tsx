"use client";

import { Check } from "@phosphor-icons/react";
import Image from "next/image";
import { motion } from "motion/react";
import { homeProjects, site, type Site } from "@/content";
import { Cover } from "./Cover";
import { useStill } from "./use-still";

type Package = Site["packages"]["items"][number];

const reels = homeProjects.filter((project) => project.aspect < 0.9);
/** The cards stand like a podium: the larger the package, the taller its metal. */
const heights = { bronze: "lg:h-[17rem]", silver: "lg:h-[20.5rem]", gold: "lg:h-[24rem]" };

/** The dark part of the page ends in a curve. Under it stand the packages in bronze, silver and gold. */
export function Packages() {
  const { title, intro, items } = site.packages;
  return (
    <section id="packages" data-section="packages" className="paper relative">
      <div data-light="" className="absolute inset-x-0 bottom-0 top-[7vw]" />
      <svg aria-hidden="true" viewBox="0 0 100 10" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-[7vw] w-full text-bg">
        <path d="M0 0H100V1Q50 17 0 1Z" fill="var(--night)" />
      </svg>
      <div className="wrap relative pb-24 pt-[max(12vw,8rem)] md:pb-36">
        <Cover as="h2" className="title max-w-[11ch]">{title}</Cover>
        <Cover className="mt-5 max-w-[40ch] text-lg leading-snug text-muted">{intro}</Cover>
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:-mt-10 lg:grid-cols-4 lg:items-end">
          {items.map((item, index) => <Card key={item.name} item={item} index={index} />)}
        </div>
      </div>
    </section>
  );
}

function Card({ item, index }: { item: Package; index: number }) {
  const still = useStill();
  const { name, metal, text, includes, reels: count = 0 } = item;
  return (
    <motion.article
      initial={false}
      whileInView={still ? undefined : { y: [90 + index * 45, 0] }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay: index * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="package flex flex-col overflow-hidden rounded-card bg-[var(--night)] text-[#f1f2f0]"
    >
      <div data-metal={metal} className={`flex flex-col justify-between gap-8 p-5 ${metal ? `metal min-h-56 ${heights[metal]}` : "border-b border-white/15 lg:h-[13.5rem]"}`}>
        <h3 className="display relative text-[clamp(2.5rem,3.6vw,3.9rem)]">{name}</h3>
        {metal ? <Strip count={count} /> : null}
      </div>
      <div className="flex grow flex-col p-5">
        <p className="min-h-[2lh] leading-snug">{text}</p>
        <a href="#contact" onClick={() => choose(name)} className={`button mt-5 w-full justify-center ${metal ? "bg-[#f1f2f0] text-[#090a0b]" : "border border-white/40"}`}>Choose {name}</a>
        <ul className="mt-6 grid gap-2.5 pb-1 text-lg">
          {includes.map((line) => (
            <li key={line} className="flex items-start gap-3"><Check size={20} weight="bold" aria-hidden="true" className="mt-1 shrink-0" />{line}</li>
          ))}
        </ul>
      </div>
    </motion.article>
  );
}

/** One small picture for every reel in the package. */
function Strip({ count }: { count: number }) {
  return (
    <div aria-hidden="true" className="relative grid grid-cols-6 gap-1.5">
      {Array.from({ length: count }, (_, index) => {
        const project = reels[index % reels.length];
        return <span key={index} className="relative aspect-9/16 overflow-hidden rounded-[4px] bg-black"><Image src={project.poster} alt="" fill sizes="64px" className="object-cover" /></span>;
      })}
    </div>
  );
}

/** Fills in the package on the contact form, so nobody has to pick it twice. */
function choose(name: string) {
  const field = document.querySelector<HTMLSelectElement>('#contact select[name="service"]');
  if (field) field.value = `${name} package`;
}
