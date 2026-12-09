// PARTLY CONFIRMED — the cohuman.in email addresses, the founders and the office contacts
// below are real and supplied by the client. Everything still marked `TODO: confirm` is a placeholder that
// must be replaced before launch.

/**
 * Canonical origin, used for `metadataBase`, every `canonical`/`og:url`, the sitemap,
 * robots.txt and llms.txt.
 *
 * `cohuman.in` is the live domain (it matches the confirmed `@cohuman.in` inboxes).
 * `NEXT_PUBLIC_SITE_URL` overrides it so preview deployments advertise their own origin
 * instead of pointing every crawler and social scraper at production — set it to
 * `https://$VERCEL_URL` on preview environments. Trailing slashes are stripped because
 * every consumer concatenates a path onto this value.
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  // www is the primary host: Vercel 308-redirects the bare domain to it, so canonicals,
  // og:url and the sitemap must name www or every one of them points at a redirect.
  if (!raw) return "https://www.cohuman.in";

  const withScheme = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL is not a valid URL: ${raw}. Use an origin like https://www.cohuman.in.`,
    );
  }
}

export const siteConfig = {
  name: "Cohuman",
  legalName: "Cohuman Modularr LLP",
  tagline: "Precision-made modular office furniture",
  /** Co-founders, in the order the client gave them. Also on /about from founders.json. */
  founders: ["Tushar Shah", "Jigar Rathod"],
  /** The founders as prose — "Tushar Shah and Jigar Rathod". */
  founder: "Tushar Shah and Jigar Rathod",
  url: resolveSiteUrl(),
  /**
   * Lead inbox. Every website lead (quote, B2B, showroom visit) is emailed here — see
   * `recordLead` in src/lib/leads/store.ts — and it is the first address shown publicly.
   */
  email: "tushar@cohuman.in",
  emails: [
    {
      address: "tushar@cohuman.in",
      label: "Sales & enquiries",
      note: "Quotes, product questions and showroom bookings.",
    },
    {
      address: "jigar@cohuman.in",
      label: "Jigar",
      note: "Projects, production and installation.",
    },
    {
      // Forwards to devan@officeideas.in at the mail server; nothing to do here.
      address: "devan@cohuman.in",
      label: "Devan",
      note: "Projects and specification.",
    },
    {
      address: "accounts@cohuman.in",
      label: "Accounts",
      note: "Invoices and payments.",
    },
  ],
  // From the back page of the 2026 catalogue (v18), which the client confirmed replaces
  // the earlier Hazira Road address and number. WhatsApp assumed to be the same line.
  phoneDisplay: "+91 90811 29000",
  phoneE164: "919081129000",
  whatsappE164: "919081129000", // TODO: confirm the WhatsApp line is the catalogue number
  address: {
    line1: "G, Shree Arc 2, Udhana–Magdalla Road",
    line2: "Opp. Shanidev Temple, near Sosyo Circle, Udhana, Surat, Gujarat 395002",
    locality: "Surat",
    region: "Gujarat",
    postalCode: "395002",
    country: "India",
  },
  /** Social profiles, as printed in the catalogue. Also the Organization's `sameAs`. */
  social: {
    instagram: { handle: "@cohuman.india", href: "https://www.instagram.com/cohuman.india/" },
  },
  /** Cities the catalogue lists the company in, in its order. */
  cities: ["Surat", "Mumbai", "Ahmedabad"],
  hours: "Open · Closes 8 pm",
  /**
   * Printed beside the hero render and in the footer, the way a drawing set carries a
   * site datum. TODO: confirm — these are Surat's city-centre coordinates, not the
   * Udhana showroom's; replace them with the showroom's own once surveyed.
   *
   * The label's spaces are no-break (U+00A0): HTML collapses an ordinary double space to
   * one, so the gap between the two coordinates never rendered, and a plain space let
   * "N" or "E" wrap away from its figure.
   */
  coordinates: {
    lat: 21.1702,
    lng: 72.8311,
    label: "21.1702° N  72.8311° E",
  },
  /**
   * OFF ON PURPOSE. Google's listing at the catalogue address is still named "FURNITURE
   * CONCEPTS 2.0" — the previous trading name, which the site must never show (CLAUDE.md,
   * "No heritage claims"), and a keyless embed cannot hide it. Once the Google Business
   * Profile is renamed to Cohuman, set this to:
   *   "https://www.google.com/maps?q=Shree+Arc+2,+Udhana-Magdalla+Road,+near+Sosyo+Circle,+Udhana,+Surat,+Gujarat+395002&output=embed"
   * and the map appears on the homepage's visit section and on /contact.
   */
  mapEmbedUrl: "",
  enquiryTurnaround: "two working days",
  /**
   * Offices, each with the people who actually answer for it. A contact's `phone` is null
   * where the number has not been supplied yet — the UI drops the call link rather than
   * showing a number nobody answers. Layout from the client, 9 Dec 2026: Surat Experience Center (Tushar),
   * Surat factory (Jigar), Mumbai office (Devan, Kirti).
   */
  offices: [
    {
      city: "Surat",
      state: "Gujarat",
      role: "Experience Center",
      contacts: [
        { name: "Tushar Shah", title: "Co-founder & CEO", phone: { display: "+91 98251 43360", e164: "919825143360" } },
      ],
      address: [
        "G, Shree Arc 2, Udhana–Magdalla Road",
        "Opp. Shanidev Temple, near Sosyo Circle, Udhana, Surat, Gujarat 395002",
      ],
      hours: "Open · Closes 8 pm",
    },
    {
      city: "Surat",
      state: "Gujarat",
      role: "Factory",
      contacts: [
        { name: "Jigar Rathod", title: "Co-founder & COO", phone: { display: "+91 90999 97987", e164: "919099997987" } },
      ],
      address: [], // TODO: the factory's address — not supplied yet
      hours: null,
    },
    {
      city: "Mumbai",
      state: "Maharashtra",
      role: "Office",
      contacts: [
        { name: "Devan Shah", title: null, phone: { display: "+91 96197 77680", e164: "919619777680" } },
        { name: "Kirti Desai", title: "Mumbai lead", phone: { display: "+91 73040 10989", e164: "917304010989" } },
      ],
      address: [],
      hours: null,
    },
    {
      city: "Ahmedabad",
      state: "Gujarat",
      role: "Representative engineer",
      contacts: [],
      address: [],
      hours: null,
    },
  ],
  /**
   * Photographs of the Surat showroom. Drop the files into `public/site/` and list them
   * here; anything missing is simply not rendered, so the page never ships a broken image.
   *
   * EMPTY ON PURPOSE. The only photo on file, `public/site/surat-storefront.jpg`, shows the
   * shop sign "FURNITURE CONCEPTS-2.0" — the previous trading name, which the site must
   * never show (CLAUDE.md, "No heritage claims"). It stays on disk but is not listed. Add
   * a showroom photo without the old signage — interior, or the façade once re-signed:
   *
   *   { src: "/site/<file>.jpg", alt: "…", caption: "Udhana, Surat" },
   */
  suratPhotos: [] as readonly { src: string; alt: string; caption: string }[],
} as const;

export function whatsappHref(prefilledMessage?: string) {
  const base = `https://wa.me/${siteConfig.whatsappE164}`;
  if (!prefilledMessage) return base;
  return `${base}?text=${encodeURIComponent(prefilledMessage)}`;
}

export interface OfficeContact {
  name: string;
  /** Null where the client gave none — the UI then shows the name and number only. */
  title: string | null;
  phone: { display: string; e164: string } | null;
}

export interface Office {
  city: string;
  state: string;
  role: string;
  contacts: OfficeContact[];
  address: string[];
  hours: string | null;
}

export function telHref(e164: string = siteConfig.phoneE164) {
  return `tel:+${e164}`;
}

export function mailtoHref(address: string, subject?: string) {
  return subject ? `mailto:${address}?subject=${encodeURIComponent(subject)}` : `mailto:${address}`;
}
