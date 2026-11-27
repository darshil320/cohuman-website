import {
  BOARD_SHADES,
  CORE_OPTIONS,
  EDGE_OPTIONS,
  FABRIC_SHADES,
  PARTITION_OPTIONS,
  STORAGE_OPTIONS,
  type PictureOption,
  type Swatch,
} from "@/lib/finishes";
import {
  ALL_SERIES,
  type SeriesConfig,
  type SeriesDefinition,
  type SeriesElement,
  type SeriesSwatch,
} from "@/lib/series";
import { clampToSpan, spanLabel, type Span } from "./range";
import { SYSTEMS, findSystem, type SystemOption } from "./systems";
import { tableTypesFor, type TableType } from "./table-types";

/**
 * Configurator option model.
 *
 * Every option here is derived from the series specification data rather than authored
 * separately, so the configurator can never offer a leg, a top or a finish the PDP does
 * not document. Adding a series to `ALL_SERIES` adds it to the configurator.
 */

export interface LegOption {
  /** Element code — the part number quoted on the specification. */
  code: string;
  name: string;
  note: string;
  /** Reference number as printed on the element page. */
  ref: string;
}

export interface TopOption {
  slug: string;
  name: string;
  /** Shape family, used for the silhouette drawn in the viewer. */
  shape: "rect" | "square" | "round" | "l-shape" | "u-shape";
  seats: string;
  image: string;
  imageAlt: string;
  lens: number[];
  deps: number[];
  dia?: boolean;
  sq?: boolean;
  /** Benches: sharing (face-to-face) or non-sharing (one row). Series data only. */
  sharing?: "sharing" | "non-sharing";
}

/** A configurator table: a seater-named type with its min–max range (`table-types.ts`). */
export interface TableOption extends TopOption {
  length: Span;
  /** null on a round table. */
  depth: Span | null;
  depthNote?: string;
}

export interface FinishOption {
  code: string;
  name: string;
  spec: string;
  /** CSS colour/gradient standing in for real swatch photography. */
  fill: string;
  edge?: string;
  /** Which part of the table the finish applies to. */
  applies: "top" | "frame" | "screen";
}

export interface AccessoryOption {
  code: string;
  name: string;
  note: string;
}

export interface SeriesOptions {
  series: SeriesDefinition;
  legs: LegOption[];
  tops: TopOption[];
  finishes: FinishOption[];
  accessories: AccessoryOption[];
}

/** Element kinds that are a leg rather than a beam. Beams follow the top, so they are
 *  never a customer choice — see VARIDEX_BEAM_NOTE. */
function isLeg(element: SeriesElement): boolean {
  return element.kind.toLowerCase() === "legs";
}

/**
 * Which part of the table a swatch describes.
 *
 * The specifications mix top laminates, frame powder coats and screen felts into one
 * finish board. The configurator asks about them separately, so they are split by the
 * code segment the manufacturer already uses (`-TOP-`, `-FRM-`, `-SCR-`), falling back
 * to the wording of the spec line where a code is absent.
 */
function swatchApplies(swatch: SeriesSwatch): FinishOption["applies"] {
  const code = swatch.code?.toUpperCase() ?? "";
  if (code.includes("-FRM-")) return "frame";
  if (code.includes("-SCR-")) return "screen";
  if (code.includes("-TOP-")) return "top";
  const spec = `${swatch.name} ${swatch.spec}`.toLowerCase();
  if (spec.includes("powder")) return "frame";
  if (spec.includes("screen") || spec.includes("felt")) return "screen";
  return "top";
}

function configShape(config: SeriesConfig): TopOption["shape"] {
  if (config.dia) return "round";
  if (config.sq) return "square";
  const name = config.name.toLowerCase();
  if (name.includes("l shape") || name.includes("l-shape")) return "l-shape";
  if (name.includes("u shape") || name.includes("u-shape")) return "u-shape";
  return "rect";
}

/**
 * Accessories.
 *
 * VARIDEX documents a wire-channel SKU table; PROS documents screens on its finish
 * board. Neither publishes a general accessory catalogue, so nothing is invented here —
 * a series with no documented accessory simply offers none, and the step is skipped.
 */
