// Finds the pen strokes in handwriting: the letters are drawn on a canvas, thinned
// down to a line of single pixels, and that line is followed from left to right.

export type Writing = { width: number; height: number; baseline: number; left: number; strokes: { d: string; length: number }[]; total: number };

const cache = new Map<string, Writing>();
export const writingSize = 160;

export function traceWriting(text: string, family: string): Writing {
  const known = cache.get(text + family);
  if (known) return known;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  const font = `400 ${writingSize}px ${family}`;
  context.font = font;
  const size = context.measureText(text);
  const pad = 26;
  const left = pad + Math.ceil(Math.max(0, size.actualBoundingBoxLeft));
  const baseline = pad + Math.ceil(size.actualBoundingBoxAscent);
  const width = (canvas.width = left + Math.ceil(Math.max(size.width, size.actualBoundingBoxRight)) + pad);
  const height = (canvas.height = baseline + Math.ceil(size.actualBoundingBoxDescent) + pad);
  context.font = font;
  context.fillText(text, left, baseline);
  const { data } = context.getImageData(0, 0, width, height);
  const ink = Uint8Array.from({ length: width * height }, (_, i) => (data[i * 4 + 3] > 110 ? 1 : 0));

  // ---- thinning (Zhang and Suen, 1984)
  const around = [-width, -width + 1, 1, width + 1, width, width - 1, -1, -width - 1];
  for (let changed = true; changed; ) {
    changed = false;
    for (const pass of [0, 1]) {
      const remove: number[] = [];
      for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
          const i = y * width + x;
          if (!ink[i]) continue;
          const p = around.map((step) => ink[i + step]);
          const count = p.reduce((sum, value) => sum + value, 0);
          if (count < 2 || count > 6) continue;
          let turns = 0;
          for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) turns += 1;
          if (turns !== 1) continue;
          if (pass === 0 ? p[0] * p[2] * p[4] || p[2] * p[4] * p[6] : p[0] * p[2] * p[6] || p[0] * p[4] * p[6]) continue;
          remove.push(i);
        }
      }
      if (remove.length) changed = true;
      for (const i of remove) ink[i] = 0;
    }
  }

  // ---- following the line, always as straight on as possible
  const left2right: number[] = [];
  for (let x = 0; x < width; x++) for (let y = 0; y < height; y++) if (ink[y * width + x]) left2right.push(y * width + x);
  const fresh = new Set(left2right);
  const next = (i: number) => around.map((step) => i + step).filter((other) => fresh.has(other));
  const strokes: Writing["strokes"] = [];
  let total = 0;
  while (fresh.size) {
    const first = left2right.find((i) => fresh.has(i))!;
    // A pen starts at a loose end if there is one nearby.
    const start = left2right.find((i) => fresh.has(i) && (i % width) - (first % width) < 46 && next(i).length === 1) ?? first;
    const path = [start];
    fresh.delete(start);
    for (let here = start; ; ) {
      const options = next(here);
      if (!options.length) break;
      const back = path[Math.max(0, path.length - 7)];
      const dx = (here % width) - (back % width);
      const dy = Math.floor(here / width) - Math.floor(back / width);
      const straight = (other: number) => {
        const ox = (other % width) - (here % width);
        const oy = Math.floor(other / width) - Math.floor(here / width);
        return (ox * dx + oy * dy) / Math.hypot(ox, oy);
      };
      const best = options.reduce((a, b) => (straight(b) > straight(a) ? b : a));
      // Neighbours of the taken pixel belong to the same bit of line.
      for (const other of options) if (other !== best && Math.abs(other - best) === 1) fresh.delete(other);
      path.push(best);
      fresh.delete(best);
      here = best;
    }
    if (path.length < 5 && strokes.length) continue;
    const points = path.filter((_, i) => i % 3 === 0 || i === path.length - 1).map((i) => `${i % width} ${Math.floor(i / width)}`);
    if (points.length === 1) points.push(points[0]);
    strokes.push({ d: `M${points.join("L")}`, length: path.length });
    total += path.length;
  }
  const writing = { width, height, baseline, left, strokes, total };
  cache.set(text + family, writing);
  return writing;
}
