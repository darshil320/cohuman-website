/**
 * The factory's machines, each shown on a white background with its name and what it does
 * (meeting of 27 Nov 2026) — the way the catalogue shows products — until the factory is
 * ready for a photoshoot (not for at least a month).
 *
 * Gated on the files: a machine appears on /about only once its picture is in
 * `public/factory/machines/`. While none is, /about keeps the six floor photographs. To add a
 * machine, drop its picture there and add an entry here; nothing else changes.
 *
 * Names and functions use only the processes the catalogue states (p. 3: cutting, edge
 * banding, boring, drilling and assembly). No make, model or country of origin is claimed.
 */
export interface FactoryMachine {
  slug: string;
  name: string;
  /** One line: what the machine does. */
  does: string;
  /** Picture on white, in `public/factory/machines/`. */
  src: string;
  alt: string;
}

const machine = (slug: string, name: string, does: string, alt: string): FactoryMachine => ({
  slug,
  name,
  does,
  src: `/factory/machines/${slug}.jpg`,
  alt,
});

export const FACTORY_MACHINES: readonly FactoryMachine[] = [
  machine("panel-saw", "Panel saw", "Cuts boards to size.", "The panel saw on a white background"),
  machine("edge-banding", "Edge banding machine", "Glues the PVC edge band to a panel's edge.", "The edge banding machine on a white background"),
  machine("boring", "Boring machine", "Bores the holes a panel needs for fittings.", "The boring machine on a white background"),
  machine("cnc-router", "CNC router", "Routes shapes and profiles into panels.", "The CNC router on a white background"),
];
