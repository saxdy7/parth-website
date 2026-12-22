"use client";

import { ArrowsLeftRight } from "@phosphor-icons/react";
import Image from "next/image";
import { useState } from "react";
import { site } from "@/content";

export function Compare() {
  const { title, intro, before, after } = site.compare;
  const [position, setPosition] = useState(50);

  return (
    <section id="compare" data-section="compare" className="wrap py-24 md:py-32">
      <div className="mx-auto max-w-5xl">
        <h2 className="title reveal">{title}</h2>
        <p className="lead reveal mt-4">{intro}</p>
        <div className="relative mt-10 aspect-4/5 overflow-hidden rounded-card has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent md:aspect-16/10">
          <Image src={after.src} alt={after.alt} fill sizes="(max-width: 1024px) 92vw, 64rem" className="object-cover object-[50%_72%]" />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
            <Image src={before.src} alt={before.alt} fill sizes="(max-width: 1024px) 92vw, 64rem" className="object-cover object-[50%_72%]" />
          </div>
          <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-text" style={{ left: `${position}%` }}>
            <span className="absolute left-1/2 top-1/2 grid size-12 -translate-1/2 place-items-center rounded-full bg-text text-bg">
              <ArrowsLeftRight size={22} />
            </span>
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
        </div>
        <div className="mt-3 flex justify-between text-sm text-muted" aria-hidden="true">
          <span>{before.label}</span>
          <span>{after.label}</span>
        </div>
      </div>
    </section>
  );
}
