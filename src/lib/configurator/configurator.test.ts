import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  SYSTEMS,
  WORKING_HEIGHT_MM,
  defaultSpecification,
  resolveSpecification,
  summaryRows,
  summarySubject,
  summaryText,
  withSystem,
  withTable,
} from "./index";

const exists = (src: string) => existsSync(join(process.cwd(), "public", src));

describe("configurator systems (catalogue v31, reviews of Nov 2026)", () => {
  it("offers the seven catalogue systems, then square and loop legs", () => {
    expect(SYSTEMS.map((s) => s.name)).toEqual([
      "Stretch S",
      "Stretch V",
      "Stretch F",
      "Apex",
      "Element",
      "Stretch E",
      "Stretch R",
      "Square legs",
      "Loop legs",
    ]);
  });

  it("points every leg picture at a file that exists", () => {
    for (const system of SYSTEMS) if (system.legImage) expect(exists(system.legImage), system.legImage).toBe(true);
  });

  it("shows square and loop legs with their own leg picture and a photograph", () => {
    for (const slug of ["square-legs", "loop-legs"]) {
      const system = SYSTEMS.find((s) => s.slug === slug)!;
      expect(system.legImage && exists(system.legImage), slug).toBeTruthy();
      expect(system.photo && exists(system.photo.src), slug).toBeTruthy();
      expect(system.note).not.toMatch(/to come/i);
    }
  });

  it("keeps the frame finish within the new system's shades when the system changes", () => {
    const spec = withSystem(defaultSpecification("stretch-s"), "stretch-f");
    expect(resolveSpecification(spec).frameShade?.name).toBe("Orange");
  });
});

describe("range sizes", () => {
  it("quotes any millimetre value inside the range at the 750 mm working height", () => {
    const spec = { ...defaultSpecification("stretch-s"), lengthMm: 1897, depthMm: 643 };
    const resolved = resolveSpecification(spec);
    expect(resolved.length).toBe(1897);
    expect(resolved.depth).toBe(643);
    expect(resolved.size).toBe(`1897 × 643 × ${WORKING_HEIGHT_MM} mm`);
  });

  it("pulls a stale size back inside the range of the table type", () => {
    const spec = { ...defaultSpecification("stretch-s"), lengthMm: 99999, depthMm: 1 };
    const resolved = resolveSpecification(spec);
    expect(resolved.length).toBe(resolved.top?.length.max);
    expect(resolved.depth).toBe(resolved.top?.depth?.min);
  });

  it("starts a newly picked table type at its minimum size", () => {
    const base = defaultSpecification("stretch-s");
    const meeting = resolveSpecification(base).tables.find((t) => t.slug === "meeting")!;
    const next = resolveSpecification(withTable(base, meeting));
    expect(next.top?.slug).toBe("meeting");
    expect(next.length).toBe(2400);
    expect(next.depth).toBe(1200);
  });

  it("quotes a round table as a diameter, with no depth", () => {
    const base = defaultSpecification("stretch-s");
    const round = resolveSpecification(base).tables.find((t) => t.slug === "round")!;
    const resolved = resolveSpecification({ ...withTable(base, round), lengthMm: 897 });
    expect(resolved.depth).toBeNull();
    expect(resolved.size).toBe(`Ø897 × ${WORKING_HEIGHT_MM} mm`);
  });

  it("gives every system, square and loop legs included, sizes from the same ranges", () => {
    const rangeOf = (slug: string) => {
      const top = resolveSpecification(defaultSpecification(slug)).tables.find((t) => t.slug === "cabin")!;
      return JSON.stringify([top.length, top.depth]);
    };
    const reference = rangeOf("stretch-s");
    for (const system of SYSTEMS) expect(rangeOf(system.slug), system.slug).toBe(reference);
  });
});

describe("table types per system", () => {
  it("gives Stretch E and R conference and cabin tables", () => {
    for (const slug of ["stretch-e", "stretch-r"]) {
      const resolved = resolveSpecification(defaultSpecification(slug));
      expect(resolved.tables.map((t) => t.name)).toEqual(["Meeting / conference table", "Cabin table"]);
    }
  });

  it("lends other systems the types and ranges but never Stretch S's renders", () => {
    const resolved = resolveSpecification(defaultSpecification("apex"));
    expect(resolved.tables.length).toBeGreaterThan(0);
    expect(resolved.tables.every((t) => t.image === "")).toBe(true);
  });

  it("offers square and loop legs the full list now, not 'details to come'", () => {
    for (const slug of ["square-legs", "loop-legs"]) {
      const resolved = resolveSpecification(defaultSpecification(slug));
      expect(resolved.top).not.toBeNull();
      expect(resolved.tables).toHaveLength(7);
    }
  });
});

describe("what the enquiry carries", () => {
  it("leaves out corner details, cable management and electrical", () => {
    const text = summaryText(resolveSpecification(defaultSpecification()));
    expect(text).not.toMatch(/corner|cable|VOLT|BOLT/i);
  });

  it("records the screen partition and modesty panel as yes / no", () => {
    const off = summaryRows(resolveSpecification(defaultSpecification()));
    expect(off.find((r) => r.label === "Screen partition")?.value).toBe("None");
    expect(off.find((r) => r.label === "Modesty panel")?.value).toBe("No");

    const on = summaryRows(
      resolveSpecification({ ...defaultSpecification(), partition: "glass", modesty: true }),
    );
    expect(on.find((r) => r.label === "Screen partition")?.value).toMatch(/glass/i);
    expect(on.find((r) => r.label === "Modesty panel")?.value).toBe("Yes");
  });

  it("never uses sharing / non-sharing wording", () => {
    for (const system of SYSTEMS) {
      const text = summaryText(resolveSpecification(defaultSpecification(system.slug)));
      expect(text).not.toMatch(/sharing/i);
    }
  });

  it("keeps the enquiry subject on one line under the API's 200 characters", () => {
    for (const system of SYSTEMS) {
      const subject = summarySubject(resolveSpecification(defaultSpecification(system.slug)));
      expect(subject.length).toBeLessThanOrEqual(200);
      expect(subject).not.toMatch(/\n/);
    }
  });

  it("never sends supplier part codes in the enquiry text", () => {
    const text = summaryText(resolveSpecification(defaultSpecification()));
    expect(text).not.toMatch(/PROS-|CHSS-|CHS-|Q\d{3,}/);
  });
});
