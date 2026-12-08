import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ClipReveal } from "@/components/ui/clip-reveal";
import { FigureCaption } from "@/components/ui/figure-caption";
import { RegistrationCross } from "@/components/ui/registration-cross";
import type { Designer } from "@/lib/catalog";
import { cn } from "@/lib/utils";

/**
 * One designer, set like a founder: a 4:5 photograph (a labelled empty frame until the
 * photo is supplied — never a stock face), name, title, studio and a short paragraph where supplied, then
 * a link to the collection they designed. `compact` is the strip under a collection's
 * heading on /collections, `full` the card on /designers.
 */
export function DesignerCard({
  designer,
  figure,
  collectionHref,
  layout = "full",
}: {
  designer: Designer;
  figure?: number;
  /** Where "See the collection" goes; defaults to the group's anchor on /collections. */
  collectionHref?: string;
  layout?: "compact" | "full";
}) {
  const href = collectionHref ?? `/collections#${designer.collection.group}`;
  const compact = layout === "compact";

  return (
    <article
      id={designer.slug}
      className={cn("scroll-mt-[96px]", compact ? "grid grid-cols-[96px_1fr] items-start gap-5 sm:grid-cols-[140px_1fr] sm:gap-8" : "flex flex-col")}
    >
      {/* Full layout caps the photo at 360px, a portrait's size beside the founders. */}
      <figure className={cn(!compact && "w-full max-w-[360px]")}>
        <div className="relative">
          {designer.photo ? (
            <ClipReveal className="aspect-[4/5] border border-co-border bg-co-bg-alt">
              <Image
                src={designer.photo.src}
                alt={designer.photo.alt}
                fill
                sizes={compact ? "140px" : "(min-width: 400px) 360px, 100vw"}
                // Served as is: Vercel's image optimizer is over its quota (402 on new images,
                // Dec 2026). The file is already 720 × 900, twice the card's width.
                unoptimized
                className="object-cover object-top"
              />
            </ClipReveal>
          ) : (
            <div
              role="img"
              aria-label={`Photograph of ${designer.name} to follow`}
              className="flex aspect-[4/5] items-end border border-co-border bg-co-bg-alt p-3"
            >
              <span className="co-eyebrow">{compact ? "Photo to follow" : "Photograph to follow"}</span>
            </div>
          )}
          <RegistrationCross className="-left-2 -top-2 z-10 text-co-ink" />
        </div>
        {figure ? (
          <FigureCaption n={figure} className="mt-3">
            {designer.name}, {designer.title}
          </FigureCaption>
        ) : null}
      </figure>

      <div className={cn(!compact && "mt-7 border-t border-co-ink pt-5")}>
        <h3 className={compact ? "co-h3" : "co-h2"}>{designer.name}</h3>
        <p className="co-data mt-3">{designer.title}</p>
        {designer.studio ? <p className="co-data mt-1 text-co-muted-2">{designer.studio}</p> : null}
        {designer.bio ? (
          <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.55] text-co-ink-soft">{designer.bio}</p>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          {compact ? (
            <Button asChild variant="link" arrow>
              <Link href={`/designers#${designer.slug}`} aria-label={`About ${designer.name}`}>
                About the designer
              </Link>
            </Button>
          ) : (
            <Button asChild variant="link" arrow>
              <Link href={href}>{designer.collection.label}</Link>
            </Button>
          )}
          {designer.linkedin ? (
            <Button asChild variant="link" arrow>
              <a href={designer.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn<span className="sr-only"> — {designer.name} (opens in a new tab)</span>
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
