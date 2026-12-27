"use client";

import Image from "next/image";
import { motion, type MotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { homeProjects, site, type ProjectWithMedia } from "@/content";
import { Cover } from "./Cover";
import { usePlayer } from "./Player";
import { useStill } from "./use-still";

const reels = homeProjects.filter((project) => project.aspect < 0.9).slice(0, 7);

/** Vertical films, stacked like cards. Scrolling spreads the hand. */
export function Reels() {
  const { title, intro } = site.reels;
  const hand = useRef<HTMLUListElement>(null);
  const { scrollYProgress } = useScroll({ target: hand, offset: ["start 0.95", "center 0.5"] });
  const spread = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  if (reels.length < 3) return null;
  return (
    <section id="reels" data-section="reels" className="paper reels-edge relative overflow-hidden py-28 text-center md:pb-24 md:pt-36">
      <div data-light="" className="absolute inset-0" />
      <Cover as="h2" className="title mx-auto px-5">{title}</Cover>
      <p className="lead relative mx-auto mt-4 px-5">{intro}</p>
      <ul ref={hand} className="relative mx-auto mt-16 h-[clamp(20rem,52vw,44rem)] w-full max-w-[100rem] md:mt-20">
        {reels.map((project, index) => (
          <Reel key={project.slug} project={project} place={index - (reels.length - 1) / 2} spread={spread} />
        ))}
      </ul>
    </section>
  );
}

function Reel({ project, place, spread }: { project: ProjectWithMedia; place: number; spread: MotionValue<number> }) {
  const { openProject } = usePlayer();
  const video = useRef<HTMLVideoElement>(null);
  const still = useStill();
  const open = useTransform(spread, (value) => (still ? 1 : Math.max(0, value)));
  const x = useTransform(open, (value) => `calc(-50% + ${place * 45 * value}%)`);
  const y = useTransform(open, (value) => `${place * place * 3.1 * value}%`);
  const rotate = useTransform(open, (value) => place * (2 + 5 * value));
  return (
    <motion.li style={{ x, y, rotate, zIndex: 10 - Math.round(Math.abs(place) * 2) }} className="absolute left-1/2 top-0 h-[88%] origin-[50%_120%] hover:!z-20 has-focus-visible:!z-20">
      <button
        type="button"
        onClick={() => openProject(project.slug)}
        onPointerEnter={(event) => event.pointerType === "mouse" && !still && video.current?.play().catch(() => {})}
        onPointerLeave={() => video.current?.pause()}
        className="reel relative block aspect-9/16 h-full overflow-hidden rounded-card bg-surface"
        aria-label={`Watch ${project.title}`}
      >
        <Image src={project.poster} alt="" fill sizes="(max-width: 768px) 45vw, 24vw" className="object-cover" />
        <video ref={video} src={project.loop} poster={project.poster} muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" />
      </button>
    </motion.li>
  );
}
