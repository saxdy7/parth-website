"use client";

import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { site } from "@/content";
import { Script } from "./Script";

/** Signs the picture once it has stepped back. */
export function HeroSignature() {
  const box = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLElement | null>(null);
  const [play, setPlay] = useState(false);
  // Half of the picture is orange by then, so the ink turns white.
  const [late, setLate] = useState(false);
  useEffect(() => {
    hero.current = box.current!.closest("section");
  }, []);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end end"] });
  const opacity = useTransform(scrollYProgress, (value) => Math.min(1, Math.max(0, Math.min((value - 0.12) / 0.04, (0.57 - value) / 0.06))));
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setPlay(value > 0.2 && value < 0.6);
    setLate(value > 0.25);
  });
  return (
    <motion.div ref={box} style={{ opacity }} className="hero-signature pointer-events-none absolute inset-x-0 top-[34%] grid place-items-center text-[min(23vw,17rem)] motion-reduce:hidden md:top-[24%]">
      <Script marker={3} duration={1.5} play={play} className={`-rotate-6 transition-colors duration-500 ${late ? "!text-text" : ""}`}>{site.signature}</Script>
    </motion.div>
  );
}
