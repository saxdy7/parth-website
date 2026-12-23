"use client";

import { Play } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { categories, projects, scene, site, type ProjectWithMedia } from "@/content";
import { showFilm } from "@/scene/cue";
import { usePlayer } from "./Player";

const featured = projects.slice(0, scene.featured);

/** Ctrl/Cmd click still opens the project's own page in a new tab. */
const isPlainClick = (event: React.MouseEvent) => !(event.metaKey || event.ctrlKey || event.shiftKey);

export function Work() {
  return (
    <section id="work" data-section="work" className="relative">
      <h2 className="sr-only">{site.work.title}</h2>
      {featured.map((project, index) => (
        <Feature key={project.slug} project={project} right={index % 2 === 0} />
      ))}
      <FilmList />
    </section>
  );
}

/** One stop on the walk: the film stands on one side of the hall, its title on the other. */
function Feature({ project, right }: { project: ProjectWithMedia; right: boolean }) {
  const { openProject } = usePlayer();
  return (
    <article
      data-shot="film"
      data-film={project.slug}
      data-side={right ? "right" : "left"}
      className="group relative flex min-h-dvh items-end pb-12 md:items-center md:pb-0"
    >
      <Image
        src={project.poster}
        alt=""
        width={project.aspect >= 1 ? 1280 : 720}
        height={Math.round((project.aspect >= 1 ? 1280 : 720) / project.aspect)}
        loading="lazy"
        sizes="(max-width: 768px) 80vw, 45vw"
        className={`scene-fallback absolute top-24 max-h-[50dvh] w-auto max-w-[80vw] rounded-card md:top-1/2 md:max-h-[70dvh] md:max-w-[46vw] md:-translate-y-1/2 ${right ? "max-md:left-[10vw] md:right-[7vw]" : "left-[10vw] md:left-[7vw]"}`}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] bg-linear-to-t from-bg via-bg/80 via-55% to-transparent md:hidden" />
      {/* Keeps the text readable next to bright films. */}
      <div className={`pointer-events-none absolute inset-y-0 w-1/2 max-md:hidden ${right ? "left-0 bg-linear-to-r" : "right-0 bg-linear-to-l"} from-bg/65 to-transparent`} />
      <div className="wrap relative">
        <div className={`reveal md:w-[40%] ${right ? "" : "md:ml-auto"}`}>
          <h3 className="text-[clamp(2.4rem,5.2vw,5.6rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-balance [font-stretch:120%]">
            <a
              href={`/work/${project.slug}`}
              className="outline-offset-8 before:absolute before:inset-0 before:-z-0 before:content-['']"
              onClick={(event) => {
                if (!isPlainClick(event)) return;
                event.preventDefault();
                openProject(project.slug);
              }}
            >
              {project.title}
            </a>
          </h3>
          <p className="mt-4 text-text/90 md:mt-6">{project.client}, {project.year}</p>
          <p className="lead mt-2 max-w-[40ch] text-text/85 max-md:hidden">{project.description}</p>
          <span aria-hidden="true" className="button button-line mt-6 group-hover:border-text group-hover:bg-text group-hover:text-bg md:mt-8">
            <Play size={16} weight="fill" />
            {site.work.watchLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

/** Every film as one running text. Pointing at a title puts it on the wall behind. */
function FilmList() {
  const { openProject } = usePlayer();
  const [filter, setFilter] = useState<string | null>(null);
  const filters = [{ name: null, label: site.work.allLabel }, ...categories.map((name) => ({ name, label: name }))];

  return (
    <div data-shot="index" className="relative flex min-h-[125dvh] flex-col justify-center py-28">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent,color-mix(in_oklab,var(--bg)_58%,transparent)_18%,color-mix(in_oklab,var(--bg)_58%,transparent)_82%,transparent)]" />
      <div className="wrap relative">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
          <h2 className="text-xl font-semibold tracking-tight">{site.work.listTitle}</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter films">
            {filters.map(({ name, label }) => (
              <button
                key={label}
                type="button"
                aria-pressed={filter === name}
                onClick={() => {
                  setFilter(name);
                  const match = projects.find((project) => project.category === name);
                  if (match) showFilm("index", match.slug);
                }}
                className="button button-line min-h-11 px-4 text-[0.9375rem] font-medium aria-pressed:border-text aria-pressed:bg-text aria-pressed:text-bg"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <ul className="film-list mt-10 flex flex-wrap items-center gap-x-[0.45em] gap-y-[0.12em] text-[clamp(1.7rem,4.7vw,4.9rem)] font-semibold leading-[1.08] tracking-[-0.045em] [font-stretch:118%] md:mt-14">
          {projects.map((project) => {
            const off = filter !== null && project.category !== filter;
            return (
              <li key={project.slug} data-off={off || undefined}>
                <a
                  href={`/work/${project.slug}`}
                  className="flex items-center gap-[0.22em] py-[0.04em]"
                  onPointerEnter={() => showFilm("index", project.slug)}
                  onFocus={() => showFilm("index", project.slug)}
                  onClick={(event) => {
                    if (!isPlainClick(event)) return;
                    event.preventDefault();
                    openProject(project.slug);
                  }}
                >
                  <span className="relative block h-[0.74em] shrink-0 overflow-hidden rounded-[0.08em] bg-surface" style={{ aspectRatio: Math.max(0.8, Math.min(1.6, project.aspect)) }}>
                    <Image src={project.poster} alt="" fill sizes="120px" className="object-cover" />
                  </span>
                  {project.title}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
