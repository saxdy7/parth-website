"use client";

import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { homeProjects, scene, site, type ProjectWithMedia } from "@/content";
import { Card } from "./Card";
import { Cover } from "./Cover";
import { Showcase } from "./Showcase";
import { useStill } from "./use-still";

/** The rest of the films is on /work. */
const more = homeProjects.slice(scene.featured, scene.featured + 6);

/** The first films fill the window, the others pass in two columns. */
export function Work() {
  return (
    <section id="work" data-section="work" className="relative bg-bg">
      <h2 className="sr-only">{site.work.title}</h2>
      <Showcase />
      {more.length > 0 && <More />}
    </section>
  );
}

/** The heading waits on the left while the films go by at two speeds. */
function More() {
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  return (
    <div ref={box} className="wrap grid gap-x-8 gap-y-9 pb-16 pt-20 md:grid-cols-12 md:py-44">
      <div className="md:sticky md:top-[22vh] md:col-span-4 md:self-start">
        <Cover as="h2" className="title">{site.work.listTitle}</Cover>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- the page change is animated by Curtain.tsx */}
        <a href="/work" className="button button-line mt-6 md:mt-8">{site.work.allLabel}</a>
      </div>
      <div className="grid grid-cols-2 gap-4 md:col-span-8 md:gap-7">
        <Column films={more.filter((_, index) => index % 2 === 0)} progress={scrollYProgress} speed={-7} />
        <Column films={more.filter((_, index) => index % 2 === 1)} progress={scrollYProgress} speed={7} className="mt-16 md:mt-40" />
      </div>
    </div>
  );
}

function Column({ films, progress, speed, className = "" }: { films: ProjectWithMedia[]; progress: MotionValue<number>; speed: number; className?: string }) {
  const still = useStill();
  const y = useTransform(progress, (value) => (still ? "0%" : `${(0.5 - value) * speed}%`));
  return (
    <motion.ul style={{ y }} className={`grid content-start gap-8 md:gap-12 ${className}`}>
      {films.map((project) => <li key={project.slug}><Card project={project} /></li>)}
    </motion.ul>
  );
}
