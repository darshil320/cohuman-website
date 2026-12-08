"use client";

import type { ImageLoaderProps } from "next/image";
import WIDTHS from "./image-widths.json";

/*
  next/image loader for the pre-built WebP copies (scripts/build-images.mjs writes
  public/_img/<width>/<path>.webp before every dev and build). Vercel's on-demand optimizer
  is no longer used: its quota ran out in Dec 2026 and it answered 402 for anything it had
  not cached. Each requested width maps to the next generated width up, so a srcset never
  points at a file smaller than it asked for. SVGs and anything outside public/ pass
  through untouched; `quality` is fixed at build time.
*/
const RASTER = /\.(jpe?g|png|webp)$/i;

export function bucketWidth(width: number): number {
  return WIDTHS.find((w) => w >= width) ?? WIDTHS[WIDTHS.length - 1];
}

export default function imageLoader({ src, width }: ImageLoaderProps): string {
  if (!src.startsWith("/") || src.startsWith("//") || !RASTER.test(src)) return src;
  const [path] = src.split("?");
  return `/_img/${bucketWidth(width)}${path.replace(RASTER, ".webp")}`;
}
