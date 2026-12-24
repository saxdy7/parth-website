"use client";

import { Play } from "@phosphor-icons/react";
import Image from "next/image";
import { credit, projects, site, type Case as Content } from "@/content";
import { Cover } from "./Cover";
import { Loop } from "./Loop";
import { usePlayer } from "./Player";
import { Uncover } from "./Uncover";

/** One film and how it was made. Wide films run across the page, tall ones stay beside the text. */
export function Case({ item }: { item: Content }) {
  const project = projects.find(({ slug }) => slug === item.film)!;
  const { openProject } = usePlayer();
  const tall = project.aspect < 1;
  const film = <Uncover className={tall ? "mx-auto aspect-9/16 max-h-[86dvh] max-w-full md:mx-0" : "aspect-video"}><Loop project={project} sizes={tall ? "(max-width: 768px) 92vw, 38vw" : "96vw"} large /></Uncover>;
  const text = (
    <>
      <Cover as="h2" className="title">{project.title}</Cover>
      <p className="mt-3 text-muted">{credit(project)}, {project.duration}</p>
      <p className="mt-6 max-w-[34ch] text-xl leading-snug md:text-[1.6rem] md:leading-[1.25]">{item.summary}</p>
      <a
        href={`/work/${project.slug}`}
        className="button button-solid mt-7"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          openProject(project.slug);
        }}
      >
        <Play size={18} weight="fill" />
        {site.work.watchLabel}
      </a>
    </>
  );
  const parts = item.parts.map((part) => (
    <div key={part.name}>
      <h3 className="display text-[clamp(1.6rem,2.4vw,2.5rem)]">{part.name}</h3>
      <p className="lead mt-3">{part.text}</p>
    </div>
  ));
  return (
    <article className="wrap pt-24 md:pt-40">
      {tall ? (
        <div className="grid gap-x-8 gap-y-10 md:grid-cols-12">
          <div className="md:col-span-5"><div className="md:sticky md:top-20">{film}</div></div>
          <div className="md:col-span-6 md:col-start-7 md:py-20">
            {text}
            <div className="mt-14 grid gap-10 md:mt-20">{parts}</div>
          </div>
        </div>
      ) : (
        <>
          {film}
          <div className="mt-10 grid gap-x-8 gap-y-12 md:mt-14 md:grid-cols-12">
            <div className="md:col-span-5">{text}</div>
            <div className="grid gap-10 md:col-span-6 md:col-start-7">{parts}</div>
          </div>
        </>
      )}
      <ul className={`mt-12 grid grid-cols-2 gap-3 md:mt-16 md:gap-5 ${tall ? "md:grid-cols-4" : ""}`}>
        {item.stills.map((still, index) => (
          <li key={still}>
            <Uncover className={tall ? "aspect-9/16" : "aspect-[2.17]"}>
              <Image src={`/media/stills/${still}.webp`} alt={`Picture ${index + 1} from ${project.title}`} fill sizes={tall ? "(max-width: 768px) 46vw, 23vw" : "48vw"} className="object-cover" />
            </Uncover>
          </li>
        ))}
      </ul>
    </article>
  );
}
