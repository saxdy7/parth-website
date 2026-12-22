"use client";

import { useMotionValueEvent, useScroll } from "motion/react";
import { useRef, useState } from "react";
import { site } from "@/content";

/** Pinned while the 3D edit tracks slide under the playhead. */
export function Process() {
  const { title, intro, steps } = site.process;
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(progress * steps.length))));
  });

  return (
    <section ref={section} id="process" data-section="process" className="relative h-[240vh]">
      <div className="sticky top-0 flex h-dvh flex-col justify-between overflow-hidden pb-8 pt-20 md:pb-14 md:pt-24">
        <div className="wrap">
          <h2 className="title">{title}</h2>
          <p className="lead mt-3 md:mt-4">{intro}</p>
        </div>
        <ol className="wrap grid grid-cols-2 gap-x-5 gap-y-5 md:grid-cols-4 md:gap-x-8">
          {steps.map((step, index) => (
            <li
              key={step.name}
              aria-current={index === active ? "step" : undefined}
              className="border-t-2 border-line pt-3 transition-colors duration-500 aria-[current=step]:border-accent md:pt-4"
            >
              <h3 className="text-lg font-semibold tracking-tight md:text-2xl">{step.name}</h3>
              <p className={`mt-1.5 text-sm leading-relaxed transition-colors duration-500 md:mt-2 md:text-base ${index === active ? "text-text" : "text-muted"}`}>
                {step.text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
