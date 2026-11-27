# Website plan — meeting of 27 Nov 2026

What the meeting asked for, mapped to code. **Do** = built in this batch. **Gated** = built so it
switches on by itself when the asset/decision lands. **Blocked** = nothing to build until an input
arrives (owner named). **Off-site** = no website change.

Source of truth for tops, finishes and colours: `Cohuman_Catalogue_2026_v31.pdf`, technical
specifications spread (printed pp. 68–69; PDF page 35). Already encoded in `src/lib/finishes.ts`.

## 1. Configurator (`/configure`)

| # | Change | Where | Status |
|---|---|---|---|
| 1.1 | Length and depth become a **free range**: any value between min and max (e.g. 897 within 800–1200), typed or stepped, validated. Height stays 750. | `src/lib/configurator/range.ts` (new), `options.ts`, `configurator-steps.tsx`, `configurator-controls.tsx` | Do |
| 1.2 | **One range per table type, identical across every system**, Square legs and Loop legs included (they now offer the same table types instead of "details to come"). Min/max are the widest values already in the Stretch S / V data. | `systems.ts`, `table-types.ts` (new) | Do |
| 1.3 | Table types named by **seater**: Single seater, Two seater, Four seater, Six seater, Meeting / conference, Round table, Cabin table. Sharing / non-sharing wording removed from the UI (data stays; set aside until it can be illustrated). | `table-types.ts`, `summary.ts`, `configurator-steps.tsx` | Do |
| 1.4 | Top step shows **table core (3)**, **edge details**, finish. **Corner details removed.** | `configurator-steps.tsx`, `options.ts`, `summary.ts` | Do |
| 1.5 | **Screen partition** and **Modesty panel** are checkboxes (screen reveals its type + fabric; modesty "details to come"). | `configurator-steps.tsx` | Do |
| 1.6 | **Electrical (VOLT & BOLT) and cable steps removed** — handled when the customer engages. Power data and product pages stay. | `configurator.tsx`, `configurator-steps.tsx`, `summary.ts` | Do |
| 1.7 | Wood types apply to all products (PLB, plywood, HDHMR) — already the three core options. | `finishes.ts` | Done |
| 1.8 | Square / Loop legs images | `public/configurator/leg-square.jpg`, `leg-loop.jpg` | Gated (Smit) |

Open discrepancy: the meeting said **four** edge details; catalogue p. 68 prints **three**
(Straight, Chamfered, Round). Catalogue is the single source, so three ship; adding a fourth is a
one-line change in `EDGE_OPTIONS` once someone names it.

## 2. Product data and anatomy

| # | Change | Where | Status |
|---|---|---|---|
| 2.1 | Fill every "Not available" that the catalogue / ranges / seats / configurations can fill (Stretch V, F, Apex, Element, E, R, Type A, chairs). Remaining gaps listed in the sheet. | `product-spec-layout.tsx`, `collection-gallery.tsx`, `collections.json`, `docs/cohuman-missing-data.xlsx` | Do |
| 2.2 | Wire box = hidden round metal cable tray under the centre of the top. Copy corrected where the wire box is described. | `pros/parts.ts`, `varidex/parts.ts` | Do |
| 2.3 | Cabin table **long-beam code dropped** (the inferred 1800/2000 mm code); cabin table carries the standard range. | `pros/configs.ts`, `pros/index.ts` (`inferredCodes`) | Do |
| 2.4 | Stretch F: many top colours; legs differ from other Stretch models (Jigar). | `collections.json` | Blocked — colour list (Jigar); legs note Do |
| 2.5 | Accessory photos: remove supplier logos (Volt, "Curvy"). Inpaint with OpenCV, check by eye; anything that does not come out clean is re-cropped or reported. | `public/pieces/{pop-up-box,cable-cubby,power-dock,power-track,floor-box,cable-manager}` | Do (best effort) |
| 2.6 | Height-adjustable table; Storage section | — | Blocked — catalogue / Jigar |
| 2.7 | Colour names stay as the vendors' until Devan decides (names / hex / Asian Paints codes). | — | Off-site |

## 3. Designer section

