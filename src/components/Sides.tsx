"use client";

import { ArrowRight } from "@phosphor-icons/react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { site, type Side } from "@/content";
import { Cover } from "./Cover";
import { Finished } from "./Finished";
import { Script } from "./Script";
import { useStill } from "./use-still";

/** Raw and finished look at each other. Between them are the two ways to go on. */
export function Sides() {
  const { raw, finished, word } = site.sides;
  const { portrait } = site.hero;
  const box = useRef<HTMLElement>(null);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "center center"] });
  const left = useTransform(scrollYProgress, (value) => (still ? "0%" : `${(value - 1) * 45}%`));
  const right = useTransform(scrollYProgress, (value) => (still ? "0%" : `${(1 - value) * 45}%`));
  return (
    <section ref={box} id="sides" data-section="sides" className="paper relative overflow-hidden">
      <div data-light="" className="absolute inset-0" />
      <div className="relative grid items-center md:min-h-dvh max-md:pb-[86vw] max-md:pt-14">
        <motion.div style={{ x: left }} className="absolute bottom-0 left-0 h-[84%] max-md:h-auto max-md:w-[88vw]">
          <Image src={portrait.src} alt="" width={860} height={Math.round(860 / portrait.aspect)} sizes="60vw" className="side-raw h-full w-auto max-w-none -translate-x-[37%] max-md:w-full max-md:-translate-x-[34%]" />
        </motion.div>
        <motion.div style={{ x: right }} className="absolute bottom-0 right-0 h-[84%] max-md:h-auto max-md:w-[88vw]">
          <Finished sizes="60vw" className="h-full translate-x-[37%] -scale-x-100 max-md:h-auto max-md:w-full max-md:translate-x-[34%]" />
        </motion.div>
        <div className="relative z-10 mx-auto grid max-md:px-5 grid-cols-2 gap-5 md:gap-12">
          <Way side={raw} className="items-end text-right" />
          <Way side={finished} className="items-start text-left" word={word} />
        </div>
      </div>
    </section>
  );
}

function Way({ side, word, className }: { side: Side; word?: string; className: string }) {
  const onHome = usePathname() === "/";
  return (
    <a href={onHome && side.href.startsWith("/#") ? side.href.slice(1) : side.href} className={`group relative flex flex-col ${className}`}>
      {word && <Script delay={0.7} className="absolute -left-[4%] -top-[12%] -rotate-12 text-[clamp(6rem,11vw,13rem)] text-accent">{word}</Script>}
      <Cover as="h2" className="display w-min text-[clamp(2.1rem,4.2vw,5rem)]">{side.title}</Cover>
      <p className="relative mt-4 max-w-[22ch] leading-snug">{side.text}</p>
      <span className="button button-solid relative mt-5 w-12 px-0 transition-transform group-hover:translate-x-1.5"><ArrowRight size={20} weight="bold" /></span>
    </a>
  );
}
