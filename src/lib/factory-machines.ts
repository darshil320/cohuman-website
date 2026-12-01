/**
 * The factory's machines, each shown on a white background with its name and what it does
 * (meeting of 27 Nov 2026) — the way the catalogue shows products — until the factory is
 * ready for a photoshoot (not for at least a month).
 *
 * Gated on the files: a machine appears on /about only once its picture is in
 * `public/factory/machines/`. While none is, /about keeps the six floor photographs. To add a
 * machine, drop its picture there and add an entry here; nothing else changes.
 *
 * Pictures: the client's photographs of 1 Dec 2026, background removed (BiRefNet; the panel
 * saw's mask merged with SAM's). Make and model are the client's list of 1 Dec 2026, checked
 * against each machine's badge. The dust collector was photographed but is not on that list,
 * so it is not shown (its picture is kept in `public/factory/machines/`).
 */
export interface FactoryMachine {
  slug: string;
  /** What the machine is. */
  name: string;
  /** Make and model, as the client listed them. */
  model: string;
  /** One line: what the machine does. */
  does: string;
  /** Picture on white, in `public/factory/machines/`. */
  src: string;
  alt: string;
}

const machine = (entry: Omit<FactoryMachine, "src">): FactoryMachine => ({
  ...entry,
  src: `/factory/machines/${entry.slug}.jpg`,
});

/** In the client's order. */
export const FACTORY_MACHINES: readonly FactoryMachine[] = [
  machine({
    slug: "panel-saw",
    name: "Panel saw",
    model: "Felder K 700 S",
    does: "Cuts boards to size on a sliding table.",
    alt: "The Felder K 700 S panel saw with its sliding table and fence, on a white background",
  }),
  machine({
    slug: "edge-banding",
    name: "Edge bander",
    model: "Felder G 580 Classic",
    does: "Glues the edge band along a straight panel and trims it flush.",
    alt: "The Felder G 580 Classic edge bander, its extraction pipes above it, on a white background",
  }),
  machine({
    slug: "cold-press",
    name: "Cold press",
    model: "Jai 150 ton, 10 × 4 ft",
    does: "Holds laminate and veneer flat on a board while the glue sets.",
    alt: "The Jai 150-ton cold press with its row of hydraulic rams, on a white background",
  }),
  machine({
    slug: "cnc-router",
    name: "CNC router",
    model: "Jai J-1325 VT",
    does: "Routes shapes, cut-outs and profiles into panels.",
    alt: "The Jai J-1325 VT CNC router with its extraction hose, on a white background",
  }),
  machine({
    slug: "boring",
    name: "Multi-boring machine",
    model: "Jai J-2103+",
    does: "Bores the rows of holes a panel needs for fittings, three heads at once.",
    alt: "The Jai J-2103+ triple-head multi-boring machine on a white background",
  }),
  machine({
    slug: "curvilinear-edge-bander",
    name: "Manual edge bander",
    model: "Jai J-2500",
    does: "Bands the edges of curved and shaped panels by hand.",
    alt: "The Jai J-2500 manual edge bander with its foot pedal, on a white background",
  }),
];
