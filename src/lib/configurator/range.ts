/**
 * Size ranges for the configurator (meeting of 27 Nov 2026): the customer picks any whole
 * millimetre value between a minimum and a maximum — 897 within 800–1200 — instead of one
 * of a few catalogue lengths. Height stays at the working height.
 */

export interface Span {
  min: number;
  max: number;
}

export type ParsedMm = { ok: true; value: number } | { ok: false; reason: string };

/** No-break space: keeps a value with its unit and the ends of a range with their dash. */
const NBSP = " ";

/** "800 – 1200 mm", or "1200 mm" where the range is a single value (locked). */
export function spanLabel(span: Span): string {
  return span.min === span.max
    ? `${span.min}${NBSP}mm`
    : `${span.min}${NBSP}–${NBSP}${span.max}${NBSP}mm`;
}

/** Pulls a value back inside the range, to a whole millimetre. */
export function clampToSpan(value: number, span: Span): number {
  return Math.min(Math.max(Math.round(value), span.min), span.max);
}

/**
 * Validates what the customer typed. Whole millimetres only: no decimals, signs or
 * exponents. The reason is written for the customer, not the developer.
 */
export function parseMm(input: string, span: Span): ParsedMm {
  const text = input.trim();
  if (text === "") return { ok: false, reason: `Enter a size between ${span.min} and ${span.max} mm.` };
  if (!/^\d+$/.test(text)) return { ok: false, reason: "Use whole millimetres, digits only." };
  const value = Number(text);
  if (value < span.min) return { ok: false, reason: `The smallest size is ${span.min} mm.` };
  if (value > span.max) return { ok: false, reason: `The largest size is ${span.max} mm.` };
  return { ok: true, value };
}
