// Turns one source video into the three web files a project needs.
//
//   npm run add-video -- <source> <slug> [--start 0] [--length 30] [--poster 5]
//   npm run add-video -- "D:/exports/my-reel.mp4" my-reel --poster 7.5
//
// --start / --length   use only part of the video (seconds)
// --poster             the moment used for the poster and the loop
//
// Writes to public/media/projects:
//   <slug>.mp4        full video, 720p, plays in the player
//   <slug>-loop.mp4   5 s silent loop, plays on the screens in the 3D hall
//   <slug>.webp       poster, used in the list, in the 3D hall and in link previews
//
// Needs ffmpeg on your PATH (https://ffmpeg.org).
import { execFile } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";

const run = promisify(execFile);
const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    start: { type: "string", default: "0" },
    length: { type: "string" },
    poster: { type: "string", default: "1" },
  },
});
const [source, slug] = positionals;
const { start, length } = values;
const posterAt = String(Number(start) + Number(values.poster));

if (!source || !slug) {
  console.error("Usage: npm run add-video -- <source> <slug> [--start 0] [--length 30] [--poster 5]");
  process.exit(1);
}
if (!/^[a-z0-9-]+$/.test(slug)) {
  console.error(`"${slug}" is not a valid slug. Use lowercase letters, numbers and hyphens.`);
  process.exit(1);
}

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(root, "public", "media", "projects");
const out = (suffix) => path.join(outDir, `${slug}${suffix}`);
const ffmpeg = (...args) => run("ffmpeg", ["-v", "error", "-y", ...args]);
const web = ["-c:v", "libx264", "-preset", "fast", "-pix_fmt", "yuv420p", "-movflags", "+faststart"];

await mkdir(outDir, { recursive: true });

const { stdout } = await run("ffprobe", [
  "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", source,
]);
const [width, height] = stdout.trim().split("x").map((n) => parseInt(n, 10));
const wide = width > height;

await ffmpeg(
  "-ss", start, ...(length ? ["-t", length] : []), "-i", source,
  "-vf", wide ? "scale=-2:'min(720,ih)'" : "scale='min(720,iw)':-2",
  ...web, "-crf", "26", "-c:a", "aac", "-b:a", "128k", out(".mp4"),
);
await ffmpeg(
  "-ss", posterAt, "-t", "5", "-i", source,
  "-an", "-vf", `scale=${wide ? 960 : 540}:-2,fps=30`, ...web, "-crf", "26", out("-loop.mp4"),
);
await ffmpeg(
  "-ss", posterAt, "-i", source,
  "-frames:v", "1", "-vf", `scale=${wide ? 1280 : 720}:-2`, "-c:v", "libwebp", "-quality", "80", out(".webp"),
);

console.log(`${slug}: ${width}x${height}, done.`);
console.log(`Now add it to src/content/projects.ts with aspect: ${width} / ${height}`);
