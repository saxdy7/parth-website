"use client";

import { ArrowsLeftRight } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { site } from "@/content";

/** Fills the window, so the grade is judged at the size of a screen. */
export function Compare() {
  const { title, intro, before, after } = site.compare;
  const [position, setPosition] = useState(58);

  return (
    <section id="compare" data-section="compare" data-shot="empty" className="relative py-[12vh]">
      <div className="opens relative h-[92dvh] overflow-hidden has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent">
        <Image src={after.src} alt={after.alt} fill sizes="100vw" quality={90} className="object-cover object-[50%_74%]" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
          <Image src={before.src} alt={before.alt} fill sizes="100vw" quality={90} className="object-cover object-[50%_74%]" />
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-bg/90 to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 w-px bg-text" style={{ left: `${position}%` }}>
          <span className="absolute left-1/2 top-[42%] grid size-14 -translate-1/2 place-items-center rounded-full bg-text text-bg">
            <ArrowsLeftRight size={24} />
          </span>
          <span className="absolute right-10 top-[42%] -translate-y-1/2 rounded-full bg-bg/80 px-3 py-1.5 text-sm font-semibold" aria-hidden="true">{before.label}</span>
          <span className="absolute left-10 top-[42%] -translate-y-1/2 rounded-full bg-bg/80 px-3 py-1.5 text-sm font-semibold" aria-hidden="true">{after.label}</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={position}
          onChange={(event) => setPosition(Number(event.target.value))}
          aria-label={`Compare ${before.label} and ${after.label}`}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-8 md:bottom-12">
          <h2 className="title max-w-[16ch]">{title}</h2>
          <p className="mt-4 max-w-[46ch] leading-relaxed text-text/90">{intro}</p>
        </div>
      </div>
    </section>
  );
}
