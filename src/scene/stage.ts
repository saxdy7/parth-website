import { NoToneMapping, SRGBColorSpace, WebGLRenderer } from "three";

/** Colours arrive on the screen exactly as they are in the picture: no tone mapping, no light effects. */
export function createRenderer(canvas: HTMLCanvasElement, alpha = false) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NoToneMapping;
  return renderer;
}

/** Calls `draw` once per frame, but only while the canvas can be seen. Times are in seconds. */
export function runFrames(canvas: HTMLCanvasElement, draw: (delta: number, elapsed: number) => void, onPause?: () => void) {
  let frame = 0;
  let last = 0;
  let seen = true;
  const step = (now: number) => {
    frame = requestAnimationFrame(step);
    const elapsed = (now - last) / 1000;
    last = now;
    draw(Math.min(0.05, elapsed), elapsed);
  };
  const start = () => {
    cancelAnimationFrame(frame);
    if (!seen || document.hidden) return onPause?.();
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const watcher = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    start();
  });
  const onLost = (event: Event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
  };
  watcher.observe(canvas);
  document.addEventListener("visibilitychange", start);
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", start);
  start();
  return () => {
    cancelAnimationFrame(frame);
    watcher.disconnect();
    document.removeEventListener("visibilitychange", start);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", start);
  };
}