function accessoriesFor(series: SeriesDefinition): AccessoryOption[] {
  const fromTable = (series.accessory?.rows ?? []).map((row, index) => ({
    code: row.code,
    name: series.accessory?.parts[index]?.name ?? "Wire channel",
    note: series.accessory?.parts[index]?.note ?? `Travel ${row.min}–${row.max}`,
  }));

  const fromSwatches = (series.swatches ?? [])
    .filter((swatch) => swatchApplies(swatch) === "screen")
    .map((swatch) => ({
      code: swatch.code ?? swatch.name,
      name: swatch.name,
      note: swatch.spec,
    }));

  return [...fromTable, ...fromSwatches];
}

export function optionsForSeries(series: SeriesDefinition): SeriesOptions {
  return {
    series,
    legs: series.elements.filter(isLeg).map((element) => ({
      code: element.code,
      name: element.name,
      note: element.note,
      ref: element.ref,
    })),
    tops: series.configs.map((config) => ({
      slug: config.slug,
      name: config.name,
      shape: configShape(config),
      seats: config.seats,
      image: config.image,
      imageAlt: config.imageAlt,
      lens: config.lens,
      deps: config.deps,
      dia: config.dia,
      sq: config.sq,
      sharing: config.sharing,
    })),
    finishes: (series.swatches ?? []).map((swatch) => ({
      code: swatch.code ?? swatch.name,
      name: swatch.name,
      spec: swatch.spec,
      fill: swatch.fill ?? "#2b2d30",
      edge: swatch.edge,
      applies: swatchApplies(swatch),
    })),
    accessories: accessoriesFor(series),
  };
}

export const ALL_OPTIONS: SeriesOptions[] = ALL_SERIES.map(optionsForSeries);

export function optionsForSlug(slug: string): SeriesOptions | null {
  return ALL_OPTIONS.find((entry) => entry.series.slug === slug) ?? null;
}

/* -------------------------------------------------------------------------------------
   The configurator's specification (rework of 27 Nov 2026, catalogue v31): system → top
   and finish → screen and modesty panel → accessories → table type and size. Electrical
   (VOLT & BOLT) and cable management are left out: they are settled when the customer
   engages. Corner details are not offered.
------------------------------------------------------------------------------------- */

/** The working height of every workspace system, in millimetres. */
export const WORKING_HEIGHT_MM = 750;

/** A complete configuration, as chosen in the configurator. Slugs, codes and millimetres. */
export interface Specification {
  systemSlug: string;
  /** Table type; null where the system offers none. */
  configSlug: string | null;
  /** Any whole millimetre value inside the table type's range; null = the range's minimum. */
  lengthMm: number | null;
  depthMm: number | null;
  frameShade: string | null;
  core: string;
  edge: string;
  /** A board shade code (CH-01…), or "veneer". */
  topShade: string;
  /** null = no screen partition. */
  partition: string | null;
  fabric: string | null;
  /** Modesty panel — details to come in the catalogue, so a yes/no. */
  modesty: boolean;
  accessories: readonly string[];
}

export interface ResolvedSpecification {
  system: SystemOption;
  /** The table types this system offers, in the configurator's order. */
  tables: readonly TableOption[];
  top: TableOption | null;
  /** "1200 × 600 × 750 mm", or the reason there is no size. */
  size: string;
  length: number | null;
  depth: number | null;
  frameShade: Swatch | null;
  core: PictureOption;
  edge: PictureOption;
  topShade: Swatch | null;
  veneer: boolean;
  partition: (PictureOption & { fabric: boolean }) | null;
  fabric: Swatch | null;
  modesty: boolean;
  accessories: readonly PictureOption[];
}

export const VENEER = "veneer";

const NBSP = "\u00A0";

function toOption(type: TableType, system: SystemOption): TableOption {
  // Stretch E and R show their room photograph on the cabin table until a render exists.
  const photo = type.slug === "cabin" && !type.image ? system.photo : undefined;
  return {
    slug: type.slug,
    name: type.name,
    shape: type.shape,
    seats: type.seats,
    image: type.image || photo?.src || "",
    imageAlt: type.imageAlt || photo?.alt || "",
    lens: [],
    deps: [],
    dia: type.diameter,
    length: type.length,
    depth: type.depth,
    depthNote: type.depthNote,
  };
}

