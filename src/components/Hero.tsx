import Image from "next/image";
import { site } from "@/content";
import { ShowreelButton } from "./ShowreelButton";

/** Pinned while the camera flies over the headline and into the big screen. */
export function Hero() {
  const { headline, intro, film, showreel, workLabel } = site.hero;
  return (
    <section id="hero" data-section="hero" data-shot="hero" className="hero relative h-[230vh] motion-reduce:h-dvh">
      <div className="sticky top-0 flex h-dvh flex-col justify-end overflow-hidden pb-7 pt-20 md:pb-9">
        <div className="scene-fallback absolute inset-0">
          <Image src={film.poster} alt="" fill sizes="100vw" className="object-cover opacity-50" />
        </div>
        <div className="wrap hero-copy relative">
          {/* On wide windows the same words stand in the 3D hall. */}
          <h1 className="hero-title rise text-center text-[clamp(2.7rem,7.2vw,7.5rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-balance [font-stretch:122%] max-md:text-left">
            {headline}
          </h1>
          <div className="mt-6 flex flex-col gap-6 md:mt-10 md:flex-row md:items-end md:justify-between">
            <p className="rise max-w-[36ch] text-[1.0625rem] leading-relaxed text-text/90 md:text-lg" style={{ "--i": 1 } as React.CSSProperties}>
              {intro}
            </p>
            <div className="rise flex flex-wrap gap-3" style={{ "--i": 2 } as React.CSSProperties}>
              <ShowreelButton label={showreel.label} />
              <a href="#work" className="button button-line">
                {workLabel}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
