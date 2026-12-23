import Image from "next/image";
import { site } from "@/content";
import { ShowreelButton } from "./ShowreelButton";

/**
 * Pinned while the portrait turns from raw into finished and becomes a screen in the hall.
 * The picture itself is drawn by src/scene/portrait.ts.
 */
export function Hero() {
  const { headline, intro, line, portrait, showreel, workLabel } = site.hero;
  const [left, right] = headline;
  const half = "text-[clamp(2.9rem,4.5vw,5.75rem)] font-bold leading-[0.93] tracking-[-0.05em] md:max-w-[29vw]";
  return (
    <section id="hero" data-section="hero" data-shot="hero" className="hero relative h-[340vh] text-bg motion-reduce:h-dvh">
      {/* The bar uses dark letters while it is over this part. */}
      <div data-light="" className="hero-light absolute inset-x-0 top-0 h-[24vh]" />
      <div className="sticky top-0 h-dvh overflow-hidden">
        <div className="scene-fallback absolute inset-0 bg-paper">
          <Image src={portrait.src} alt={portrait.alt} width={860} height={Math.round(860 / portrait.aspect)} loading="eager" className="absolute bottom-[30%] left-1/2 h-[60%] w-auto max-w-none -translate-x-[58%] md:bottom-0 md:h-[93%]" />
        </div>
        <div className="hero-copy absolute inset-0 px-[clamp(1.25rem,2.4vw,2.5rem)]">
          <h1 className="absolute inset-x-[inherit] max-md:bottom-[11.25rem] max-md:left-5 md:contents">
            <span className={`rise block md:absolute md:left-[clamp(1.25rem,2.4vw,2.5rem)] md:top-[15%] ${half} [font-stretch:122%]`}>{left} </span>
            <span className={`rise block md:absolute md:right-[clamp(1.25rem,2.4vw,2.5rem)] md:top-[15%] md:text-right ${half} [font-stretch:122%]`} style={{ "--i": 1 } as React.CSSProperties}>{right}</span>
          </h1>
          <div className="absolute bottom-7 max-md:inset-x-5 md:bottom-9 md:right-[clamp(1.25rem,2.4vw,2.5rem)] md:w-[min(23vw,21rem)] md:text-right">
            <p className="rise text-[1.0625rem] leading-snug text-balance md:text-lg md:leading-snug" style={{ "--i": 2 } as React.CSSProperties}>{intro}</p>
            <div className="rise mt-5 flex flex-wrap gap-2 md:justify-end" style={{ "--i": 3 } as React.CSSProperties}>
              <ShowreelButton label={showreel.label} />
              <a href="#work" className="button button-ink">{workLabel}</a>
            </div>
          </div>
        </div>
        {/* On wide windows these words stand in the 3D hall. */}
        <p className="hero-line title absolute inset-x-5 bottom-10 text-text md:sr-only">{line}</p>
      </div>
    </section>
  );
}
