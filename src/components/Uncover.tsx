"use client";

import { useEffect, useRef } from "react";

/** A picture under a solid block. The block leaves with a curved edge once the picture is reached. */
export function Uncover({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = box.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    element.dataset.uncover = "wait";
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.dataset.uncover = "on";
        observer.disconnect();
      },
      { rootMargin: "0px -6% -10% -6%", threshold: 0.12 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return <div ref={box} className={`uncover relative overflow-hidden rounded-card ${className}`}>{children}</div>;
}
