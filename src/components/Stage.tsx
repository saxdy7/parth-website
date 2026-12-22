"use client";

import { useEffect, useRef } from "react";
import { projects, scene, theme } from "@/content";
import { usePlayer } from "./Player";

/** The fixed 3D canvas behind the page. Three.js loads after the page is readable. */
export function Stage() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { openProject } = usePlayer();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !scene.enabled) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    import("@/scene/stage")
      .then(({ startStage }) => {
        if (cancelled) return;
        stop = startStage({
          canvas,
          projects,
          settings: scene,
          theme,
          reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onReady: () => {
            document.documentElement.dataset.scene = "ready";
            canvas.classList.remove("opacity-0");
          },
          onSelect: openProject,
        });
      })
      .catch((error) => {
        // No WebGL: the poster behind the hero stays visible instead.
        console.warn("3D scene unavailable:", error);
      });

    return () => {
      cancelled = true;
      delete document.documentElement.dataset.scene;
      stop?.();
    };
  }, [openProject]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh w-full opacity-0 transition-opacity duration-700"
    />
  );
}
