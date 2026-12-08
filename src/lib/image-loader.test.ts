import { describe, expect, it } from "vitest";
import imageLoader, { bucketWidth } from "./image-loader";

describe("image loader", () => {
  it("maps a width to the next generated width up", () => {
    expect(bucketWidth(140)).toBe(384);
    expect(bucketWidth(640)).toBe(640);
    expect(bucketWidth(828)).toBe(1080);
    expect(bucketWidth(3840)).toBe(1920);
  });

  it("points rasters at the pre-built WebP", () => {
    expect(imageLoader({ src: "/projects/google/01.jpg", width: 750 })).toBe("/_img/1080/projects/google/01.webp");
    expect(imageLoader({ src: "/icon.png", width: 32 })).toBe("/_img/384/icon.webp");
  });

  it("leaves SVGs and remote images alone", () => {
    expect(imageLoader({ src: "/brand/logo-primary.svg", width: 384 })).toBe("/brand/logo-primary.svg");
    expect(imageLoader({ src: "https://example.com/a.jpg", width: 384 })).toBe("https://example.com/a.jpg");
  });
});
