import type { Dispatch, SetStateAction } from "react";
import {
  SYSTEMS,
  VENEER,
  rangeText,
  withSystem,
  withTable,
  type ResolvedSpecification,
  type Specification,
  type TableOption,
} from "@/lib/configurator";
import {
  BOARD_SHADES,
  CORE_OPTIONS,
  EDGE_OPTIONS,
  FABRIC_SHADES,
  PARTITION_OPTIONS,
  STORAGE_OPTIONS,
  type PictureOption,
} from "@/lib/finishes";
import { CheckRow } from "./check-row";
import { EmptyNote, Field, StepHeading } from "./configurator-controls";
import { seatLabel } from "./labels";
import { PictureTiles, SwatchRow } from "./picture-tiles";
import { RangeField } from "./range-field";

/**
 * The five step bodies, in the catalogue's order (v31, p. 15) with the table last: system,
 * top and finish, screen and modesty panel, accessories, table and size. Electrical
 * (VOLT & BOLT) is not a step — it is settled when the customer engages (meeting of
 * 27 Nov 2026). Each reads the one specification and writes it through `setSpec`; the
 * option logic lives in `@/lib/configurator`, these only decide how a choice is drawn.
 */

export type StepKey = "system" | "top" | "panels" | "accessories" | "config";

interface StepProps {
  spec: Specification;
  resolved: ResolvedSpecification;
  setSpec: Dispatch<SetStateAction<Specification>>;
}

/** Picture tiles for a list of catalogue options, single choice, optional "none". */
function choiceTiles(
  options: readonly PictureOption[],
  active: string | null,
  pick: (slug: string | null) => void,
  none?: string,
) {
  return [
    ...(none ? [{ id: "none", name: none, empty: true, on: active === null, onPick: () => pick(null) }] : []),
    ...options.map((option) => ({
      id: option.slug,
      name: option.name,
      note: option.note,
      src: option.src,
      on: option.slug === active,
      onPick: () => pick(option.slug),
    })),
  ];
}

function SystemStep({ spec, resolved, setSpec }: StepProps) {
  return (
    <>
      <StepHeading heading="Which system?" note="Standard height is 750 mm of the table top." />
      <PictureTiles
        label="System"
        items={SYSTEMS.map((system) => ({
          id: system.slug,
          name: system.name,
          note: system.note,
          src: system.legImage,
          fit: "cover",
          on: system.slug === spec.systemSlug,
          onPick: () => setSpec((s) => withSystem(s, system.slug)),
        }))}
      />
      {resolved.system.frameShades.length ? (
        <div className="mt-10">
          <SwatchRow
            label="Frame finish"
            swatches={resolved.system.frameShades}
            active={spec.frameShade}
            keyOf={(swatch) => swatch.name}
            onPick={(name) => setSpec((s) => ({ ...s, frameShade: name }))}
          />
        </div>
      ) : (
        <div className="mt-8">
          <EmptyNote>Frame finishes for {resolved.system.name}: not available yet — we confirm them on the quote.</EmptyNote>
        </div>
      )}
    </>
  );
}

function TopStep({ spec, setSpec }: StepProps) {
  return (
    <>
      <StepHeading heading="Which top?" note="The core, the edge and the finish. 25 mm tops, 2 mm PVC edge band." />
      <div className="grid gap-10">
        <Field label="Top core">
          <PictureTiles label="Top core" items={choiceTiles(CORE_OPTIONS, spec.core, (slug) => slug && setSpec((s) => ({ ...s, core: slug })))} />
        </Field>
        <Field label="Edge">
          <PictureTiles label="Edge" items={choiceTiles(EDGE_OPTIONS, spec.edge, (slug) => slug && setSpec((s) => ({ ...s, edge: slug })))} />
        </Field>
        <SwatchRow
          label="Top finish"
          swatches={BOARD_SHADES}
          active={spec.topShade}
          keyOf={(swatch) => swatch.code ?? swatch.name}
          onPick={(key) => setSpec((s) => ({ ...s, topShade: key }))}
          extra={{ key: VENEER, name: "Veneer", note: "Veneer — as per selection" }}
        />
      </div>
    </>
  );
}

