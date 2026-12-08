"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackCatalogueDownload } from "@/lib/analytics";
import { CATALOGUE } from "@/lib/catalogue-download";

/**
 * A link that downloads the Master Catalogue PDF. A plain `<a download>`, not `next/link`
 * (a file, not a route), and no form in front of it: the catalogue is the sales tool, so
 * nothing stands between a visitor and the file. Each click is tracked by `context`.
 */
export function CatalogueLink({
  context,
  view = false,
  onClick,
  children,
  ...props
}: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "download"> & {
  context: string;
  /** Open the PDF in a new tab instead of saving it. */
  view?: boolean;
}) {
  return (
    <a
      {...props}
      href={CATALOGUE.href}
      type="application/pdf"
      {...(view ? { target: "_blank", rel: "noopener" } : { download: CATALOGUE.fileName })}
      onClick={(event) => {
        trackCatalogueDownload(view ? `${context}:view` : context);
        onClick?.(event);
      }}
    >
      {children}
    </a>
  );
}
