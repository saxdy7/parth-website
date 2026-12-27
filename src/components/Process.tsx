"use client";

import Image from "next/image";
import { motion, type MotionValue, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useRef, useState } from "react";
import { projects, site, type ProjectWithMedia } from "@/content";
import { between, clamp01 } from "@/scene/cue";
import { Cover } from "./Cover";
import { Loop } from "./Loop";
import { useStill } from "./use-still";

/** One shot goes through all four stages: loose pieces, a cut, colour, and every format. */
export function Process() {
  const { title, steps, film } = site.process;
  const project = projects.find((item) => item.slug === film)!;
  const section = useRef<HTMLElement>(null);
  const still = useStill();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => setActive(Math.min(steps.length - 1, Math.floor(clamp01(value) * steps.length))));

  return (
    <section ref={section} id="process" data-section="process" className="relative h-[340vh] md:h-[430vh] bg-bg motion-reduce:h-auto">
      <div className="wrap sticky top-0 grid h-dvh content-center gap-y-7 overflow-hidden pt-4 md:pt-16 motion-reduce:relative motion-reduce:h-auto motion-reduce:py-28 md:grid-cols-12 md:gap-x-10">
        <Cover as="h2" className="title md:col-span-12">{title}</Cover>
        <div className="max-md:px-2 md:order-2 md:col-span-7"><Shot project={project} progress={scrollYProgress} done={still} /></div>
        <ol className="self-center md:order-1 md:col-span-5">
          {steps.map((step, index) => (
            <li key={step.name} aria-current={index === active ? "step" : undefined} data-open={index === active || still || undefined} className="stage-row">
              <h3 className="display text-[clamp(1.9rem,4.5vw,5.25rem)]">{step.name}</h3>
              <div className="stage-text"><p className="max-w-[36ch] pb-2 pt-2 text-[1.0625rem] leading-snug md:pb-4 md:pt-3 md:text-lg md:leading-snug">{step.text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Where the loose pieces lie before the first cut, in percent of the frame. */
const loose = [
  { x: -3, y: -2, turn: -7 },
  { x: -1.5, y: 13, turn: 5 },
  { x: 2, y: -1, turn: 4 },
  { x: 2, y: 15, turn: -6 },
];

function Shot({ project, progress, done }: { project: ProjectWithMedia; progress: MotionValue<number>; done: boolean }) {
  const cut = (value: number) => (done ? 1 : between(value, 0.16, 0.36));
  const colour = (value: number) => (done ? 1 : between(value, 0.46, 0.66));
  const formats = (value: number) => (done ? 1 : between(value, 0.75, 0.92));

  // The film starts to run once it has its colour. Until then both layers show the same frame.
  const [running, setRunning] = useState(false);
  useMotionValueEvent(progress, "change", (value) => setRunning(value > 0.67));

  const scale = useTransform(progress, (value) => 1 - formats(value) * 0.36);
  const graded = useTransform(progress, (value) => `inset(0 ${(1 - colour(value)) * 100}% 0 0)`);
  const playhead = useTransform(progress, (value) => `${colour(value) * 100}%`);
  const playheadShown = useTransform(progress, (value) => (colour(value) > 0 && colour(value) < 1 ? 1 : 0));
  const opened = useTransform(progress, (value) => `inset(${(1 - formats(value)) * 50}% round var(--radius))`);
  return (
    <div className="relative aspect-video w-full" aria-hidden="true">
      <motion.div style={{ scale }} className="absolute inset-0 origin-top-left">
        {loose.map((place, index) => <Piece key={index} project={project} index={index} place={place} progress={progress} cut={cut} />)}
        <motion.div style={{ clipPath: graded }} className="absolute inset-0 overflow-hidden rounded-card"><Loop project={project} sizes="60vw" play={running} /></motion.div>
        <motion.div style={{ x: playhead, opacity: playheadShown }} className="absolute -inset-y-3 inset-x-0"><span className="block h-full w-1 -translate-x-1/2 bg-accent" /></motion.div>
      </motion.div>
      {/* 9:16 on the right; 4:3, 4:5 and 1:1 in a row as wide as the large one */}
      {["right-0 top-0 h-full aspect-9/16", "bottom-0 left-0 h-[33%] aspect-4/3", "bottom-0 left-[27.7%] h-[33%] aspect-4/5", "bottom-0 left-[45.45%] h-[33%] aspect-square"].map((place) => (
        <motion.div key={place} style={{ clipPath: opened }} className={`absolute ${place}`}><Loop project={project} sizes="20vw" play={running} /></motion.div>
      ))}
    </div>
  );
}

type PieceProps = { project: ProjectWithMedia; index: number; place: (typeof loose)[number]; progress: MotionValue<number>; cut: (value: number) => number };

/** A quarter of the picture, still ungraded. Together the four make the whole frame. */
function Piece({ project, index, place, progress, cut }: PieceProps) {
  const apart = (value: number) => 1 - cut(value);
  const x = useTransform(progress, (value) => `${place.x * apart(value) * (1.25 - value * 2)}%`);
  const y = useTransform(progress, (value) => `${place.y * apart(value) * (1.25 - value * 2)}%`);
  const rotate = useTransform(progress, (value) => place.turn * apart(value));
  // A hair wider than a quarter, so no gap shows between the joined pieces.
  const clipPath = useTransform(progress, (value) => `inset(0 ${Math.max(0, 74.9 - index * 25)}% 0 ${index * 25}% round ${10 * apart(value)}px)`);
  return (
    <motion.div style={{ x, y, rotate, clipPath, transformOrigin: `${12.5 + index * 25}% 50%` }} className="absolute inset-0">
      <Image src={project.poster} alt="" fill sizes="60vw" className="object-cover brightness-110 contrast-75 grayscale" />
    </motion.div>
  );
}
