import { FRAME_SHADES, type Swatch } from "@/lib/finishes";

/**
 * Step 1 of the configurator — "Which system?" — from catalogue v31 (pp. 15–31) and the
 * Nov 2026 reviews.
 *
 * Every system offers the same table types over the same size ranges (meeting of 27 Nov
 * 2026) — see `table-types.ts`. Only two things differ per system:
 * - `tableSet`: Stretch E and R are conference and cabin tables only (catalogue pp. 26–29);
 *   every other system, Square and Loop legs included, offers the full list.
 * - `rendersFrom`: the specified series whose studio renders show this system's own leg
 *   (Stretch S, Stretch V). A render of one leg is never shown on another.
 */
export type TableSet = "all" | "cabin-meeting";

export interface SystemOption {
  slug: string;
  name: string;
  /** The catalogue's one line about the leg. */
  note: string;
  /** A crop of the leg itself, for the step 1 tile. */
  legImage?: string;
  /** Frame powder-coat shades the catalogue allows for this system (p. 70). */
  frameShades: readonly Swatch[];
  tableSet: TableSet;
  /** Series slug whose renders show this system's own leg. */
  rendersFrom?: "pros" | "varidex";
  /** The system's product page. */
  href?: string;
  /** Room shot standing in for the configuration render when there is none. */
  photo?: { src: string; alt: string };
}

function shadesFor(name: string): readonly Swatch[] {
  return FRAME_SHADES.find((group) => group.systems.split(/ and |, /).includes(name))?.shades ?? [];
}

export const SYSTEMS: readonly SystemOption[] = [
  {
    slug: "stretch-s",
    name: "Stretch S",
    note: "A splayed tubular leg that carries a whole office from one set of parts.",
    legImage: "/configurator/leg-stretch-s.jpg",
    frameShades: shadesFor("Stretch S"),
    tableSet: "all",
    rendersFrom: "pros",
    href: "/collections/pros",
  },
  {
    slug: "stretch-v",
    name: "Stretch V",
    note: "An upright leg on an adjustable beam frame; the beams extend to suit a range of top lengths.",
    legImage: "/configurator/leg-stretch-v.jpg",
    frameShades: shadesFor("Stretch V"),
    tableSet: "all",
    rendersFrom: "varidex",
    href: "/collections/varidex",
  },
  {
    slug: "stretch-f",
    name: "Stretch F",
    note: "A rounded frame leg in a contrasting colour.",
    legImage: "/configurator/leg-stretch-f.jpg",
    frameShades: shadesFor("Stretch F"),
    tableSet: "all",
    href: "/collections/fulcrum",
  },
  {
    slug: "apex",
    name: "Apex",
    note: "A tapered leg that leans out from the corner of the top.",
    legImage: "/configurator/leg-apex.jpg",
    frameShades: shadesFor("Apex"),
    tableSet: "all",
    href: "/collections/apex",
  },
  {
    slug: "element",
    name: "Element",
    note: "A slim, straight leg set at the corner of the top.",
    legImage: "/configurator/leg-element.jpg",
    frameShades: shadesFor("Element"),
    tableSet: "all",
    href: "/collections/element",
  },
  {
    slug: "stretch-e",
    name: "Stretch E",
    note: "An angular, open leg that gives cabin tables a strong profile.",
    legImage: "/configurator/leg-stretch-e.jpg",
    frameShades: shadesFor("Stretch E"),
    tableSet: "cabin-meeting",
    href: "/collections/stretch-e",
    photo: { src: "/stretch-e/cabin.jpg", alt: "A Stretch E cabin table on an angular leg beside dark storage" },
  },
  {
    slug: "stretch-r",
    name: "Stretch R",
    note: "A broad, tapering leg under a curved top.",
    legImage: "/configurator/leg-stretch-r.jpg",
    frameShades: shadesFor("Stretch R"),
    tableSet: "cabin-meeting",
    href: "/collections/stretch-r",
    photo: { src: "/stretch-r/cabin.jpg", alt: "A Stretch R cabin desk with a curved top on a broad pale leg" },
  },
  {
    slug: "square-legs",
    name: "Square legs",
    note: "A straight leg of square steel tube at each corner, under a frame of rails.",
    legImage: "/configurator/leg-square-legs.jpg",
    frameShades: [],
    tableSet: "all",
    photo: { src: "/square-legs/meeting.jpg", alt: "A long meeting table on dark square legs, with three flip-up boxes in the top" },
  },
  {
    slug: "loop-legs",
    name: "Loop legs",
    note: "A closed loop of square steel tube, floor to top, at each end of the table.",
    legImage: "/configurator/leg-loop-legs.jpg",
    frameShades: [],
    tableSet: "all",
    photo: { src: "/loop-legs/cluster.jpg", alt: "Four desks in a cross on white loop legs, with glass and fabric screens and pedestals" },
  },
];

export function findSystem(slug: string): SystemOption {
  return SYSTEMS.find((system) => system.slug === slug) ?? SYSTEMS[0];
}
