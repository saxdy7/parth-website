"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { site } from "@/content";

/** Pinned while every project slides past the playhead in the hall. */
export function Process() {
  const { title, intro, steps } = site.process;
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(progress * steps.length))));
  });

  return (
    <section ref={section} id="process" data-section="process" data-shot="timeline" className="relative h-[280vh]">
      <div className="sticky top-0 flex h-dvh flex-col justify-between overflow-hidden pb-8 pt-20 md:pb-12 md:pt-24">
        {/* Keep the texts readable when a bright film passes. */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[34%] bg-linear-to-b from-bg/90 via-bg/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[52%] bg-linear-to-t from-bg via-bg/85 via-60% to-transparent md:h-[42%]" />
        <div className="wrap relative">
          <h2 className="title scrub w-fit">{title}</h2>
          <p className="lead mt-3 text-text/85">{intro}</p>
        </div>
        <ol className="wrap relative grid grid-cols-2 gap-x-5 gap-y-5 md:grid-cols-4 md:gap-x-8">
          {steps.map((step, index) => (
            <li
              key={step.name}
              aria-current={index === active ? "step" : undefined}
              className="border-t border-line pt-3 transition-colors duration-500 aria-[current=step]:border-accent md:pt-4"
            >
              <h3 className={`text-lg font-semibold tracking-[-0.03em] transition-colors duration-500 [font-stretch:114%] md:text-[1.75rem] ${index === active ? "text-text" : "text-text/70"}`}>
                {step.name}
              </h3>
              <p className={`mt-1.5 text-sm leading-relaxed transition-colors duration-500 md:mt-2 md:text-base ${index === active ? "text-text" : "text-text/70"}`}>
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