| # | Change | Where | Status |
|---|---|---|---|
| 3.1 | `designers.json` + schema + `catalog.getDesigners()`; Parth Makwana, title **"Strategic design partner"**, studio ONEISTOONE design (catalogue p. 5). | `src/data/designers.json`, `src/lib/catalog/designer-schema.ts` | Do |
| 3.2 | Short paragraph + photo under Designer collab on `/collections` (and the credit on each piece links to the designer). The catalogue says "profile to come", so the paragraph uses only facts already in the catalogue — **for Parth to approve**. Photo slot renders only when the file exists. | `collections/page.tsx`, `designer-card.tsx` | Do / photo Gated |
| 3.3 | **`/designers` page**; **Team** in the main menu with Founders and Designers; the page lists designers and each links to their collection, so more designers can join. | `src/app/designers/page.tsx`, `nav.ts`, `site-header.tsx`, sitemap, llms.txt | Do |
| 3.4 | Hover render shows the **same product** as the white view (only the background changes) — fix cards whose hover picture is a different size/variant (Duet two-seater). | `collection-menu.ts`, `pieces.json` | Do (data check per piece) |

## 4. Seating

| # | Change | Where | Status |
|---|---|---|---|
| 4.1 | Spectrum is not a single chair. Replace with **Novo/Ovo** and **Vertic**; add **Zeta** and **Alex**. Catalogue v31 lists only Ergohuman, Spectrum mbm and Zita; photos and details are in the CoHuman Drive folder / newer catalogue, neither on this machine. Entries are written with names, type and group; pages render a labelled empty frame ("Photos to come") and **Not available** rows until pictures arrive. | `pieces.json`, `piece-schema.ts` (`imagePending`), `collection-menu.ts` | Do (data) / photos Blocked (Smit) |
| 4.2 | Spellings to confirm: "Novo/Ovo" (one chair or two?), "Zeta" vs catalogue's "Zita". | — | Confirm |

## 5. Company content

| # | Change | Where | Status |
|---|---|---|---|
| 5.1 | /about **factory machines on white**, each with name/function, replacing the six floor photographs once machine images exist (factory not photoshoot-ready for ≥ 1 month). | `src/lib/factory-machines.ts`, `about/page.tsx` | Gated (Smit: images into Media › Factory Machines) |
| 5.2 | Founders' LinkedIn: field already supported; add `linkedin` + Organization `sameAs` when profiles exist. | `founders.json`, JSON-LD | Blocked (Smit via Jigar, Tushar) |
| 5.3 | Completed-sites gallery | — | Deferred (Devan) |
| 5.4 | Showroom phone = Tushar's, opening hours to add | `site-config.ts` | Blocked — number and hours |
| 5.5 | **Google profile.** Showroom profile stays Furniture Concepts (authorised representative); factory profile is taken over. Map embed stays **off**; CLAUDE.md note and memory updated. Site does **not** name Furniture Concepts / Office Ideas: CLAUDE.md "No heritage claims" and "Represented-brand claims" need the client's explicit OK first. | `CLAUDE.md`, memory | Do (docs) / Confirm (dealer wording) |
| 5.6 | Take over factory profile; ask Jigar for access | — | Off-site (Darshil, Smit) |

## 6. SEO audit

Code-level audit of metadata, canonicals, JSON-LD, sitemap, llms.txt, headings, alt text, link
integrity. Report in `docs/seo-audit-2026-11-27.md`; clear defects fixed in the same batch,
the rest listed.

## Order of work

1. Tests first for range model, table types, designers schema, chairs (RED).
2. 1.x configurator, then 2.x data, 3.x designers, 4.x chairs, 5.x about.
3. 2.5 image cleanup, 6 audit.
4. `npm test`, `npm run lint`, `npm run build`, browser check at 1440 / 390.
5. Update CLAUDE.md, the missing-data sheet, memory.

## Inputs still needed

Smit: factory machine images, Square/Loop leg images, chair photos, founders' LinkedIn, factory
GBP access, colour-naming talk with Devan. Jigar: Stretch F top colours, storage details.
Parth: photo and approval of paragraph. Tushar: showroom number, hours. Devan: dealer wording,
fourth edge detail, "Novo/Ovo" and "Zeta" spellings.
