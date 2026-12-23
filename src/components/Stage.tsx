"use client";

import { useEffect, useRef } from "react";
import { projects, scene, site, theme } from "@/content";

/** The fixed 3D canvas behind the page. Three.js loads after the page is readable. */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !scene.enabled) return;
    const root = document.documentElement;
    const family = getComputedStyle(document.body).fontFamily;
    let stop: (() => void) | undefined;
    let cancelled = false;
    root.dataset.scene = "loading";

    // The headline is drawn into the scene, so its font has to be there first.
    const font = Promise.race([
      document.fonts.load(`600 100px ${family}`, site.hero.headline),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]).catch(() => {});

    Promise.all([import("@/scene/stage"), font])
      .then(([{ startStage }]) => {
        if (cancelled) return;
        stop = startStage({
          canvas, projects, site, settings: scene, theme, font: family,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => {
            root.dataset.scene = "ready";
          },
        });
      })
      .catch((error) => {
        // No WebGL: every section shows its posters instead.
        delete root.dataset.scene;
        console.warn("3D scene unavailable:", error);
      });

    return () => {
      cancelled = true;
      delete root.dataset.scene;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="stage pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh w-full" />;
}
