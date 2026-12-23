"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef } from "react";
import { site } from "@/content";
import { Cover } from "../Cover";
import { Script } from "../Script";
import { useStill } from "../use-still";

const { hours, word, title, text } = site.films.firstCut;
const parts = (seconds: number) => [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, Math.floor(seconds) % 60].map((value) => String(value).padStart(2, "0"));

/** Scrolling runs the clock down from the moment the footage arrives to the first cut. */
export function Clock() {
  const box = useRef<HTMLElement>(null);
  const digits = useRef<(HTMLSpanElement | null)[]>([]);
  const still = useStill();
  const { scrollYProgress } = useScroll({ target: box, offset: ["start 0.35", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (still) return;
    parts(hours * 3600 * (1 - value)).forEach((part, index) => {
      const digit = digits.current[index];
      if (digit && digit.textContent !== part) digit.textContent = part;
    });
  });
  return (
    <section ref={box} className="relative h-[210vh] motion-reduce:h-auto motion-reduce:py-32">
      <div className="top-0 flex h-dvh flex-col items-center justify-center gap-[4vh] overflow-hidden px-4 text-center motion-reduce:h-auto md:sticky max-md:sticky">
        <Cover as="h2" className="title">{title}</Cover>
        <p className="relative" aria-label={`${hours} hours`}>
          <span aria-hidden="true" className="clock display">
            {parts(hours * 3600).map((part, index) => (
              <span key={index}>
                <span ref={(element) => void (digits.current[index] = element)} className="clock-digits">{part}</span>
                <span className="clock-unit">{"HMS"[index]}</span>
              </span>
            ))}
          </span>
          <Script marker={12} duration={1.7} delay={0.3} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-[54%] -rotate-[9deg] whitespace-nowrap text-[min(15.5vw,18rem)] max-md:text-[25vw] text-accent">{word}</Script>
        </p>
        <Cover className="max-w-[36ch] text-lg leading-snug text-muted md:text-xl">{text}</Cover>
      </div>
    </section>
  );
}
