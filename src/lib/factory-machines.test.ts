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

  it("has unique slugs", () => {
    const slugs = FACTORY_MACHINES.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("claims no make, model or origin for a machine", () => {
    const copy = FACTORY_MACHINES.map((m) => `${m.name} ${m.does}`).join(" ");
    expect(copy).not.toMatch(/european|german|italian|imported|homag|biesse|scm|holzma/i);
  });
});
