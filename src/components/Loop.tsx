"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { ProjectWithMedia } from "@/content";

type Props = {
  project: ProjectWithMedia;
  sizes: string;
  className?: string;
  /** true plays the sharper file. For films that fill the window. */
  large?: boolean;
  /** Leave it out to play while the picture is in view. */
  play?: boolean;
};

/** A still that starts to move without a sound. Fills its parent. */
export function Loop({ project, sizes, className = "", large, play }: Props) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = video.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const run = (on: boolean) => {
      if (on) element.play().catch(() => {});
      else element.pause();
    };
    if (play !== undefined) return run(play);
    const observer = new IntersectionObserver(([entry]) => run(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [play]);

  return (
    <>
      <Image src={project.poster} alt="" fill sizes={sizes} className={`object-cover ${className}`} />
      <video ref={video} src={large ? project.video : project.loop} muted loop playsInline preload="none" aria-hidden="true" className={`absolute inset-0 size-full object-cover ${className}`} />
    </>
  );
}
