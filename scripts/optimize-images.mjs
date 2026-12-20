// Day 5: turns the 2400 px product photos into WebP at the sizes the
// layout actually uses. Originals stay in assets/originals (not served).
//   node scripts/optimize-images.mjs
import sharp from "sharp";
import { readdirSync, mkdirSync } from "node:fs";

const SRC = "assets/originals";
const OUT = "public/images";
export const WIDTHS = [480, 800, 1200];

mkdirSync(OUT, { recursive: true });
for (const file of readdirSync(SRC).filter((f) => f.endsWith(".jpg"))) {
  const name = file.replace(/\.jpg$/, "");
  for (const w of WIDTHS) {
    await sharp(`${SRC}/${file}`).resize({ width: w }).webp({ quality: 72, effort: 6 }).toFile(`${OUT}/${name}-${w}.webp`);
  }
  console.log("optimised", name);
}
