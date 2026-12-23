"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content";

const initials = site.name.split(/\s+/).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");

/** The spot in the letters with the most ink around it. The page opens from here. */
function thickestSpot(family: string, size: number) {
  const step = size / 90;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const width = (canvas.width = Math.ceil((size * 2.4) / step));
  const height = (canvas.height = Math.ceil((size * 1.2) / step));
  context.font = `700 ${size / step}px ${family}`;
  context.fontStretch = "expanded";
  context.textAlign = "center";
  context.fillText(initials, width / 2, height / 2 + (0.36 * size) / step);
  const { data } = context.getImageData(0, 0, width, height);
  const depth = Float32Array.from({ length: width * height }, (_, i) => (data[i * 4 + 3] > 128 ? 1e3 : 0));
  const look = (i: number, ...others: number[]) => {
    for (const other of others) depth[i] = Math.min(depth[i], (depth[other] ?? 0) + 1);
  };
  for (let i = 0; i < depth.length; i++) look(i, i - 1, i - width);
  for (let i = depth.length - 1; i >= 0; i--) look(i, i + 1, i + width);
  let best = 0;
  depth.forEach((value, i) => {
    if (value > depth[best]) best = i;
  });
  return { x: ((best % width) - width / 2) * step, y: (Math.floor(best / width) - height / 2) * step, radius: Math.max(1, depth[best] * step * 0.7) };
}

/** The initials draw themselves while the 3D loads. Then they become a window that opens onto the page. */
export function Loader() {
  const box = useRef<HTMLDivElement>(null);
  const hole = useRef<SVGGElement>(null);
  const [state, setState] = useState<"drawing" | "opening" | "gone">("drawing");

  useEffect(() => {
    const root = document.documentElement;
    const started = performance.now();
    let frame = 0;
    let timer = 0;
    let over = false;
    root.dataset.loader = "on";

    const finish = () => {
      delete root.dataset.loader;
      setState("gone");
    };
    const open = () => {
      if (over || !box.current) return;
      over = true;
      window.dispatchEvent(new Event("loader:open"));
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
      setState("opening");
      const text = hole.current!.querySelector("text")!;
      const style = getComputedStyle(text);
      const spot = thickestSpot(style.fontFamily, parseFloat(style.fontSize));
      const x = window.innerWidth / 2 + spot.x;
      const y = window.innerHeight / 2 + spot.y;
      const far = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const full = (far / spot.radius) * 1.1;
      const begin = performance.now();
      const grow = (now: number) => {
        const t = Math.min(1, Math.max(0, now - begin) / 1250);
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const scale = Math.pow(full, eased);
        hole.current?.setAttribute("transform", `translate(${x} ${y}) scale(${scale}) translate(${-x} ${-y})`);
        if (t < 1) frame = requestAnimationFrame(grow);
        else finish();
      };
      frame = requestAnimationFrame(grow);
    };
    // The drawing is finished once before the window opens, unless the visitor asked for another part of the page.
    const wait = () => {
      const least = window.location.hash || window.scrollY > 50 ? 300 : 1700;
      window.clearTimeout(timer);
      timer = window.setTimeout(open, Math.max(0, least - (performance.now() - started)));
    };
    if (root.dataset.scene === "ready" || root.dataset.scene === "off") wait();
    window.addEventListener("scene:ready", wait);
    const latest = window.setTimeout(open, 7000);

    return () => {
      over = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(latest);
      window.removeEventListener("scene:ready", wait);
      delete root.dataset.loader;
    };
  }, []);

  if (state === "gone") return null;
  const letters = { x: "50%", y: "50%", dy: "0.36em", textAnchor: "middle" } as const;
  return (
    <div ref={box} className="loader fixed inset-0 z-50" data-state={state} role="status">
      <span className="sr-only">Loading</span>
      <svg aria-hidden="true" className="size-full">
        <mask id="loader-window" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#fff" />
          <g ref={hole} className="loader-hole">
            <text {...letters} fill="#000">{initials}</text>
          </g>
        </mask>
        <rect width="100%" height="100%" className="fill-accent" mask="url(#loader-window)" />
        <text {...letters} className="loader-lines">{initials}</text>
      </svg>
    </div>
  );
}
