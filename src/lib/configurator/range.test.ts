import { describe, expect, it } from "vitest";
import { clampToSpan, parseMm, spanLabel } from "./range";

const SPAN = { min: 800, max: 1200 };

describe("parseMm", () => {
  it("accepts any whole value inside the range, not only catalogue steps", () => {
    expect(parseMm("897", SPAN)).toEqual({ ok: true, value: 897 });
    expect(parseMm(" 800 ", SPAN)).toEqual({ ok: true, value: 800 });
    expect(parseMm("1200", SPAN)).toEqual({ ok: true, value: 1200 });
  });

  it("rejects values outside the range and says which limit", () => {
    expect(parseMm("799", SPAN)).toMatchObject({ ok: false });
    expect(parseMm("1201", SPAN)).toMatchObject({ ok: false });
    const low = parseMm("700", SPAN);
    expect(low.ok ? "" : low.reason).toMatch(/800/);
  });

  it("rejects empty, fractional and non-numeric input", () => {
    for (const bad of ["", "  ", "abc", "12.5", "1e3", "-900", "0x400"]) {
      expect(parseMm(bad, SPAN), bad).toMatchObject({ ok: false });
    }
  });
});

describe("clampToSpan", () => {
  it("pulls a value back inside the range", () => {
    expect(clampToSpan(500, SPAN)).toBe(800);
    expect(clampToSpan(5000, SPAN)).toBe(1200);
    expect(clampToSpan(1000, SPAN)).toBe(1000);
  });

  it("rounds to a whole millimetre", () => {
    expect(clampToSpan(897.6, SPAN)).toBe(898);
  });
});

describe("spanLabel", () => {
  it("prints min–max with no-break spaces, or the single value when locked", () => {
    expect(spanLabel(SPAN)).toBe("800 – 1200 mm");
    expect(spanLabel({ min: 1200, max: 1200 })).toBe("1200 mm");
  });
});