function tablesFor(system: SystemOption): TableOption[] {
  return tableTypesFor(system.slug).map((type) => toOption(type, system));
}

export function defaultSpecification(systemSlug = SYSTEMS[0].slug): Specification {
  const system = findSystem(systemSlug);
  const first = tablesFor(system)[0] ?? null;
  return {
    systemSlug: system.slug,
    configSlug: first?.slug ?? null,
    lengthMm: first?.length.min ?? null,
    depthMm: first?.depth?.min ?? null,
    frameShade: system.frameShades[0]?.name ?? null,
    core: CORE_OPTIONS[0].slug,
    edge: EDGE_OPTIONS[0].slug,
    topShade: BOARD_SHADES[0].code ?? VENEER,
    partition: null,
    fabric: null,
    modesty: false,
    accessories: [],
  };
}

/** Picking a system re-seeds what depends on it (frame shade, table type); the rest stays. */
export function withSystem(spec: Specification, systemSlug: string): Specification {
  const seeded = defaultSpecification(systemSlug);
  return {
    ...spec,
    systemSlug,
    configSlug: seeded.configSlug,
    lengthMm: seeded.lengthMm,
    depthMm: seeded.depthMm,
    frameShade: seeded.frameShade,
  };
}

/** Picking a table type starts its size at the range's minimum; the customer then adjusts it. */
export function withTable(spec: Specification, table: TableOption): Specification {
  return { ...spec, configSlug: table.slug, lengthMm: table.length.min, depthMm: table.depth?.min ?? null };
}

/** "1200 × 600 × 750 mm", "Ø800 × 750 mm" for a round table. */
export function sizeText(table: TableOption, length: number, depth: number | null): string {
  const height = `${WORKING_HEIGHT_MM}${NBSP}mm`;
  return table.dia || depth === null ? `Ø${length} × ${height}` : `${length} × ${depth} × ${height}`;
}

/** The ranges as quoted on the type's tile: "1200 – 2000 × 600 – 900 mm". */
export function rangeText(table: TableOption): string {
  const length = spanLabel(table.length).replace(`${NBSP}mm`, "");
  if (!table.depth) return `Ø${spanLabel(table.length)}`;
  return `${length} × ${spanLabel(table.depth)}`;
}

function sizeFor(table: TableOption | null, lengthMm: number | null, depthMm: number | null) {
  if (!table) return { size: "Not available", length: null, depth: null };
  const length = clampToSpan(lengthMm ?? table.length.min, table.length);
  const depth = table.depth ? clampToSpan(depthMm ?? table.depth.min, table.depth) : null;
  return { size: sizeText(table, length, depth), length, depth };
}

/**
 * Resolves a specification into the labels quoted to the customer. Out-of-range sizes are
 * pulled back inside the table type's range, so a stale value (a table type changed under
 * it) can never reach the enquiry.
 */
export function resolveSpecification(spec: Specification): ResolvedSpecification {
  const system = findSystem(spec.systemSlug);
  const tables = tablesFor(system);
  const top = tables.find((entry) => entry.slug === spec.configSlug) ?? tables[0] ?? null;
  const partition = PARTITION_OPTIONS.find((entry) => entry.slug === spec.partition) ?? null;
  const pick = <T extends { slug: string }>(list: readonly T[], slug: string | null) =>
    list.find((entry) => entry.slug === slug) ?? null;

  return {
    system,
    tables,
    top,
    ...sizeFor(top, spec.lengthMm, spec.depthMm),
    frameShade: system.frameShades.find((shade) => shade.name === spec.frameShade) ?? null,
    core: pick(CORE_OPTIONS, spec.core) ?? CORE_OPTIONS[0],
    edge: pick(EDGE_OPTIONS, spec.edge) ?? EDGE_OPTIONS[0],
    topShade: BOARD_SHADES.find((shade) => shade.code === spec.topShade) ?? null,
    veneer: spec.topShade === VENEER,
    partition,
    fabric: partition?.fabric ? (FABRIC_SHADES.find((shade) => shade.code === spec.fabric) ?? null) : null,
    modesty: spec.modesty,
    accessories: STORAGE_OPTIONS.filter((entry) => spec.accessories.includes(entry.slug)),
  };
}
