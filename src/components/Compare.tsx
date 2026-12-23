"use client";

import { ArrowsLeftRight } from "@phosphor-icons/react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { useState } from "react";
import { site } from "@/content";
import { Cover } from "./Cover";

const spring = { stiffness: 260, damping: 32, mass: 0.6 };

/** Fills the window, so the grade is judged at the size of a screen. Nothing lies on the picture except the handle. */
export function Compare() {
  const { title, intro, before, after } = site.compare;
  const [position, setPosition] = useState(50);
  const goal = useMotionValue(50);
  const smooth = useSpring(goal, spring);
  const clipPath = useTransform(smooth, (value) => `inset(0 ${100 - value}% 0 0)`);
  const x = useTransform(smooth, (value) => `${value}%`);
  const picture = "object-cover object-[50%_74%]";

  return (
    <section id="compare" data-section="compare" className="relative bg-bg py-28 md:py-40">
      <div className="wrap pb-12 md:pb-16">
        <Cover as="h2" className="title max-w-[14ch]">{title}</Cover>
        <p className="lead mt-5 max-w-[42ch]">{intro}</p>
      </div>
      <div className="opens relative h-[86dvh] overflow-hidden has-focus-visible:outline-2 has-focus-visible:-outline-offset-4 has-focus-visible:outline-accent max-md:h-[70dvh]">
        <Image src={after.src} alt={after.alt} fill sizes="100vw" quality={90} className={picture} />
        <motion.div className="absolute inset-0" style={{ clipPath }}>
          <Image src={before.src} alt={before.alt} fill sizes="100vw" quality={90} className={picture} />
        </motion.div>
        <motion.div className="pointer-events-none absolute inset-0" style={{ x }} aria-hidden="true">
          <span className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-text" />
          <span className="absolute left-0 top-1/2 flex -translate-1/2 items-center gap-3 rounded-card bg-text px-4 py-3 font-semibold text-bg">
            {before.label}<ArrowsLeftRight size={22} weight="bold" />{after.label}
          </span>
        </motion.div>
        <input
          type="range"
          min={0}
          max={100}
          step={0.5}
          value={position}
          onChange={(event) => {
            const value = Number(event.target.value);
            setPosition(value);
            goal.set(value);
          }}
          aria-label={`Compare ${before.label} and ${after.label}`}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
        />
      </div>
    </section>
  );
}
