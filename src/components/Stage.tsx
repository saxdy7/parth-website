"use client";

import { useEffect, useRef } from "react";
import { scene, site, theme } from "@/content";

/** The 3D canvas of the opening. Three.js loads after the page is readable. */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const root = document.documentElement;
    if (!canvas || !scene.enabled) {
      root.dataset.scene = "off";
      window.dispatchEvent(new Event("scene:ready"));
      return;
    }
    const styles = getComputedStyle(root);
    const fonts = { sans: getComputedStyle(document.body).fontFamily, serif: `${styles.getPropertyValue("--font-serif")}, serif` };
    let stop: (() => void) | undefined;
    let cancelled = false;
    root.dataset.scene = "loading";

    // Some words are drawn into the picture, so their fonts have to be there first.
    const font = Promise.race([
      Promise.all([document.fonts.load(`750 100px ${fonts.sans}`, site.hero.rows[1]), document.fonts.load(`400 100px ${fonts.serif}`, site.hero.rows[0])]),
      new Promise((resolve) => setTimeout(resolve, 2500)),
    ]).catch(() => {});

    Promise.all([import("@/scene/opening"), import("@/scene/stage").then(({ afterDrawing }) => afterDrawing()), font])
      .then(([{ startOpening }]) => {
        if (cancelled) return;
        stop = startOpening({
          canvas, site, settings: scene, theme, fonts,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => {
            root.dataset.scene = "ready";
            window.dispatchEvent(new Event("scene:ready"));
          },
        });
      })
      .catch((error) => {
        // No WebGL: the page shows the photo itself.
        root.dataset.scene = "off";
        window.dispatchEvent(new Event("scene:ready"));
        console.warn("3D scene unavailable:", error);
      });

    return () => {
      cancelled = true;
      delete root.dataset.scene;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} data-stage="" aria-hidden="true" className="stage pointer-events-none absolute inset-x-0 top-0 h-lvh w-full" />;
}
