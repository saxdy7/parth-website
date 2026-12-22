"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -72 }, autoRaf: true });
    const pause = () => lenis.stop();
    const resume = () => lenis.start();
    window.addEventListener("player:open", pause);
    window.addEventListener("player:close", resume);
    return () => {
      window.removeEventListener("player:open", pause);
      window.removeEventListener("player:close", resume);
      lenis.destroy();
    };
  }, []);
  return null;
}
