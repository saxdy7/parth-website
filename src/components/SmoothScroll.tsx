"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: true, autoRaf: true });
    const pause = () => lenis.stop();
    const resume = () => lenis.start();
    if (document.documentElement.dataset.loader || document.querySelector(".loader")) pause();
    const stops = ["player:open", "menu:open"];
    const starts = ["player:close", "menu:close", "loader:open"];
    stops.forEach((name) => window.addEventListener(name, pause));
    starts.forEach((name) => window.addEventListener(name, resume));
    return () => {
      stops.forEach((name) => window.removeEventListener(name, pause));
      starts.forEach((name) => window.removeEventListener(name, resume));
      lenis.destroy();
    };
  }, []);
  return null;
}
