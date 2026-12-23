"use client";

import Image from "next/image";
import { motion, type MotionValue, useScroll, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { projects, site, theme } from "@/content";
import { Cover } from "./Cover";
import { Uncover } from "./Uncover";
import { useStill } from "./use-still";

/** One big sentence, then a strip that passes sideways while the page turns from dark to light. */
export function About() {
  return (
    <section id="about" data-section="about" className="relative bg-bg">
      <div className="grid min-h-dvh place-items-center px-5 py-32 text-center">
        <Cover as="h2" className="display max-w-[16ch] text-[clamp(3rem,8.4vw,10rem)] text-balance">{site.about.title}</Cover>
      </div>
      <Strip />
    </section>
  );
}

function Strip() {
  const { paragraphs, portrait, facts, films } = site.about;
  const box = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const still = useStill();
  const [distance, setDistance] = useState(0);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start start", "end end"] });

  useEffect(() => {
    const strip = track.current!;
    const measure = () => setDistance(Math.max(0, strip.scrollWidth - window.innerWidth));
    const observer = new ResizeObserver(measure);
    observer.observe(strip);
    observer.observe(document.documentElement);
    return () => observer.disconnect();
  }, []);

  const x = useTransform(scrollYProgress, (value) => -value * distance);
  // A function on purpose: with number ranges the browser would run it on its own timeline, which starts too early here.
  const paper = useTransform(scrollYProgress, (value) => Math.min(1, Math.max(0, (value - 0.36) / 0.2)));
  const ink = useTransform(scrollYProgress, [0.42, 0.52], [theme.colors.text, theme.colors.background]);
  const quiet = useTransform(scrollYProgress, [0.42, 0.52], [theme.colors.muted, "#4a5052"]);
  const film = (index: number) => {
    const project = projects.find((item) => item.slug === films[index])!;
    return { src: project.poster, alt: `Still from ${project.title}` };
  };
  const place = { progress: scrollYProgress, distance };

  if (still) {
    return (
      <div className="wrap grid gap-10 pb-28 md:grid-cols-2">
        {paragraphs.map((text) => <p key={text} className="text-xl leading-relaxed">{text}</p>)}
        <Facts facts={facts} />
      </div>
    );
  }
  return (
    <div ref={box} style={{ height: `calc(100dvh + ${distance}px)` }} className="relative min-h-[300vh]">
      <div data-light="" style={{ top: distance * 0.47 }} className="absolute inset-x-0 bottom-0" />
      <motion.div className="sticky top-0 h-dvh overflow-hidden" style={{ color: ink, "--muted": quiet } as never}>
        <motion.div style={{ opacity: paper }} className="absolute inset-0 bg-paper" />
        <motion.div ref={track} style={{ x }} className="absolute inset-y-0 left-0 w-[285vw] max-md:w-[660vw]">
          <Still {...place} {...film(0)} depth={0.05} tint className="left-[8%] top-[17%] h-[30%] aspect-4/5 max-md:left-[4%]" />
          <Quote {...place} depth={0.02} className="left-[8%] top-[62%] max-md:left-[3%]">{paragraphs[0]}</Quote>
          <Still {...place} {...film(1)} depth={-0.03} className="left-[23%] top-[24%] h-[62%] aspect-[1.12] max-md:left-[17%] max-md:h-[44%]" />
          <Still {...place} {...film(2)} depth={0.09} tint className="left-[47%] top-[12%] h-[26%] aspect-square max-md:left-[34%]" />
          <Still {...place} {...film(3)} depth={-0.05} className="left-[43%] top-[52%] h-[36%] aspect-4/5 max-md:left-[32%] max-md:top-[56%] max-md:h-[30%]" />
          <Still {...place} src={portrait.src} alt={portrait.alt} depth={0.01} className="left-[57%] top-[11%] h-[70%] aspect-[0.82] max-md:left-[47%] max-md:h-[52%]" />
          <Quote {...place} depth={0.01} className="left-[57%] top-[84%] max-md:left-[47%] max-md:top-[69%]">{paragraphs[1]}</Quote>
          <Still {...place} {...film(4)} depth={-0.07} tint className="left-[77%] top-[14%] h-[30%] aspect-[1.4] max-md:left-[66%]" />
          <Drift {...place} depth={0.03} className="left-[78%] top-[56%] max-md:left-[65%]"><Facts facts={facts} /></Drift>
          <Still {...place} {...film(5)} depth={-0.02} className="left-[92%] top-[20%] h-[50%] aspect-3/4 max-md:left-[86%] max-md:h-[40%]" />
        </motion.div>
      </motion.div>
    </div>
  );
}

type Place = { progress: MotionValue<number>; distance: number; /** How much slower or faster than the strip. */ depth: number; className: string };

/** Something at its own depth: nearer things pass faster. */
function Drift({ progress, distance, depth, className, children }: Place & { children: React.ReactNode }) {
  const x = useTransform(progress, (value) => (value - 0.5) * distance * depth);
  return <motion.div style={{ x }} className={`absolute ${className}`}>{children}</motion.div>;
}

function Still({ src, alt, tint, ...place }: Place & { src: string; alt: string; tint?: boolean }) {
  return (
    <Drift {...place}>
      <Uncover className="size-full">
        <Image src={src} alt={alt} fill sizes="(max-width: 768px) 70vw, 45vw" className={`object-cover ${tint ? "opacity-80 grayscale" : ""}`} />
      </Uncover>
    </Drift>
  );
}

function Quote({ children, ...place }: Place & { children: string }) {
  return (
    <Drift {...place}>
      <Cover className="w-[min(78vw,27rem)] text-lg leading-snug md:text-xl md:leading-snug">{children}</Cover>
    </Drift>
  );
}

function Facts({ facts }: { facts: { value: string; label: string }[] }) {
  return (
    <dl className="flex gap-10 md:gap-14">
      {facts.map((fact) => (
        <div key={fact.label} className="flex flex-col-reverse justify-end gap-2">
          <dt className="max-w-[16ch] text-[0.9375rem] leading-snug text-muted">{fact.label}</dt>
          <dd className="display whitespace-nowrap text-[clamp(2.75rem,5vw,5.5rem)]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
