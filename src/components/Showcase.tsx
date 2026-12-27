"use client";

import { Play } from "@phosphor-icons/react";
import { motion, type MotionValue, useInView, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { type MouseEvent, useRef, useState } from "react";
import { credit, homeProjects, scene, site, type ProjectWithMedia } from "@/content";
import { between } from "@/scene/cue";
import { Loop } from "./Loop";
import { usePlayer } from "./Player";
import { useStill } from "./use-still";

const featured = homeProjects.slice(0, scene.featured);
/** Scroll distance per film in window heights: --step, 1.25 on phones and 1.7 above. The first part of it the film stands still. */
const hold = 0.32;
const rest = 0.25;

/** 0 while the film is still below, 1 when it covers the window. */
const entered = (position: number, index: number) => (index === 0 ? 1 : between(position, index - 1 + hold, index));

/** Films that fill the window. Each one rises over the last with a curved edge. */
export function Showcase() {
  const box = useRef<HTMLDivElement>(null);
  const still = useStill();
  const near = useInView(box, { margin: "0px 0px -35% 0px" });
  const [active, setActive] = useState(0);
  const length = featured.length - 1 + rest;
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });
  const position = useTransform(scrollYProgress, (value) => value * length);
  useMotionValueEvent(position, "change", (value) => {
    setActive(featured.reduce((last, _, index) => (entered(value, index) > 0.45 ? index : last), 0));
  });

  if (still) return featured.map((project, index) => <div key={project.slug} className="relative h-dvh"><Slide project={project} index={index} position={position} on /></div>);
  return (
    <div ref={box} className="relative [--step:1.25] md:[--step:1.7]" style={{ height: `calc(100dvh + ${length * 100}vh * var(--step))` }}>
      {/* The bar changes its colours over films that stand on a light surface. */}
      {featured.map((project, index) =>
        project.aspect >= 1 ? null : (
          <div
            key={project.slug}
            data-light={index % 4 === 1 ? "accent" : ""}
            className="absolute inset-x-0"
            style={{ top: `calc(${Math.max(0, index - 0.08) * 100}vh * var(--step))`, ...(index === featured.length - 1 ? { bottom: 0 } : { height: `calc(100vh * var(--step))` }) }}
          />
        ),
      )}
      <div className="sticky top-0 h-dvh overflow-hidden">
        {featured.map((project, index) => (
          <Slide
            key={project.slug}
            project={project}
            index={index}
            position={position}
            on={near && active === index}
            onReach={() => box.current && window.scrollTo({ top: box.current.getBoundingClientRect().top + window.scrollY + ((box.current.offsetHeight - window.innerHeight) * index) / length + 2 })}
          />
        ))}
      </div>
    </div>
  );
}

type SlideProps = { project: ProjectWithMedia; index: number; position: MotionValue<number>; on: boolean; onReach?: () => void };

