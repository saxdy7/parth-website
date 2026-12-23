import { CanvasTexture, LinearMipmapLinearFilter, SRGBColorSpace } from "three";

/** Splits a headline into the given number of lines with the most even widths. */
export function balance(text: string, lines: number, width: (line: string) => number): string[] {
  const words = text.split(" ");
  if (lines < 2 || words.length < 2) return [text];
  let best: string[] = [text];
  let widest = Infinity;
  for (let i = 1; i <= words.length - lines + 1; i++) {
    const split = [words.slice(0, i).join(" "), ...balance(words.slice(i).join(" "), lines - 1, width)];
    const size = Math.max(...split.map(width));
    if (size < widest) [best, widest] = [split, size];
  }
  return best;
}

type Lettering = { texture: CanvasTexture; aspect: number };

/** Draws a headline in the site's own font, tightly cropped, ready to stand in the scene. */
export function letterHeadline(text: string, lines: number, family: string, maxSize: number): Lettering {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  const size = 260;
  const setup = () => {
    context.font = `600 ${size}px ${family}`;
    context.fontStretch = "expanded";
    context.letterSpacing = `${-size * 0.045}px`;
    context.textBaseline = "alphabetic";
    context.fillStyle = "#fff";
  };
  setup();
  const rows = balance(text, lines, (line) => context.measureText(line).width);
  const width = Math.max(...rows.map((row) => context.measureText(row).width));
  const leading = size * 0.94;
  const top = size * 0.76;
  const bottom = size * 0.23;
  const scale = Math.min(1, maxSize / width);
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil((top + leading * (rows.length - 1) + bottom) * scale);
  setup();
  context.scale(scale, scale);
  context.textAlign = "center";
  rows.forEach((row, index) => context.fillText(row, width / 2 - size * 0.022, top + index * leading));
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  return { texture, aspect: canvas.width / canvas.height };
}

/** The film leader that counts down before the first film starts. */
export function createLeader(family: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 466;
  const context = canvas.getContext("2d")!;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  const draw = (seconds: number, from: number) => {
    const { width, height } = canvas;
    const x = width / 2;
    const y = height / 2;
    const number = Math.max(1, from - Math.floor(seconds));
    const turn = (seconds % 1) * Math.PI * 2 - Math.PI / 2;
    const flicker = 0.86 + 0.14 * Math.random();
    const grey = (value: number) => `rgb(${value * flicker} ${value * flicker} ${value * 0.97 * flicker})`;
    context.fillStyle = grey(214);
    context.fillRect(0, 0, width, height);
    context.fillStyle = grey(158);
    context.beginPath();
    context.moveTo(x, y);
    context.arc(x, y, width, -Math.PI / 2, turn);
    context.fill();
    context.strokeStyle = grey(46);
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, y);
    context.lineTo(width, y);
    context.moveTo(x, 0);
    context.lineTo(x, height);
    context.stroke();
    context.strokeStyle = grey(240);
    context.lineWidth = 9;
    for (const radius of [150, 178]) {
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.stroke();
    }
    context.strokeStyle = grey(30);
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + Math.cos(turn) * width, y + Math.sin(turn) * width);
    context.stroke();
    context.fillStyle = grey(22);
    context.font = `700 250px ${family}`;
    context.textAlign = "center";
    context.textBaseline = "alphabetic";
    context.fillText(String(number), x, y + 90);
    texture.needsUpdate = true;
  };
  return { texture, aspect: canvas.width / canvas.height, draw };
}

/** The empty screen at the end: warm lamp light with the contact headline on it. */
export function letterSlate(text: string, family: string, aspect: number) {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = Math.round(1280 / aspect);
  const context = canvas.getContext("2d")!;
  const { width, height } = canvas;
  const lamp = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width * 0.62);
  lamp.addColorStop(0, "#d3d1ca");
  lamp.addColorStop(1, "#8d8c88");
  context.fillStyle = lamp;
  context.fillRect(0, 0, width, height);
  context.fillStyle = "#121312";
  let size = 170;
  let rows: string[] = [];
  for (; size > 40; size -= 6) {
    context.font = `600 ${size}px ${family}`;
    context.fontStretch = "expanded";
    context.letterSpacing = `${-size * 0.045}px`;
    rows = balance(text, 2, (line) => context.measureText(line).width);
    if (Math.max(...rows.map((row) => context.measureText(row).width)) < width * 0.84) break;
  }
  context.textBaseline = "alphabetic";
  rows.forEach((row, index) => context.fillText(row, width * 0.075, height - height * 0.13 - (rows.length - 1 - index) * size * 0.98));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  return { texture, aspect };
}
