"use client";

import { useEffect, useRef } from "react";
import { scene, site, theme } from "@/content";
import waveform from "@/content/waveform.json";

/** The transparent canvas over the page. */
export function Objects() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    const tell = (state: "ready" | "off") => {
      root.dataset.scene = state;
      window.dispatchEvent(new Event("scene:ready"));
    };
    if (!canvas || !scene.enabled) return tell("off");
    let stop: (() => void) | undefined;
    let cancelled = false;
    root.dataset.scene = "loading";
    Promise.all([import("@/scene/object"), import("@/scene/stage").then(({ afterDrawing }) => afterDrawing())])
      .then(([{ startObjects }]) => {
        if (cancelled) return;
        stop = startObjects({
          canvas, site, theme, peaks: waveform.peaks,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => tell("ready"),
        });
      })
      .catch((error) => {
        tell("off");
        console.warn("3D scene unavailable:", error);
      });
    return () => {
      cancelled = true;
      delete root.dataset.scene;
      stop?.();
    };
  }, []);
  return <canvas ref={ref} data-stage="" aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-10 h-lvh w-full" />;
}
