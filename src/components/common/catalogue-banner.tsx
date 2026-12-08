import Image from "next/image";
import { CatalogueLink } from "@/components/common/catalogue-link";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/ui/scroll-reveal";
import { CATALOGUE, CATALOGUE_META } from "@/lib/catalogue-download";
import { cn } from "@/lib/utils";

/**
 * The Master Catalogue band: the cover and three spreads beside one download action.
 * Shown where a visitor is weighing products (home, /collections, product pages, /finishes)
 * — the page they can take to a meeting. The cover is itself a link to the file.
 *
 * Fog ground between the page and the ink CtaBand, so the two closing bands don't merge.
 * No shadow or tilt on the pages (Signal): square frames, 1px hair borders. Images are
 * `unoptimized` — small JPEGs served as is, because Vercel's image optimizer is over its
 * quota (it answers 402 for any image it has not cached, Dec 2026).
 */
export function CatalogueBanner({
  context,
  eyebrow = "Catalogue",
  heading = "Everything we make, in one file.",
  className,
}: {
  /** Analytics label for where the banner sits, e.g. "home" or "product:arq". */
  context: string;
  eyebrow?: string;
  heading?: string;
  className?: string;
}) {
  return (
    <section data-print="hide" className={cn("border-t border-co-border bg-co-bg-alt", className)}>
      <Reveal className="co-shell grid grid-cols-1 items-center gap-x-[clamp(32px,5vw,96px)] gap-y-10 py-[clamp(56px,7vw,112px)] lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="co-eyebrow">{eyebrow}</p>
          <h2 className="co-h2 mt-5 max-w-[18ch]">{heading}</h2>
          <p className="co-lead mt-5 max-w-[46ch]">
            The {CATALOGUE.title}: every collection with its sizes, table types, finishes and
            technical specifications. Share it with your architect, your team or your
            purchase desk.
          </p>
          <ul className="co-data mt-7 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-co-muted">
            {CATALOGUE.contents.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <CatalogueLink context={`banner:${context}`}>
                Download the catalogue <span aria-hidden>↓</span>
              </CatalogueLink>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <CatalogueLink context={`banner:${context}`} view>
                View online
              </CatalogueLink>
            </Button>
          </div>
          <p className="co-data mt-4 text-co-muted-2">{CATALOGUE_META} · Free, no sign-up</p>
        </div>

        <div className="order-first grid w-full max-w-[340px] grid-cols-[1fr_0.82fr] items-end gap-3 sm:max-w-[560px] sm:gap-4 lg:order-none lg:justify-self-end">
          <CatalogueLink
            context={`banner-cover:${context}`}
            aria-label={`Download the ${CATALOGUE.title} (${CATALOGUE_META})`}
            className="group block border border-co-border bg-co-bg"
          >
            <Image
              src={CATALOGUE.cover.src}
              alt={`${CATALOGUE.title} cover`}
              width={CATALOGUE.cover.width}
              height={CATALOGUE.cover.height}
              sizes="(min-width: 1024px) 300px, 52vw"
              unoptimized
              className="block h-auto w-full"
            />
          </CatalogueLink>
          <div className="grid gap-3 sm:gap-4">
            {CATALOGUE.previews.map((page) => (
              <div key={page.src} className="border border-co-border bg-co-bg">
                <Image
                  src={page.src}
                  alt={page.alt}
                  width={600}
                  height={424}
                  sizes="(min-width: 1024px) 250px, 44vw"
                  unoptimized
              className="block h-auto w-full"
                />
              </div>
            ))}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
