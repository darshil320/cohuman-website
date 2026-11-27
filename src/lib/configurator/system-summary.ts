import { spanLabel } from "./range";
import { tableTypesFor } from "./table-types";

/**
 * What a leg system offers, as one line per spec-panel field. Read from the same table
 * types the configurator uses, so a product page and /configure can never quote a
 * different range for the same system.
 */
export interface SystemSummary {
  configurations: string;
  /** Overall length range across the types (a diameter on the round table). */
  width: string;
  depth: string;
  seats: string;
}

/** The leading integer of a seat count: "8–12" is 8, "1" is 1. */
const firstNumber = (seats: string) => Number.parseInt(seats, 10);
/** The last integer: "8–12" is 12. */
const lastNumber = (seats: string) => Number.parseInt(seats.split(/[–-]/).at(-1) ?? seats, 10);

export function systemSummary(systemSlug: string): SystemSummary {
  const types = tableTypesFor(systemSlug);
  const lengths = types.flatMap((type) => [type.length.min, type.length.max]);
  const depths = types.flatMap((type) => (type.depth ? [type.depth.min, type.depth.max] : []));
  const seatCounts = types.flatMap((type) => [firstNumber(type.seats), lastNumber(type.seats)]);

  return {
    configurations: types.map((type) => type.name).join(", "),
    width: spanLabel({ min: Math.min(...lengths), max: Math.max(...lengths) }),
    depth: spanLabel({ min: Math.min(...depths), max: Math.max(...depths) }),
    seats: `${Math.min(...seatCounts)} to ${Math.max(...seatCounts)}, by table`,
  };
}
