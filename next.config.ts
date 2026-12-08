import type { NextConfig } from "next";

// All imagery is served from `public/` now — the Unsplash remote pattern this used to
// carry is gone along with the stock photography it allowed.
const nextConfig: NextConfig = {
  /*
    React <ViewTransition> on route changes (`src/components/layout/page-transition.tsx`):
    the next page is drawn down over the last. Experimental in Next 16 — set this to false
    and every navigation is a plain swap again; nothing else depends on it.
  */
  experimental: {
    viewTransition: true,
  },
  /*
    Files served straight from `public/` — the hero films and posters, and the images
    drawn `unoptimized` (finish swatches, configurator tiles) — otherwise go out with
    `max-age=0, must-revalidate`, so every visit re-checks each one. Their names are not
    content hashes, so browsers keep them for a day and refresh in the background for a
    week after; the CDN keeps them a year (each deploy starts a fresh edge cache, so a
    replaced file is never served stale past a release). `/_next/image` responses are
    cached by `images.minimumCacheTTL` below and `_next/static` by Next itself.
  */
  async headers() {
    return [
      {
        source: "/:path*.:ext(jpg|jpeg|png|webp|avif|svg|mp4|webm|pdf)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, s-maxage=31536000, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
  // Retired URLs, kept working: the Residence sector became Hospitality.
  async redirects() {
    return [{ source: "/sectors/residence", destination: "/sectors/hospitality", permanent: true }];
  },
  images: {
    /*
      Custom loader (Dec 2026): Vercel's optimizer ran out of quota and answered 402 for
      every size/format it had not cached. Images now come from WebP copies built by
      scripts/build-images.mjs into public/_img/ — see src/lib/image-loader.ts. The
      settings below still shape the srcset widths Next asks the loader for.
    */
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    /*
      Next only encodes at qualities listed here — a `quality=` a component asks for that
      is absent from this list is refused, so this array and the components must agree.

      72 is the hero: it is the LCP image, full-bleed behind a scrim and a headline, so
      the extra bytes between 72 and 75 buy nothing a visitor can see. 75 is the default
      everything else inherits. 90 is the series renders and the full-screen viewer, both
      of which get magnified past 1:1, and the project photographs (homepage, /projects,
      sector pages), which the client found soft at 75.
    */
    qualities: [72, 75, 90],
    // AVIF first, WebP for the browsers without it. Next's default order is the reverse,
    // which means Chrome and Safari both take the larger file.
    formats: ["image/avif", "image/webp"],
    // A year: the filenames under `public/` are content, not hashes, but every URL the
    // optimiser serves carries `w` and `q`, so a re-encode is a different URL anyway.
    minimumCacheTTL: 31536000,
    /*
      Next's default tops out at 3840. Nothing under `public/` is wider than 1920 (the
      three heroes and the project photographs; series renders are 1400, most else 1600), and the optimiser
      never enlarges — a request for w=3840 returns the source width and burns its own
      cache entry for a byte-identical file. Capping at 1920 removes two of those per
      image per format.

      The widest fractional consumers are `62vw` (the homepage's lead project and
      src/components/series/series-stage.tsx) and `58vw` (the /projects plate rail). Trade-off, stated plainly: on a
      3840px viewport that 62vw slot wants ~2380px and now gets 1920, so it can render
      marginally soft — but the 1400px source holds no extra detail to serve anyway.

      Fixed-pixel `sizes` ("140px" in series-config-rail, `${w}px` in series-anatomy)
      draw from `imageSizes`, not this list, and are unaffected.
    */
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
  },
};

export default nextConfig;
