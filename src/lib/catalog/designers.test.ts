import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { designerSchema, designersSchema } from "./designer-schema";
import { LocalCatalogRepository } from "./local-repository";

const repo = new LocalCatalogRepository();

const valid = {
  slug: "parth-makwana",
  name: "Parth Makwana",
  title: "Strategic design partner",
  studio: "ONEISTOONE design",
  bio: "Designed Collection 1.",
  collection: { group: "designer-collab", label: "Collection 1" },
};

describe("designerSchema", () => {
  it("accepts a complete designer, with the photo optional", () => {
    expect(designerSchema.parse(valid)).toEqual(valid);
    const withPhoto = { ...valid, photo: { src: "/designers/parth-makwana.jpg", alt: "Parth Makwana" } };
    expect(designerSchema.parse(withPhoto).photo?.src).toBe("/designers/parth-makwana.jpg");
  });

  it("rejects a photo outside public/designers and a missing alt", () => {
    expect(() => designerSchema.parse({ ...valid, photo: { src: "/founders/x.jpg", alt: "x" } })).toThrow();
    expect(() => designerSchema.parse({ ...valid, photo: { src: "/designers/x.jpg", alt: "" } })).toThrow();
  });

  it("rejects duplicate slugs", () => {
    expect(() => designersSchema.parse([valid, valid])).toThrow(/unique/);
  });
});

describe("designers.json", () => {
  it("lists Parth Makwana as the strategic design partner", async () => {
    const designers = await repo.getDesigners();
    const parth = designers.find((d) => d.slug === "parth-makwana");
    expect(parth?.title).toBe("Strategic design partner");
  });

  it("credits only designers the catalogue pieces name, and every piece's designer has an entry", async () => {
    const [designers, pieces] = await Promise.all([repo.getDesigners(), repo.getPieces()]);
    const names = new Set(designers.map((d) => d.name));
    for (const piece of pieces) if (piece.designer) expect(names.has(piece.designer), piece.slug).toBe(true);
  });

  it("points a photo at a file that exists, when it names one", async () => {
    for (const d of await repo.getDesigners()) {
      if (d.photo) expect(existsSync(join(process.cwd(), "public", d.photo.src)), d.photo.src).toBe(true);
    }
  });

  it("names no studio and shows no write-up until the client supplies one (1 Dec 2026)", async () => {
    const parth = (await repo.getDesigners()).find((d) => d.slug === "parth-makwana");
    expect(parth?.studio).toBeUndefined();
    expect(parth?.bio).toBeUndefined();
  });

  it("makes no heritage or counted claim about the designer", async () => {
    for (const d of await repo.getDesigners()) {
      expect(d.bio ?? "").not.toMatch(/furniture concepts|\b\d+\+?\s*(years|clients|projects|awards)\b/i);
    }
  });
});
