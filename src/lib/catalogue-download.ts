/**
 * The 2026 Master Catalogue as a download (client, 8 Dec 2026: v46, the "Low" export).
 * One record so every link on the site — the Collections menu, the product panels, the
 * footer and the banner — names the same file, size and page count. Replace the PDF and
 * update `pages` / `sizeLabel` together; `catalogue-download.test.ts` checks both.
 */
export const CATALOGUE = {
  title: "Master Catalogue 2026",
  href: "/catalogue/cohuman-master-catalogue-2026.pdf",
  /** Name the browser saves the file under. */
  fileName: "Cohuman-Master-Catalogue-2026.pdf",
  pages: 48,
  sizeLabel: "5.8 MB",
  cover: { src: "/catalogue/cover.jpg", width: 900, height: 1273 },
  /** Spreads shown beside the cover in the banner, in catalogue order. */
  previews: [
    { src: "/catalogue/page-arq.jpg", alt: "Catalogue page: ARQ executive desk" },
    { src: "/catalogue/page-stretch-s.jpg", alt: "Catalogue page: Stretch S table types" },
    { src: "/catalogue/page-finishes.jpg", alt: "Catalogue page: finishes and technical specifications" },
  ],
  /** What is inside, as the catalogue's own contents page groups it. */
  contents: [
    "Designer collab",
    "Workspace systems",
    "Seating",
    "Phone booths",
    "Storage & power",
    "Finishes & specifications",
  ],
} as const;

/** "PDF · 48 pages · 5.8 MB" */
export const CATALOGUE_META = `PDF · ${CATALOGUE.pages} pages · ${CATALOGUE.sizeLabel}`;
