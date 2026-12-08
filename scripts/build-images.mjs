/*
  Resized WebP copies of every raster image under public/, for the custom image loader
  (src/lib/image-loader.ts). Replaces Vercel's on-demand image optimizer, whose quota ran
  out in Dec 2026: past it, /_next/image answered 402 for any size or format it had not
  already stored, and browsers kept that error for a day — so photos went blank.

  Output: public/_img/<width>/<path without extension>.webp, one per width in WIDTHS
  (never enlarged past the source). Generated, not committed (.gitignore); runs before
  `next dev` and `next build`, and skips files that are already newer than their source.
  WIDTHS and the loader's list must match — the loader imports them from widths.json.
*/
import { mkdir, readdir, stat } from "node:fs/promises";
import { availableParallelism } from "node:os";
import { dirname, join, relative } from "node:path";
import sharp from "sharp";
import widths from "../src/lib/image-widths.json" with { type: "json" };

const PUBLIC = join(process.cwd(), "public");
const OUT = join(PUBLIC, "_img");
const RASTER = /\.(jpe?g|png|webp)$/i;
const QUALITY = 82;

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return path === OUT ? [] : walk(path);
      return RASTER.test(entry.name) ? [path] : [];
    }),
  );
  return files.flat();
}

async function newerThan(target, sourceMtime) {
  try {
    return (await stat(target)).mtimeMs >= sourceMtime;
  } catch {
    return false;
  }
}

async function encode(source) {
  const rel = relative(PUBLIC, source).replace(RASTER, ".webp");
  const { mtimeMs } = await stat(source);
  let made = 0;
  for (const width of widths) {
    const target = join(OUT, String(width), rel);
    if (await newerThan(target, mtimeMs)) continue;
    await mkdir(dirname(target), { recursive: true });
    await sharp(source)
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, smartSubsample: true })
      .toFile(target);
    made += 1;
  }
  return made;
}

async function main() {
  const started = Date.now();
  const sources = await walk(PUBLIC);
  const queue = [...sources];
  let made = 0;
  const workers = Array.from({ length: Math.max(2, availableParallelism()) }, async () => {
    for (let source = queue.shift(); source; source = queue.shift()) {
      try {
        const written = await encode(source);
        made += written;
      } catch (error) {
        throw new Error(`build-images: could not encode ${relative(PUBLIC, source)}: ${error.message}`);
      }
    }
  });
  await Promise.all(workers);
  process.stdout.write(
    `build-images: ${sources.length} sources, ${made} files written in ${((Date.now() - started) / 1000).toFixed(1)}s\n`,
  );
}

await main();
