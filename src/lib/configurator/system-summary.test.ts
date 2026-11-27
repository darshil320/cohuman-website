import { describe, expect, it } from "vitest";
import { systemSummary } from "./system-summary";

describe("systemSummary", () => {
  it("states the table types and the ranges a full-list system offers", () => {
    const apex = systemSummary("apex");
    expect(apex.configurations).toBe(
      "Single seater, Two seater, Four seater, Six seater, Meeting / conference table, Round table, Cabin table",
    );
    expect(apex.width).toBe("800 – 4000 mm");
    expect(apex.depth).toBe("600 – 1200 mm");
    expect(apex.seats).toBe("1 to 12, by table");
  });

  it("narrows Stretch E and R to their cabin and meeting tables", () => {
    const e = systemSummary("stretch-e");
    expect(e.configurations).toBe("Meeting / conference table, Cabin table");
    expect(e.width).toBe("1200 – 4000 mm");
    expect(e.depth).toBe("600 – 1200 mm");
  });

  it("matches the configurator's ranges rather than restating them", () => {
    expect(systemSummary("square-legs")).toEqual({ ...systemSummary("loop-legs") });
  });
});
