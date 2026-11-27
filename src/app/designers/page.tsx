import type { Metadata } from "next";
import { DesignerCard } from "@/components/about/designer-card";
import { CtaBand } from "@/components/common/cta-band";
import { PageHero } from "@/components/common/page-hero";
import { SectionHeading } from "@/components/common/section-heading";
import { StaggerContainer, StaggerItem } from "@/components/ui/scroll-reveal";
import { catalog } from "@/lib/catalog";
import { breadcrumbJsonLd } from "@/lib/seo/structured-data";
import { SHARE_IMAGE } from "@/lib/seo/share-image";

const DESCRIPTION =
  "The designers Cohuman works with. Each designs a collection that Cohuman makes in its own factory in Surat.";

export const metadata: Metadata = {
  title: "Designers",
  description: DESCRIPTION,
  alternates: { canonical: "/designers" },
  openGraph: { title: "Designers", description: DESCRIPTION, url: "/designers", images: [SHARE_IMAGE] },
  twitter: { title: "Designers", description: DESCRIPTION },
};

/**
 * Designers (under Team in the main menu). One card per entry in `designers.json`, each
 * linking to the collection it designed — so adding a designer is one JSON entry plus
 * their pieces' `designer` field, and their collection appears here by itself.
 */
export default async function DesignersPage() {
  const designers = await catalog.getDesigners();

  const crumbs = breadcrumbJsonLd([{ name: "Designers" }]);
  const people = designers.map((designer) => ({
    "@context": "https://schema.org",
    "@type": "Person",
    name: designer.name,
    jobTitle: designer.title,
    ...(designer.studio ? { worksFor: { "@type": "Organization", name: designer.studio } } : {}),
    ...(designer.linkedin ? { sameAs: [designer.linkedin] } : {}),
  }));

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(people) }} />
      <PageHero
        eyebrow="Team"
        title="The designers behind the collections."
        titleClassName="max-w-[18ch]"
        lead="Cohuman makes furniture; the designers it works with decide how it looks. Each designs a collection, and each collection is made in the factory in Surat."
      />

      <section className="co-shell co-section">
        <SectionHeading
          eyebrow="01 / Designers"
          title="Who designs for Cohuman."
          blurb="More designers join as new collections are added."
        />
        <StaggerContainer className="grid grid-cols-1 gap-x-[clamp(32px,5vw,96px)] gap-y-16 md:grid-cols-2">
          {designers.map((designer, index) => (
            <StaggerItem key={designer.slug}>
              <DesignerCard designer={designer} figure={index + 1} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      <CtaBand
        tone="light"
        heading="Send a floor plan. Get it back as a drawing."
        body="Tell us which pieces you like and we will fit them to your plan."
        subject="Designers page enquiry"
      />
    </div>
  );
}