function PanelsStep({ spec, resolved, setSpec }: StepProps) {
  return (
    <>
      <StepHeading heading="Any screen or panel?" note="Tick what the desk needs — or leave both off and keep it open." />
      <div className="grid gap-4">
        <CheckRow
          label="Screen partition"
          note="A screen between or behind the desks."
          checked={spec.partition !== null}
          onChange={(on) =>
            setSpec((s) => ({
              ...s,
              partition: on ? (s.partition ?? PARTITION_OPTIONS[0].slug) : null,
              fabric: on ? (s.fabric ?? FABRIC_SHADES[1].code ?? null) : null,
            }))
          }
        >
          <div className="grid gap-8">
            <PictureTiles
              label="Screen type"
              items={choiceTiles(PARTITION_OPTIONS, spec.partition, (slug) => slug && setSpec((s) => ({ ...s, partition: slug })))}
            />
            {resolved.partition?.fabric ? (
              <SwatchRow
                label="Fabric"
                swatches={FABRIC_SHADES}
                active={spec.fabric}
                keyOf={(swatch) => swatch.code ?? swatch.name}
                onPick={(code) => setSpec((s) => ({ ...s, fabric: code }))}
              />
            ) : null}
          </div>
        </CheckRow>
        <CheckRow
          label="Modesty panel"
          note="The front panel under a desk. Details to come — we confirm them on the quote."
          checked={spec.modesty}
          onChange={(modesty) => setSpec((s) => ({ ...s, modesty }))}
        />
      </div>
    </>
  );
}

function AccessoriesStep({ spec, setSpec }: StepProps) {
  return (
    <>
      <StepHeading heading="Any accessories?" note="Optional — select as many as apply, or none." />
      <PictureTiles
        label="Accessories"
        multi
        columns={4}
        items={STORAGE_OPTIONS.map((option) => ({
          id: option.slug,
          name: option.name,
          meta: option.note,
          src: option.src,
          on: spec.accessories.includes(option.slug),
          onPick: () =>
            setSpec((s) => ({
              ...s,
              accessories: s.accessories.includes(option.slug)
                ? s.accessories.filter((slug) => slug !== option.slug)
                : [...s.accessories, option.slug],
            })),
        }))}
      />
    </>
  );
}

function tableMeta(table: TableOption): string {
  return [seatLabel(table.seats), `${rangeText(table)}`].filter(Boolean).join(" · ");
}

function ConfigurationStep({ resolved, setSpec }: StepProps) {
  const { system, tables, top } = resolved;

  if (!tables.length || !top) {
    return (
      <>
        <StepHeading heading="Which table?" />
        <EmptyNote>
          {system.name}: table types are not available yet. Send the specification and we will
          quote it to your plan.
        </EmptyNote>
      </>
    );
  }

  return (
    <>
      <StepHeading
        heading="Which table, and what size?"
        note="Pick any size inside the range. Height is fixed at 750 mm."
      />
      <PictureTiles
        label="Table"
        items={tables.map((table) => ({
          id: table.slug,
          name: table.name,
          meta: tableMeta(table),
          src: table.image || undefined,
          on: table.slug === top.slug,
          onPick: () => setSpec((s) => withTable(s, table)),
        }))}
      />

      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        <RangeField
          key={`${top.slug}-length`}
          label={top.dia ? "Diameter" : "Length"}
          span={top.length}
          value={resolved.length ?? top.length.min}
          onChange={(mm) => setSpec((s) => ({ ...s, lengthMm: mm }))}
        />
        {top.depth ? (
          <RangeField
            key={`${top.slug}-depth`}
            label="Depth"
            span={top.depth}
            value={resolved.depth ?? top.depth.min}
            onChange={(mm) => setSpec((s) => ({ ...s, depthMm: mm }))}
            note={top.depthNote}
          />
        ) : null}
      </div>
    </>
  );
}

export function StepBody({ step, ...props }: StepProps & { step: StepKey }) {
  switch (step) {
    case "system":
      return <SystemStep {...props} />;
    case "top":
      return <TopStep {...props} />;
    case "panels":
      return <PanelsStep {...props} />;
    case "accessories":
      return <AccessoriesStep {...props} />;
    case "config":
      return <ConfigurationStep {...props} />;
  }
}
