"use client";

import { useEffect, useId, useRef, useState } from "react";
import { traceWriting, writingSize, type Writing } from "./script-path";

type Props = {
  children: string;
  className?: string;
  /** Thickness of the marker. 0 = the thin pen of a signature. */
  marker?: number;
  /** Seconds the hand needs. */
  duration?: number;
  delay?: number;
  /** Leave it out to start when the words come into view. */
  play?: boolean;
};

/** Handwriting that is really written, stroke by stroke. Decoration only: say it in the text as well. */
export function Script({ children, className = "", marker = 9, duration = 1.3, delay = 0, play }: Props) {
  const box = useRef<HTMLSpanElement>(null);
  const id = useId();
  const [writing, setWriting] = useState<Writing | null>(null);
  const [seen, setSeen] = useState(false);
  const on = play ?? seen;

  useEffect(() => {
    let over = false;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-script");
    document.fonts
      .load(`400 ${writingSize}px ${family}`, children)
      .then(() => !over && setWriting(traceWriting(children, family)))
      .catch(() => {});
    return () => {
      over = true;
    };
  }, [children]);

  useEffect(() => {
    if (play !== undefined || !box.current) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && (setSeen(true), observer.disconnect()), { threshold: 0.35 });
    observer.observe(box.current);
    return () => observer.disconnect();
  }, [play]);

  return (
    <span ref={box} aria-hidden="true" className={`script ${className}`}>
      {writing && (
        <svg viewBox={`0 0 ${writing.width} ${writing.height}`} data-on={on || undefined} style={{ height: `${writing.height / writingSize}em` }}>
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={writing.width} height={writing.height}>
            {writing.strokes.map((stroke, index) => {
              const before = writing.strokes.slice(0, index).reduce((sum, item) => sum + item.length, 0) / writing.total;
              return (
                <path
                  key={index}
                  d={stroke.d}
                  pathLength={1}
                  strokeWidth={marker + 21}
                  style={{ animationDuration: `${(stroke.length / writing.total) * duration}s`, animationDelay: `${delay + before * duration}s` }}
                />
              );
            })}
          </mask>
          <text x={writing.left} y={writing.baseline} fontSize={writingSize} strokeWidth={marker} mask={`url(#${id})`}>{children}</text>
        </svg>
      )}
    </span>
  );
}
