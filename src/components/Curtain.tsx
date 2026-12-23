"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site, theme } from "@/content";

const initials = site.name.split(/\s+/).slice(0, 2).map((word) => word.charAt(0).toUpperCase()).join("");

/** The spot in the letters with the most ink around it. The window opens and closes here. */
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

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

type State =
  /** the initials draw themselves on the accent colour and fill up while the page gets ready */
  | "drawing"
  /** the full letters become a window that grows until the page is free */
  | "opening"
  | "gone"
  /** on the way to another page: they grow over this one */
  | "closing";

/** Loading screen and page change in one. It lives in the layout, so it stays while the page under it changes. */
export function Curtain() {
  const path = usePathname();
  const router = useRouter();
  const picture = useRef<HTMLCanvasElement>(null);
  const cover = useRef<HTMLSpanElement>(null);
  const goal = useRef<string | null>(null);
  // A shared link to a single film opens at once.
  const [state, setState] = useState<State>(() => (path.startsWith("/work/") ? "gone" : "drawing"));

  // ---- links to other pages
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element).closest?.("a");
      if (!link || link.target || link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      event.preventDefault();
      const href = link.pathname + link.search + link.hash;
      if (goal.current) return;
      if (still()) return router.push(href);
      goal.current = href;
      router.prefetch(href);
      setState("closing");
    };
    window.addEventListener("click", onClick);
    return () => window.removeEventListener("click", onClick);
  }, [router]);

  // ---- the letters grow: as a window (opening) or as a cover (closing)
  // Drawn on a canvas in one go per frame, because browsers paint very large SVG letters in visible pieces.
  useLayoutEffect(() => {
    if (state !== "opening" && state !== "closing") return;
    const canvas = picture.current!;
    const context = canvas.getContext("2d")!;
    const { fontFamily, fontSize } = getComputedStyle(canvas);
    const size = parseFloat(fontSize);
    const [width, height] = [window.innerWidth, window.innerHeight];
    const sharp = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = width * sharp;
    canvas.height = height * sharp;
    const spot = thickestSpot(fontFamily, size);
    const x = width / 2 + spot.x;
    const y = height / 2 + spot.y;
    const far = Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
    const full = (far / spot.radius) * 1.1;
    const opening = state === "opening";
    const small = opening ? 1 : 0.06;
    const time = opening ? 1250 : 900;

    // `ink`: how much of the dark letters is still in the window.
    const draw = (scale: number, ink = 0) => {
      context.setTransform(sharp, 0, 0, sharp, 0, 0);
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, width, height);
      context.fillStyle = theme.colors.accent;
      if (opening) {
        context.fillRect(0, 0, width, height);
        context.globalCompositeOperation = "destination-out";
      }
      context.translate(x, y);
      context.scale(scale, scale);
      context.translate(-x, -y);
      context.font = `700 ${size}px ${fontFamily}`;
      context.fontStretch = "expanded";
      context.textAlign = "center";
      context.fillText(initials, width / 2, height / 2 + 0.36 * size);
      if (ink > 0) {
        context.globalCompositeOperation = "source-over";
        context.globalAlpha = ink;
        context.fillStyle = theme.colors.onAccent;
        context.fillText(initials, width / 2, height / 2 + 0.36 * size);
        context.globalAlpha = 1;
      }
    };

    let frame = 0;
    let begin = 0;
    const grow = (now: number) => {
      begin ||= now;
      const t = Math.min(1, (now - begin) / time);
      draw(small * Math.pow(full / small, ease(t)), opening ? Math.max(0, 1 - (now - begin) / 320) : 0);
      if (t < 1) frame = requestAnimationFrame(grow);
      else if (opening) setState("gone");
      else {
        setState("drawing");
        router.push(goal.current!);
      }
    };
    draw(small, opening ? 1 : 0);
    frame = requestAnimationFrame(grow);
    return () => cancelAnimationFrame(frame);
  }, [state, router]);

  // ---- waiting for the page and its 3D
  useEffect(() => {
    if (state !== "drawing") return;
    // Still on the old page.
    if (goal.current && new URL(goal.current, window.location.href).pathname !== window.location.pathname) return;
    const root = document.documentElement;
    const travelling = Boolean(goal.current);
    const started = performance.now();
    let timer = 0;
    root.dataset.loader = "on";

    const open = () => {
      goal.current = null;
      const { hash } = window.location;
      if (travelling && hash) document.querySelector(hash)?.scrollIntoView({ behavior: "instant" });
      delete root.dataset.loader;
      window.dispatchEvent(new Event("loader:open"));
      setState(still() ? "gone" : "opening");
    };
    // The letters are always drawn and full before the window opens.
    let filling: Animation | undefined;
    const fill = () => {
      const plate = cover.current;
      if (!plate || still()) return open();
      if (filling) return;
      const now = getComputedStyle(plate).transform;
      filling = plate.animate([{ transform: now }, { transform: "translateY(-1.1em)" }], { duration: 420, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" });
      filling.onfinish = open;
    };
    const wait = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(fill, Math.max(0, (travelling ? 550 : 950) - (performance.now() - started)));
    };
    const needsScene = document.querySelector("canvas[data-stage]");
    if (!needsScene || root.dataset.scene === "ready" || root.dataset.scene === "off") wait();
    window.addEventListener("scene:ready", wait);
    const latest = window.setTimeout(open, 7000);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(latest);
      if (filling) filling.onfinish = null;
      window.removeEventListener("scene:ready", wait);
      delete root.dataset.loader;
    };
  }, [state, path]);

  if (state === "gone") return null;
  return (
    <div className="loader fixed inset-0 z-50" data-state={state} role="status">
      <span className="sr-only">Loading</span>
      {state === "drawing" ? (
        <div aria-hidden="true" className="loader-letters relative size-full overflow-hidden bg-accent">
          <svg className="absolute inset-0 size-full"><text x="50%" y="50%" dy="0.36em" textAnchor="middle" fill="var(--on-accent)">{initials}</text></svg>
          {/* In the colour of the background. It moves up and uncovers the full letters. */}
          <span ref={cover} className="loader-cover" />
          <svg className="absolute inset-0 size-full"><text x="50%" y="50%" dy="0.36em" textAnchor="middle" className="loader-lines">{initials}</text></svg>
        </div>
      ) : (
        <canvas ref={picture} aria-hidden="true" className="loader-letters size-full" />
      )}
    </div>
  );
}
