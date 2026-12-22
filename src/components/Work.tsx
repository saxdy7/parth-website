"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { categories, projects, site, type ProjectWithMedia } from "@/content";
import { usePlayer } from "./Player";

export function Work() {
  const [filter, setFilter] = useState<string | null>(null);
  const shown = filter ? projects.filter((project) => project.category === filter) : projects;
  const filters = [{ name: null, label: site.work.allLabel }, ...categories.map((name) => ({ name, label: name }))];

  return (
    <section id="work" data-section="work" className="wrap py-24 md:py-32">
      <h2 className="title">{site.work.title}</h2>
      <p className="lead mt-4">{site.work.intro}</p>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {filters.map(({ name, label }) => (
          <button
            key={label}
            type="button"
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className="button min-h-11 border border-line px-4 text-[0.9375rem] font-medium text-muted hover:text-text aria-pressed:border-text aria-pressed:bg-text aria-pressed:text-bg"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="clips mt-10">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((project) => (
            <ClipCard key={project.slug} project={project} />
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
}

function ClipCard({ project }: { project: ProjectWithMedia }) {
  const { openProject } = usePlayer();
  const reduceMotion = useReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [preview, setPreview] = useState(false);

  const start = () => {
    if (reduceMotion || !window.matchMedia("(hover: hover)").matches) return;
    setPreview(true);
    video.current?.play().catch(() => {});
  };
  const stop = () => {
    setPreview(false);
    video.current?.pause();
  };

  return (
    <motion.article
      layout={reduceMotion ? false : "position"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="clip"
      style={{ "--aspect": project.aspect } as React.CSSProperties}
    >
      <a
        href={`/work/${project.slug}`}
        className="group block"
        onPointerEnter={start}
        onPointerLeave={stop}
        onFocus={start}
        onBlur={stop}
        onClick={(event) => {
          // Ctrl/Cmd click still opens the project's own page in a new tab.
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          openProject(project.slug);
        }}
      >
        <div className="relative overflow-hidden rounded-card bg-surface" style={{ aspectRatio: project.aspect }}>
          <Image
            src={project.poster}
            alt=""
            fill
            sizes={project.aspect > 1 ? "(max-width: 640px) 92vw, 46vw" : "(max-width: 640px) 46vw, 22vw"}
            className="object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
          />
          <video
            ref={video}
            src={project.loop}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            tabIndex={-1}
            className="absolute inset-0 size-full object-cover transition-opacity duration-300"
            style={{ opacity: preview ? 1 : 0 }}
          />
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-3">
          <h3 className="font-semibold leading-snug">{project.title}</h3>
          <span className="text-sm tabular-nums text-muted">{project.duration}</span>
        </div>
        <p className="mt-0.5 text-sm text-muted">{project.client}</p>
      </a>
    </motion.article>
  );
}
