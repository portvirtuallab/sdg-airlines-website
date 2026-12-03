// @ts-check
import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

/**
 * Canonical host and base path.
 *
 * Both are read from the environment so the same source builds for the
 * production Pages URL, for a fork under a different owner, and for a later
 * custom domain, without touching any link in the codebase.
 *
 *   SITE  — origin only, no trailing path.   e.g. https://portvirtuallab.github.io
 *   BASE  — repository subpath with slashes. e.g. /sdg-airlines-website/
 *
 * Defaults match the proposed production repository PortVirtualLab/sdg-airlines-website.
 * Confirm the owner and repository before the first production deploy (AUDIT.md, Q5).
 */
const SITE = process.env.SITE_URL ?? "https://portvirtuallab.github.io";
const BASE = process.env.BASE_PATH ?? "/sdg-airlines-website/";

// Preview deployments must not be indexed; production must be.
const IS_PRODUCTION = process.env.DEPLOY_ENV === "production";

/**
 * Astro applies `base` to a redirect's SOURCE route but not to its
 * DESTINATION, so a bare "/about/" target resolves to the domain root and
 * 404s whenever the site is served from a repository subpath. Every
 * destination is therefore prefixed here, and `tests/redirects.test.mjs`
 * asserts the built output never contains an unprefixed target.
 */
/** @param {Record<string, string>} map */
const withBase = (map) =>
  Object.fromEntries(
    Object.entries(map).map(([from, to]) => [
      from,
      `${BASE.replace(/\/$/, "")}${to}`.replace(/\/{2,}/g, "/"),
    ])
  );

export default defineConfig({
  site: SITE,
  base: BASE,
  trailingSlash: "always",
  build: {
    format: "directory",
    // Keeps asset URLs stable across builds so caches and deep links survive.
    assets: "_assets",
  },
  /**
   * Legacy path compatibility.
   *
   * These are the paths the Google Sites publication used. Course material,
   * Classroom links and bookmarks point at them. Reproducing the same shapes
   * here means a link that is re-pointed at this host keeps working even if
   * only the origin is swapped. Astro emits a static redirect page for each,
   * which is all GitHub Pages can serve.
   *
   * Every entry maps to a row in docs/AUDIT.md section 2.
   */
  redirects: withBase({
    "/home/": "/",
    "/sdg-airlines/": "/about/",
    "/sdg-airlines/our-team/": "/about/team/",
    "/sdg-airlines/innovation/": "/about/innovation/",
    "/sdg-airlines/digitization/": "/about/digitization/",
    "/sdg-airlines/sustainability/": "/about/sustainability/",
    "/sdg-airlines/news/": "/about/news/",
    "/sdg-airlines/about-us/": "/about/escola-europea/",
    "/product-offer/": "/cargo-services/",
    "/product-offer/general-cargo/": "/cargo-services/general-cargo/",
    "/product-offer/temp-control/": "/cargo-services/temperature-controlled/",
    "/product-offer/dangerous-goods/": "/cargo-services/dangerous-goods/",
    "/product-offer/perishable-goods/": "/cargo-services/perishable-goods/",
    "/product-offer/customer-support/": "/about/contact/",
    "/product-offer/air-cargo-invoice/": "/resources/air-cargo-invoice/",
    "/networkfleet/": "/network/",
    "/networkfleet/locations/": "/network/",
    "/networkfleet/our-fleet/": "/fleet/",
    "/resources/equipments/": "/resources/ground-equipment/",
    // The legacy Services page was empty; the real service data is the schedule.
    "/resources/services/": "/routes-schedules/",
    "/resources/dlc/": "/resources/downloads/",
    "/resources/ready-to-play/": "/resources/",
    "/routes-schedules/routes-schedules/": "/routes-schedules/",
    "/quotations/": "/quote/",
    "/quotations/request-a-quotation/": "/quote/",
    // The legacy dashboard was empty; the quotation entry point is the useful destination.
    "/quotations/quotation-dashboard/": "/quote/",
    "/quotations/master-awb-number-generator/": "/master-awb/",
  }),

  integrations: [
    // The sitemap is always generated, so the <link rel="sitemap"> on every
    // page resolves in every environment. Whether a build is indexed is
    // controlled by the robots meta tag and robots.txt, not by withholding
    // the sitemap — a 404 on an advertised sitemap is its own defect.
    sitemap({ filter: (page) => !page.includes("/404") }),
  ],
  vite: {
    define: {
      __IS_PRODUCTION__: JSON.stringify(IS_PRODUCTION),
    },
  },
});
