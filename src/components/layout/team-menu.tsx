"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import type { NavLink } from "@/lib/nav";
import { cn } from "@/lib/utils";

/**
 * "Team" in the desktop bar: a button that opens a short list under it (Founders,
 * Designers). Opens on click, not hover — the same rule as the Collections panel — closes
 * on Escape, on a click outside and on following a link, and hands focus back to the
 * button after Escape. Square, one ink rule, no shadow or blur.
 */
export function TeamMenu({
  label,
  items,
  active,
  className,
  onDark,
}: {
  label: string;
  items: NavLink[];
  active: boolean;
  className: string;
  onDark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={listId}
        className={cn(className, open && !onDark && "text-co-ink")}
      >
        {label}
        <span
          aria-hidden
          className={cn(
            "absolute bottom-0 left-0 block h-[2px] w-full origin-left transition-transform duration-[400ms] ease-linear",
            onDark ? "bg-co-panel-fg" : "bg-co-ink",
            active || open ? "scale-x-100" : "scale-x-0",
          )}
        />
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute left-0 top-full z-10 mt-3 min-w-[180px] list-none border border-co-ink bg-co-bg p-0"
      >
        {items.map((item) => (
          <li key={item.href} className="border-b border-co-border last:border-b-0">
            <Link
              href={item.href}
              onClick={() => setOpen(false)}
              className="co-data block min-h-11 px-4 py-3 text-co-ink hover:bg-co-bg-alt"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
