import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { buildCollectionMenu } from "./collection-menu";
import { LocalCatalogRepository } from "./local-repository";
import { pieceImages, pieceLeadImage, pieceSchema, piecesSchema, pieceSizeLabel } from "./piece-schema";

const repo = new LocalCatalogRepository();

const valid = {
  slug: "loop",
  name: "LOOP",
  type: "Executive desk",
  group: "designer-collab",
  tagline: "A long executive top.",
  about: "LOOP balances an open leg against a pedestal.",
  size: { w: [2400], d: [1100], h: [800] },
  scene: { src: "/pieces/loop/scene.jpg", alt: "LOOP in a cabin" },
  views: [{ src: "/pieces/loop/front.jpg", alt: "LOOP from the front", label: "Front" }],
};

describe("pieceSchema", () => {
  it("accepts a catalogue piece", () => {
    expect(pieceSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects an unknown group", () => {
    expect(pieceSchema.safeParse({ ...valid, group: "tables" }).success).toBe(false);
  });

  it("rejects a view without alt text", () => {
    const views = [{ ...valid.views[0], alt: " " }];
    expect(pieceSchema.safeParse({ ...valid, views }).success).toBe(false);
  });

  it("rejects an image outside public/", () => {
    const scene = { ...valid.scene, src: "https://example.com/a.jpg" };
    expect(pieceSchema.safeParse({ ...valid, scene }).success).toBe(false);
  });

  it("rejects duplicate slugs", () => {
    expect(piecesSchema.safeParse([valid, valid]).success).toBe(false);
  });
});

describe("pieceSizeLabel", () => {
  it("prints width × depth × height in millimetres", () => {
    expect(pieceSizeLabel({ w: [2400], d: [1100], h: [800] })).toBe("2400 × 1100 × 800 mm");
  });

  it("lists every value the catalogue offers on an axis", () => {
    expect(pieceSizeLabel({ w: [900, 1400, 2000], d: [750], h: [750] })).toBe(
      "900 / 1400 / 2000 × 750 × 750 mm",
    );
  });
});

describe("src/data/pieces.json", () => {
  it("carries the catalogue's eight Designer collab pieces, in its order", async () => {
    const pieces = await repo.getPieces();
    expect(pieces.filter((p) => p.group === "designer-collab").map((p) => p.slug)).toEqual([
      "arq",
      "loop",
      "duet",
      "axen",
      "mellow",
      "modo",
      "orca",
      "ren",
    ]);
  });

  it("points every image at a file that exists", async () => {
    const pieces = await repo.getPieces();
    const images = pieces.flatMap(pieceImages);
    for (const image of images) {
      expect(existsSync(join(process.cwd(), "public", image.src)), image.src).toBe(true);
    }
  });

  it("lists Type A under workstations as drawings only, with the catalogue's three sizes", async () => {
    const typeA = await repo.getPiece("type-a");
    expect(typeA?.group).toBe("workstations");
    expect(typeA?.scene).toBeUndefined();
    expect(typeA?.parts?.map((part) => pieceSizeLabel(part.size))).toEqual([
      "2400 × 1200 × 750\u00A0mm",
      "2100 × 800 × 750\u00A0mm",
      "1700 × 400 × 650\u00A0mm",
    ]);
  });

  it("keeps counted or heritage claims out of the copy", async () => {
    const pieces = await repo.getPieces();
    for (const piece of pieces) {
      const copy = `${piece.tagline} ${piece.about}`;
      expect(copy, piece.slug).not.toMatch(/\bsince\b|years|Furniture Concepts/i);
    }
  });
});

describe("seating lineup (meeting of 27 Nov 2026)", () => {
  it("lists Ergohuman, Novo/Ovo, Vertic, Zeta and Alex, and no Spectrum", async () => {
    const pieces = await repo.getPieces();
    expect(pieces.filter((p) => p.group === "seating").map((p) => p.name)).toEqual([
      "Ergohuman",
      "Novo/Ovo",
      "Vertic",
      "Zeta",
      "Alex",
    ]);
    expect(pieces.some((p) => /spectrum/i.test(p.name))).toBe(false);
  });

  it("marks the chairs without photographs as pending and gives them no invented specification", async () => {
    const pieces = await repo.getPieces();
    for (const slug of ["novo-ovo", "vertic"]) {
      const piece = pieces.find((p) => p.slug === slug)!;
      expect(piece.imagePending, slug).toBe(true);
      expect(piece.views, slug).toEqual([]);
      expect(pieceLeadImage(piece), slug).toBeNull();
      expect(piece.size, slug).toBeUndefined();
      expect(piece.availableAs, slug).toBeUndefined();
    }
  });

  it("shows Zeta and Alex with their own photographs (1 Dec 2026)", async () => {
    const pieces = await repo.getPieces();
    for (const slug of ["zeta", "alex"]) {
      const piece = pieces.find((p) => p.slug === slug)!;
      expect(piece.imagePending, slug).toBeUndefined();
      expect(piece.views.length, slug).toBeGreaterThan(2);
    }
  });

  it("refuses a piece with no picture that is not marked pending", () => {
    const bare = { slug: "x", name: "X", type: "Chair", group: "seating", tagline: "t", about: "a", views: [] };
    expect(piecesSchema.safeParse([bare]).success).toBe(false);
    expect(piecesSchema.safeParse([{ ...bare, imagePending: true }]).success).toBe(true);
  });
});

describe("card hover pictures (meeting of 27 Nov 2026)", () => {
  it("swaps a white-background card to its room shot only where both show the same product", async () => {
    const pieces = await repo.getPieces();
    const groups = buildCollectionMenu({ collections: [], pieces, series: [] });
    const items = groups.find((g) => g.id === "designer-collab")!.items;

    // Reviewed by eye on 27 Nov 2026: seven pairs match; DUET's renders are the three seater,
    // its room shot the two seater, so it has no hover until a matching render arrives.
    expect(items.find((i) => i.slug === "duet")?.hoverImage).toBeUndefined();
    for (const slug of ["arq", "loop", "axen", "mellow", "modo", "orca", "ren"]) {
      expect(items.find((i) => i.slug === slug)?.hoverImage?.kind, slug).toBe("scene");
    }
  });
});
