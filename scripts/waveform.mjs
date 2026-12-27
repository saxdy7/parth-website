// Reads how loud the film behind the showreel button is over time and writes it to src/content/waveform.json.
// The line on /work is made from it.
//
//   npm run waveform
//   npm run waveform -- public/media/another-video.mp4
//
// Needs ffmpeg on your PATH (https://ffmpeg.org).
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const source = process.argv[2] ?? path.join(root, "public", "media", "projects", "sorry-sugar.mp4");
const rate = 8000;
const { status, stdout, stderr } = spawnSync("ffmpeg", ["-v", "error", "-i", source, "-ac", "1", "-ar", String(rate), "-f", "f32le", "-"], { maxBuffer: 1 << 29 });
if (status !== 0 || !stdout?.length) {
  console.error(`Could not read the sound of ${source}\n${stderr ?? ""}`);
  process.exit(1);
}
const samples = new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + (stdout.length & ~3)));
const count = 260;
const size = Math.floor(samples.length / count);
const loud = Array.from({ length: count }, (_, i) => Math.sqrt(samples.subarray(i * size, (i + 1) * size).reduce((sum, value) => sum + value * value, 0) / size));
const sorted = [...loud].sort((a, b) => a - b);
const low = sorted[Math.floor(count * 0.03)];
const high = sorted[Math.floor(count * 0.985)] || 1;
const peaks = loud.map((value) => Number(Math.min(1, Math.max(0, (value - low) / (high - low))).toFixed(3)));
writeFileSync(path.join(root, "src", "content", "waveform.json"), JSON.stringify({ seconds: Number((samples.length / rate).toFixed(1)), peaks }) + "\n");
console.log(`waveform.json: ${count} points from ${(samples.length / rate).toFixed(1)} seconds`);
