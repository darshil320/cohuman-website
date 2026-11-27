import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A checkbox row for a yes / no choice (screen partition, modesty panel). Square box, ink
 * fill when on, 44px tall at least — and `role="checkbox"` with `aria-checked`, which is
 * what it is, rather than the pressed state the option tiles use. Never green: the
 * progress rail is this screen's one green thing.
 */
export function CheckRow({
  label,
  note,
  checked,
  onChange,
  children,
}: {
  label: string;
  note?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  /** Revealed under the row while it is checked (the screen's type and fabric). */
  children?: ReactNode;
}) {
  return (
    <div className="border border-co-ink">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "flex min-h-11 w-full items-start gap-4 px-4 py-3.5 text-left transition-colors duration-150",
          checked ? "bg-co-ink text-co-bg" : "bg-co-bg text-co-ink hover:bg-co-bg-alt",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border",
            checked ? "border-co-bg" : "border-co-ink",
          )}
        >
          {checked ? <span className="block h-2 w-2 bg-co-bg" /> : null}
        </span>
        <span className="min-w-0">
          <span className="co-data block">{label}</span>
          {note ? (
            <span className={cn("mt-1 block text-[13px] leading-[1.5]", checked ? "text-co-panel-muted" : "text-co-muted")}>
              {note}
            </span>
          ) : null}
        </span>
      </button>
      {checked && children ? <div className="border-t border-co-border bg-co-bg p-4 text-co-ink">{children}</div> : null}
    </div>
  );
}
