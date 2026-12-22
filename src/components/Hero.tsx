import Image from "next/image";
import { site } from "@/content";
import { ShowreelButton } from "./ShowreelButton";

export function Hero() {
  const { headline, intro, showreel, workLabel } = site.hero;
  return (
    <section id="hero" data-section="hero" className="relative flex min-h-dvh items-end pb-14 pt-24 md:pb-20">
      {/* Shown until the 3D is ready, and on devices without WebGL. */}
      <Image src={showreel.poster} alt="" fill preload sizes="100vw" className="scene-fallback -z-10 object-cover" />
      {/* Clicks and hovers on this layer reach the 3D wall. */}
      <div data-scene-hit className="absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,var(--bg)_2%,color-mix(in_oklab,var(--bg)_72%,transparent)_34%,transparent_68%)] md:bg-[radial-gradient(120%_95%_at_0%_100%,var(--bg)_18%,color-mix(in_oklab,var(--bg)_78%,transparent)_44%,transparent_72%)]" />
      <div className="wrap pointer-events-none relative">
        <h1 className="rise max-w-[13ch] text-[clamp(2.6rem,6.6vw,6.25rem)] font-[680] leading-[0.98] tracking-[-0.04em] text-balance [font-stretch:122%]">
          {headline}
        </h1>
        <p className="rise lead mt-6 max-w-[38ch] text-text/85 md:text-lg" style={{ "--i": 1 } as React.CSSProperties}>
          {intro}
        </p>
        <div className="rise pointer-events-auto mt-8 flex w-fit flex-wrap gap-3" style={{ "--i": 2 } as React.CSSProperties}>
          <ShowreelButton label={showreel.label} />
          <a href="#work" className="button button-line">
            {workLabel}
          </a>
        </div>
      </div>
    </section>
  );
}
