import { CanvasTexture, LinearMipmapLinearFilter, RepeatWrapping } from "three";

type Lettering = { texture: CanvasTexture; aspect: number };

/** One row of huge words that repeats without a visible seam. */
export function letterRow(text: string, font: string, stretch: CanvasFontStretch, spacing: number): Lettering {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d")!;
  const size = 200;
  const setup = () => {
    context.font = font.replace("$", `${size}px`);
    context.fontStretch = stretch;
    context.letterSpacing = `${size * spacing}px`;
    context.fillStyle = "#fff";
  };
  setup();
  const words = `${text.toUpperCase()}  `;
  canvas.width = Math.ceil(context.measureText(words).width);
  canvas.height = Math.ceil(size * 0.8);
  setup();
  context.fillText(words, 0, size * 0.76);
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = 8;
  return { texture, aspect: canvas.width / canvas.height };
}
