import type { Span } from "./range";
import { findSystem } from "./systems";

/**
 * The configurator's table types (meeting of 27 Nov 2026): named by how many people sit at
 * them — single, two, four and six seater — plus the meeting / conference, round and cabin
 * tables. The earlier "sharing / non-sharing" wording is set aside until it can be shown in
 * pictures, so it appears nowhere in the types.
 *
 * One range per type, the same on every leg system (Square and Loop legs included). The
 * numbers are the ones Stretch S and Stretch V both print in catalogue v31 (pp. 32–37) —
 * where the two differ, the narrower reach is kept, so nothing is offered that either
 * specified system does not carry:
 *
 * - cabin table: length 1200–1600, depth 600–900 (Stretch S's cabin table stops at the
 *   medium beam — its long-beam code was dropped on 27 Nov 2026; V lists up to 2400)
 * - single seater desk: length 1200–2000, depth 600–900
 * - bench (two, four, six seater): length 1200–2000, depth 600–750 for each desk
 * - meeting / conference: length 2400–4000, depth 1200 (V's own depth runs 1225–1525)
 * - round: diameter 800–1200
 *
 * Height is always the working height, 750 mm.
 */

export interface TableType {
  slug: "single-seater" | "two-seater" | "four-seater" | "six-seater" | "meeting" | "round" | "cabin";
  name: string;
  seats: string;
  shape: "rect" | "round";
  length: Span;
  /** null for a round table: the length is its diameter. */
  depth: Span | null;
  diameter?: boolean;
  /** What the depth measures, where it is not the whole table (benches: each desk). */
  depthNote?: string;
  /** Render, only on the systems that own one; "" elsewhere (a shared render shows the wrong leg). */
  image: string;
  imageAlt: string;
}

const DESK_LENGTH: Span = { min: 1200, max: 2000 };
const CABIN_LENGTH: Span = { min: 1200, max: 1600 };
const DESK_DEPTH: Span = { min: 600, max: 900 };
const BENCH_DEPTH: Span = { min: 600, max: 750 };
const BENCH_NOTE = "Depth of each desk.";

const base = (type: Omit<TableType, "image" | "imageAlt">): TableType => ({ ...type, image: "", imageAlt: "" });

export const TABLE_TYPES: readonly TableType[] = [
  base({ slug: "single-seater", name: "Single seater", seats: "1", shape: "rect", length: DESK_LENGTH, depth: DESK_DEPTH }),
  base({ slug: "two-seater", name: "Two seater", seats: "2", shape: "rect", length: DESK_LENGTH, depth: BENCH_DEPTH, depthNote: BENCH_NOTE }),
  base({ slug: "four-seater", name: "Four seater", seats: "4", shape: "rect", length: DESK_LENGTH, depth: BENCH_DEPTH, depthNote: BENCH_NOTE }),
  base({ slug: "six-seater", name: "Six seater", seats: "6", shape: "rect", length: DESK_LENGTH, depth: BENCH_DEPTH, depthNote: BENCH_NOTE }),
  base({
    slug: "meeting",
    name: "Meeting / conference table",
    seats: "8–12",
    shape: "rect",
    length: { min: 2400, max: 4000 },
    depth: { min: 1200, max: 1200 },
  }),
  base({
    slug: "round",
    name: "Round table",
    seats: "4",
    shape: "round",
    length: { min: 800, max: 1200 },
    depth: null,
    diameter: true,
  }),
  base({ slug: "cabin", name: "Cabin table", seats: "1", shape: "rect", length: CABIN_LENGTH, depth: DESK_DEPTH }),
];

/** The studio renders each specified system owns, by table type. Other systems show none. */
const RENDERS: Record<string, Partial<Record<TableType["slug"], { src: string; alt: string }>>> = {
  pros: {
    "two-seater": { src: "/pros/bench-2.jpg", alt: "Stretch S two-seat bench" },
    "four-seater": { src: "/pros/bench-4-screen.jpg", alt: "Stretch S four-seat bench with screens" },
    meeting: { src: "/pros/meet-long.jpg", alt: "Stretch S meeting table on the long beam" },
    round: { src: "/pros/meet-round.jpg", alt: "Stretch S round table for four" },
    cabin: { src: "/pros/single-desk.jpg", alt: "Stretch S cabin table with modesty panel" },
  },
  varidex: {
    "two-seater": { src: "/varidex/bench-2.jpg", alt: "Stretch V two desks run in line with screens" },
    "four-seater": { src: "/varidex/bench-4-screen.jpg", alt: "Stretch V four-seat bench with side screens" },
    meeting: { src: "/varidex/meet-long.jpg", alt: "Stretch V meeting table on the long beam" },
    round: { src: "/varidex/meet-round.jpg", alt: "Stretch V round table" },
    cabin: { src: "/varidex/single-desk.jpg", alt: "Stretch V cabin table with modesty panel" },
  },
};

/** The table types a leg system offers, each with its own render where one exists. */
export function tableTypesFor(systemSlug: string): TableType[] {
  const system = findSystem(systemSlug);
  const offered =
    system.tableSet === "cabin-meeting"
      ? TABLE_TYPES.filter((type) => type.slug === "meeting" || type.slug === "cabin")
      : TABLE_TYPES;
  const renders = system.rendersFrom ? RENDERS[system.rendersFrom] : undefined;
  return offered.map((type) => {
    const render = renders?.[type.slug];
    return render ? { ...type, image: render.src, imageAlt: render.alt } : type;
  });
}
