import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FACTORY_MACHINES } from "./factory-machines";

describe("FACTORY_MACHINES", () => {
  it("gives every machine a name, a one-line function, alt text and a file under public/factory/machines", () => {
    for (const machine of FACTORY_MACHINES) {
      expect(machine.name.trim(), machine.slug).not.toBe("");
      expect(machine.does, machine.slug).toMatch(/\.$/);
      expect(machine.alt.trim(), machine.slug).not.toBe("");
      expect(machine.src, machine.slug).toMatch(/^\/factory\/machines\/[a-z0-9-]+\.jpg$/);
    }
  });

  it("has a picture on disk for every machine", () => {
    for (const machine of FACTORY_MACHINES) {
      expect(existsSync(join(process.cwd(), "public", machine.src)), machine.src).toBe(true);
    }
  });

  it("has unique slugs", () => {
    const slugs = FACTORY_MACHINES.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("names each machine's make and model, and claims no country of origin", () => {
    for (const machine of FACTORY_MACHINES) expect(machine.model, machine.slug).toMatch(/^(Felder|Jai) \S/);
    const copy = FACTORY_MACHINES.map((m) => `${m.name} ${m.model} ${m.does}`).join(" ");
    expect(copy).not.toMatch(/european|german|austrian|italian|imported/i);
  });

  it("lists the six machines on the client's list of 1 Dec 2026, in its order", () => {
    expect(FACTORY_MACHINES.map((m) => m.model)).toEqual([
      "Felder K 700 S",
      "Felder G 580 Classic",
      "Jai 150 ton, 10 × 4 ft",
      "Jai J-1325 VT",
      "Jai J-2103+",
      "Jai J-2500",
    ]);
  });
});
