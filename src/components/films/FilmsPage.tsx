import { categories, projects, site } from "@/content";
import waveform from "@/content/waveform.json";
import { Cover } from "../Cover";
import { Script } from "../Script";
import { ShowreelButton } from "../ShowreelButton";
import { Clock } from "./Clock";
import { FilmTable } from "./FilmTable";
import { Objects } from "./Objects";

/** Every film on one page. The 3D objects are drawn by src/scene/object.ts. */
export function FilmsPage() {
  const { word, title, intro, statement, listTitle, sound } = site.films;
  const newest = Math.max(...projects.map((project) => project.year));
  const big = "display text-[clamp(3rem,7vw,8.5rem)]";
  return (
    <main id="top" className="relative overflow-x-clip">
      <Objects />
      <section className="relative min-h-dvh px-[clamp(1.25rem,2.4vw,2.5rem)] pb-16 pt-24">
        <h1 className="relative">
          <span className="sr-only">{word} {title}</span>
          <Script marker={12} duration={1.1} delay={0.5} className="absolute -top-[0.12em] left-[1%] -rotate-3 text-[clamp(8rem,23vw,28rem)] text-accent">{word}</Script>
          <span aria-hidden="true" className="display title-rise ml-auto block w-fit pt-[min(24vw,12rem)] text-[clamp(6.5rem,25.5vw,31rem)] !leading-[0.76] md:pt-[1.5vw]">{title}</span>
        </h1>
        <div className="mt-10 md:ml-[50%] md:mt-[4vw]">
          <dl className="flex gap-10 md:gap-16">
            {[[String(projects.length), "films"], [String(categories.length), "kinds of work"], [String(newest), "newest"]].map(([value, label]) => (
              <div key={label} className="flex flex-col-reverse">
                <dt className="text-[0.9375rem] text-muted">{label}</dt>
                <dd className="display text-[clamp(1.75rem,2.6vw,2.75rem)]">{value}</dd>
              </div>
            ))}
          </dl>
          <Cover delay={0.5} className="mt-7 max-w-[34ch] text-xl leading-snug md:text-[1.6rem] md:leading-[1.25]">{intro}</Cover>
        </div>
        {/* The headphones start here. */}
        <div data-object="start" aria-hidden="true" className="absolute left-[2%] top-[30%] h-[40dvh] w-[80vw] max-md:left-[34%] max-md:top-[63%] max-md:h-[34dvh] md:top-[33%] md:h-[72dvh] md:w-[44vw]" />
      </section>

      <section className="relative flex min-h-dvh flex-col items-center justify-center gap-6 px-5 py-24 text-center">
        <Cover as="h2" className={`${big} max-w-[11ch] text-balance`}>{statement}</Cover>
        <div data-object="land" aria-hidden="true" className="size-[clamp(12rem,24vw,22rem)]" />
      </section>

      <section className="relative pt-24 md:pt-10">
        <div className="wrap">
          <p className="display text-[clamp(13rem,46vw,56rem)] !leading-[0.74]" aria-hidden="true">{projects.length}</p>
          <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-10 md:-mt-[13vw] md:ml-[58%] md:gap-y-12">
            {categories.map((name) => (
              <div key={name} className="flex flex-col-reverse justify-end gap-1">
                <dt className="text-lg leading-tight">{name}</dt>
                <dd className="display text-[clamp(3.25rem,6.4vw,7.5rem)]">{String(projects.filter((project) => project.category === name).length).padStart(2, "0")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="list" className="relative pt-32 md:pt-44">
        <Cover as="h2" className="title wrap">{listTitle}</Cover>
        <FilmTable />
      </section>

      <Clock />

      <section className="relative px-3 pb-28 pt-10 md:px-6 md:pb-40">
        <div className="course relative min-h-[min(92dvh,56rem)] p-6 md:p-10">
          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row">
            <div>
              <Cover as="h2" className="title max-w-[11ch] !text-[clamp(2rem,3.8vw,4rem)]">{sound.title}</Cover>
              <Cover className="mt-4 max-w-[34ch] leading-snug text-muted">{sound.text}</Cover>
            </div>
            <p className="display text-[clamp(2rem,3.8vw,4rem)] text-accent">{waveform.seconds.toFixed(0)} sec</p>
          </div>
          <div data-object="sound" aria-hidden="true" className="absolute inset-x-0 bottom-[4%] top-[14%] max-md:top-[30%]" />
          <div className="absolute bottom-6 left-6 z-20 md:bottom-10 md:left-10"><ShowreelButton label={site.hero.showreel.label} /></div>
        </div>
      </section>
    </main>
  );
}
