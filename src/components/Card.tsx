"use client";

import Image from "next/image";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useRef } from "react";
import type { ProjectWithMedia } from "@/content";
import { usePlayer } from "./Player";

const spring = { stiffness: 170, damping: 20 };

/** A project that leans towards the pointer and starts playing. */
export function Card({ project, off, onPoint, className = "" }: { project: ProjectWithMedia; off?: boolean; onPoint?: () => void; className?: string }) {
  const { openProject } = usePlayer();
  const video = useRef<HTMLVideoElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(x, spring);
  const rotateY = useSpring(y, spring);
  const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const play = () => {
    onPoint?.();
    if (!still()) video.current?.play().catch(() => {});
  };
  const stop = () => {
    x.set(0);
    y.set(0);
    video.current?.pause();
  };

  return (
    <motion.a
      href={`/work/${project.slug}`}
      className={`card group block ${className}`}
      data-off={off || undefined}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      onPointerEnter={(event) => event.pointerType === "mouse" && play()}
      onPointerMove={(event) => {
        if (event.pointerType !== "mouse" || still()) return;
        const box = event.currentTarget.getBoundingClientRect();
        y.set(((event.clientX - box.left) / box.width - 0.5) * 16);
        x.set(-((event.clientY - box.top) / box.height - 0.5) * 12);
      }}
      onPointerLeave={stop}
      onFocus={play}
      onBlur={stop}
      onClick={(event) => {
        // Ctrl/Cmd click still opens the project's own page in a new tab.
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        openProject(project.slug);
      }}
    >
      <span className="relative block aspect-4/5 overflow-hidden rounded-card bg-surface">
        <Image src={project.poster} alt="" fill sizes="(max-width: 768px) 46vw, 24vw" className="object-cover" />
        <span className="card-film absolute inset-0 overflow-hidden">
          <video ref={video} src={project.loop} muted loop playsInline preload="none" poster={project.poster} className="size-full object-cover" />
        </span>
      </span>
      <span className="mt-3 block text-[1.0625rem] font-semibold leading-tight tracking-[-0.02em] md:text-xl">{project.title}</span>
      <span className="mt-1 block text-[0.9375rem] text-muted">{project.category}</span>
    </motion.a>
  );
}
