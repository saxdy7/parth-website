"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { projects } from "@/content";
import { usePlayer } from "../Player";

const spring = { stiffness: 260, damping: 28, mass: 0.7 };

/** The pointed-at row fills with colour, and its film follows the pointer. */
export function FilmTable() {
  const { openProject } = usePlayer();
  const [active, setActive] = useState<number | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const left = useSpring(x, spring);
  const top = useSpring(y, spring);
  const list = useRef<HTMLUListElement>(null);

  return (
    <div className="relative mt-12 md:mt-16" onPointerLeave={() => setActive(null)}>
      <ul
        ref={list}
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const box = event.currentTarget.getBoundingClientRect();
          const next = [event.clientX - box.left, event.clientY - box.top];
          // The first time it appears right where the pointer is.
          if (active === null) [left, top].forEach((value, index) => value.jump(next[index]));
          x.set(next[0]);
          y.set(next[1]);
        }}
      >
        {projects.map((project, index) => (
          <li key={project.slug}>
            <a
              href={`/work/${project.slug}`}
              className="film-row"
              onPointerEnter={(event) => event.pointerType === "mouse" && setActive(index)}
              onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                openProject(project.slug);
              }}
            >
              <span className="relative size-16 overflow-hidden rounded-card bg-surface md:hidden">
                <Image src={project.poster} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="display min-w-0 text-[clamp(1.45rem,3.1vw,3.4rem)]">{project.title}</span>
              <span className="text-[0.9375rem] md:text-lg max-md:col-start-2 max-md:row-start-2">{project.category}</span>
              <span className="text-lg max-md:hidden">{project.client}</span>
              <span className="display text-right text-[clamp(1rem,1.7vw,1.9rem)] max-md:row-span-2 max-md:row-start-1 max-md:col-start-3">{project.duration}</span>
            </a>
          </li>
        ))}
      </ul>
      <motion.div style={{ x: left, y: top }} className="pointer-events-none absolute left-0 top-0 z-20 max-md:hidden">
        <div className="film-follow" data-on={active !== null || undefined}>
          {projects.map((project, index) => <Follow key={project.slug} index={index} active={active === index} />)}
        </div>
      </motion.div>
    </div>
  );
}

function Follow({ index, active }: { index: number; active: boolean }) {
  const project = projects[index];
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (active && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.current?.play().catch(() => {});
    else video.current?.pause();
  }, [active]);
  return (
    <div className="film-follow-one" data-on={active || undefined}>
      <Image src={project.poster} alt="" fill sizes="22vw" className="object-cover" />
      <video ref={video} src={project.loop} muted loop playsInline preload="none" className="absolute inset-0 size-full object-cover" />
    </div>
  );
}
