"use client";

import { useId, useState } from "react";
import { fieldClass } from "@/components/ui/input";
import { parseMm, spanLabel, type Span } from "@/lib/configurator";
import { cn } from "@/lib/utils";
import { Field } from "./configurator-controls";

/**
 * A size the customer types: any whole millimetre between the range's ends (897 within
 * 800–1200), not one of a few catalogue steps. The range is always on screen, an
 * out-of-range value says which limit it broke, and the specification only ever receives a
 * valid number — typing "9" on the way to "900" never reaches it. Leaving the field with an
 * invalid draft puts the last valid value back.
 *
 * Remount it (`key`) when the range changes; the draft then starts from the new value.
 */
export function RangeField({
  label,
  span,
  value,
  onChange,
  note,
}: {
  label: string;
  span: Span;
  value: number;
  onChange: (mm: number) => void;
  /** What the size measures where that is not obvious (a bench's depth is per desk). */
  note?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState(String(value));
  const [error, setError] = useState<string | null>(null);
  const locked = span.min === span.max;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  function edit(text: string) {
    setDraft(text);
    const parsed = parseMm(text, span);
    if (parsed.ok) {
      setError(null);
      onChange(parsed.value);
    } else {
      setError(parsed.reason);
    }
  }

  function settle() {
    if (error === null) return;
    setDraft(String(value));
    setError(null);
  }

  return (
    <Field
      label={label}
      hintId={hintId}
      hint={
        locked
          ? `Fixed at ${spanLabel(span)}.${note ? ` ${note}` : ""}`
          : `Any size from ${spanLabel(span)}.${note ? ` ${note}` : ""}`
      }
    >
      <div className="flex items-baseline gap-3">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={draft}
          readOnly={locked}
          aria-label={label}
          aria-invalid={error !== null}
          aria-describedby={error ? `${hintId} ${errorId}` : hintId}
          onChange={(event) => edit(event.target.value)}
          onBlur={settle}
          className={cn(fieldClass, "co-data min-h-11 max-w-[10ch] text-[20px]", locked && "text-co-muted")}
        />
        <span aria-hidden className="co-data text-co-muted-2">
          mm
        </span>
      </div>
      <p id={errorId} role="status" aria-live="polite" className="mt-2 min-h-5 text-[13px] leading-[1.5] text-co-ink">
        {error}
      </p>
    </Field>
  );
}
