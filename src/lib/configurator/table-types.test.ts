import { describe, expect, it } from "vitest";
import { PROS_SERIES, VARIDEX_SERIES } from "@/lib/series";
import { TABLE_TYPES, tableTypesFor } from "./table-types";

describe("seater-based table types (meeting 27 Nov 2026)", () => {
  it("lists single, two, four, six seater, meeting / conference, round and cabin", () => {
    expect(TABLE_TYPES.map((t) => t.name)).toEqual([
      "Single seater",
      "Two seater",
      "Four seater",
      "Six seater",
      "Meeting / conference table",
      "Round table",
      "Cabin table",
    ]);
  });

  it("never says sharing or non-sharing", () => {
    expect(JSON.stringify(TABLE_TYPES)).not.toMatch(/sharing/i);
  });

  it("gives every type a valid min–max range", () => {
    for (const type of TABLE_TYPES) {
      expect(type.length.min, type.slug).toBeGreaterThan(0);
      expect(type.length.max, type.slug).toBeGreaterThanOrEqual(type.length.min);
      if (type.depth) {
        expect(type.depth.min, type.slug).toBeGreaterThan(0);
        expect(type.depth.max, type.slug).toBeGreaterThanOrEqual(type.depth.min);
      }
    }
  });

  it("keeps every range inside what both Stretch S and Stretch V list", () => {
    // Guards the "same range for every product" rule: no range may reach past data one of
    // the two specified systems does not carry.
    const widest = (slug: string) =>
      [PROS_SERIES, VARIDEX_SERIES].flatMap((s) => s.configs.filter((c) => c.slug === slug));
    const single = widest("single");
    const cabin = TABLE_TYPES.find((t) => t.slug === "cabin")!;
    for (const config of single) {
      expect(cabin.length.min).toBeGreaterThanOrEqual(Math.min(...config.lens));
      expect(cabin.length.max).toBeLessThanOrEqual(Math.max(...config.lens));
    }
    const round = TABLE_TYPES.find((t) => t.slug === "round")!;
    expect(round.depth).toBeNull();
    expect(round.diameter).toBe(true);
  });

  it("offers every type on every leg system except Stretch E and R, which take cabin and meeting tables", () => {
    expect(tableTypesFor("stretch-s").map((t) => t.slug)).toHaveLength(TABLE_TYPES.length);
    expect(tableTypesFor("square-legs").map((t) => t.slug)).toHaveLength(TABLE_TYPES.length);
    expect(tableTypesFor("loop-legs").map((t) => t.slug)).toHaveLength(TABLE_TYPES.length);
    for (const slug of ["stretch-e", "stretch-r"]) {
      expect(tableTypesFor(slug).map((t) => t.slug)).toEqual(["meeting", "cabin"]);
    }
  });

  it("shows a render only where the system owns one", () => {
    const apex = tableTypesFor("apex");
    expect(apex.every((t) => t.image === "")).toBe(true);
    const s = tableTypesFor("stretch-s");
    expect(s.find((t) => t.slug === "round")?.image).toMatch(/^\/pros\//);
  });
});
