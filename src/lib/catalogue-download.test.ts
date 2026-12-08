import { statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CATALOGUE } from "./catalogue-download";

const publicPath = (href: string) => join(process.cwd(), "public", href);

describe("catalogue download", () => {
  it("serves a PDF that exists", () => {
    expect(CATALOGUE.href).toMatch(/^\/catalogue\/.+\.pdf$/);
    expect(statSync(publicPath(CATALOGUE.href)).isFile()).toBe(true);
  });

  it("quotes the file's real size", () => {
    const mb = statSync(publicPath(CATALOGUE.href)).size / 1_000_000;
    expect(CATALOGUE.sizeLabel).toBe(`${mb.toFixed(1)} MB`);
  });

  it("has a cover and previews on disk", () => {
    for (const src of [CATALOGUE.cover.src, ...CATALOGUE.previews.map((p) => p.src)]) {
      expect(statSync(publicPath(src)).isFile(), src).toBe(true);
    }
  });
});