function Slide({ project, index, position, on, onReach }: SlideProps) {
  const { openProject } = usePlayer();
  const still = useStill();
  const wide = project.aspect >= 1;
  const loud = index % 4 === 1;
  // How far this film has come, and how far the next one has covered it.
  const come = (value: number) => (still ? 1 : entered(value, index));
  const gone = (value: number) => (still || index === featured.length - 1 ? 0 : entered(value, index + 1));
  // Covered films stay reachable with the keyboard: focus scrolls to them.
  const clipPath = useTransform(position, (value) => (come(value) >= 1 ? "none" : `ellipse(130% ${come(value) * 110}% at 50% 100%)`));
  const picture = useTransform(position, (value) => `${(1 - come(value)) * (wide ? 24 : 46) - gone(value) * (wide ? 12 : 22)}%`);
  const words = useTransform(position, (value) => `${gone(value) * -26}vh`);

  const letters = project.title.split(" ");
  const longest = Math.max(...letters.map((word) => word.length));
  const lines = wide ? [project.title] : letters;
  const open = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    openProject(project.slug);
  };
  const title = (
    <h3 className="display" style={{ "--fit": wide ? `min(${172 / project.title.length}vw, 28dvh)` : `min(${165 / longest}cqw, ${100 / longest}vw, 27dvh)`, "--fit-phone": `min(${150 / longest}vw, 5.5rem)` } as React.CSSProperties}>
      <a
        href={`/work/${project.slug}`}
        className="showcase-title block outline-offset-8"
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && !on && onReach?.()}
        onClick={open}
      >
        <span className="sr-only">{project.title}</span>
        {lines.map((line, number) => (
          <span key={number} aria-hidden="true" className="slide-line max-md:hidden" style={{ "--i": number } as React.CSSProperties}><span>{line}</span></span>
        ))}
        {letters.reduce<string[]>((list, word) => {
          // On phones short words share a line.
          const last = list.at(-1);
          return last && last.length + word.length < longest ? [...list.slice(0, -1), `${last} ${word}`] : [...list, word];
        }, []).map((line, number) => (
          <span key={number} aria-hidden="true" className="slide-line md:hidden" style={{ "--i": number } as React.CSSProperties}><span>{line}</span></span>
        ))}
      </a>
    </h3>
  );
  const facts = (
    <div className="slide-facts">
      <p className="font-semibold">{credit(project)}</p>
      <p className="mt-1.5 max-w-[38ch] leading-snug max-md:hidden">{project.description}</p>
    </div>
  );
  const watch = (
    <span aria-hidden="true" className={`slide-facts button shrink-0 ${wide ? "bg-text text-bg" : loud ? "button-ink !text-[#f1f2f0]" : "button-solid"}`}>
      <Play size={16} weight="fill" />
      {site.work.watchLabel}
    </span>
  );

  return (
    <motion.article
      style={{ clipPath, zIndex: index }}
      data-on={on || undefined}
      className={`absolute inset-0 overflow-hidden ${wide ? "bg-bg" : loud ? "bg-accent text-on-accent" : "bg-paper text-bg"}`}
    >
      {wide ? (
        <>
          <motion.div style={{ y: picture }} className="absolute inset-0"><Loop project={project} sizes="100vw" large play={on} /></motion.div>
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-bg/90 via-bg/45 to-transparent" />
          <motion.div style={{ y: words }} className="absolute inset-x-0 bottom-0 flex flex-col gap-6 px-[clamp(1.25rem,2.4vw,2.5rem)] pb-8 md:gap-8 md:pb-10">
            <div className="flex items-end justify-between gap-6">{facts}{watch}</div>
            {title}
          </motion.div>
        </>
      ) : (
        <div className="flex h-full flex-col justify-end gap-6 px-[clamp(1.25rem,2.4vw,2.5rem)] pb-8 pt-20 md:grid md:grid-cols-[minmax(0,1fr)_auto] md:justify-normal md:items-center md:gap-[4vw] md:pb-0 md:pr-[7vw] md:pt-0">
          <motion.div style={{ y: picture }} className="relative min-h-0 overflow-hidden rounded-card max-md:flex-1 md:order-2 md:h-[80dvh] md:w-[min(45dvh,34vw)]">
            <Loop project={project} sizes="(max-width: 768px) 92vw, 34vw" large play={on} />
          </motion.div>
          {/* A container, so that the title is measured against its own column and never runs out of the window. */}
          <motion.div style={{ y: words }} className="@container flex flex-col gap-5 md:gap-10">
            {title}
            <div className="flex items-end justify-between gap-6 md:flex-col md:items-start">{facts}{watch}</div>
          </motion.div>
        </div>
      )}
      {/* The whole film can be clicked. The title above is the link for the keyboard and screen readers. */}
      <a href={`/work/${project.slug}`} onClick={open} tabIndex={-1} aria-hidden="true" className="absolute inset-0 z-10" />
    </motion.article>
  );
}
