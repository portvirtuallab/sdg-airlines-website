/**
 * Site-wide configuration.
 *
 * Every outbound operational destination lives here and nowhere else, so a
 * tool URL changes in one place. Internal paths are written base-relative and
 * passed through `href()`, which prefixes Astro's configured base path — that
 * is what keeps the site working under a GitHub Pages repository subpath and
 * under a later custom domain without edits.
 */

export const SITE = {
  name: "SDG Airlines",
  /** Used in <title>, never as a claim of a real carrier. */
  tagline: "Air cargo training simulation",
  operator: "Escola Europea – Intermodal Transport",
  programme: "Port Virtual Lab",
  /** IATA airline prefix used by the Master AWB generator. */
  awbPrefix: "083",
  description:
    "SDG Airlines is a Port Virtual Lab training simulation for air cargo operations. Check routes and schedules, calculate a simulated rate and get the documents you need for your PVL case.",
  locale: "en",
} as const;

/**
 * Verified operational destinations.
 * All six were confirmed HTTP 200 on 2 December 2026 — see docs/AUDIT.md.
 * These are external services; the website links to them and owns none of them.
 */
export const TOOLS = {
  /**
   * The "Get a simulated quote" button opens the rating desk's front page, not
   * quote.html directly — the product owner's decision on 3 December 2026.
   *
   * Trade-off worth knowing: the desk is one further click from the rate
   * quotation form, so acceptance scenario 1 ("the quotation in one action")
   * is no longer literally met. In exchange a learner lands somewhere that
   * shows both rating tools and the reference material, which is the better
   * first stop when they are not yet sure which one they need.
   */
  quote: {
    label: "Get a simulated quote",
    url: "https://portvirtuallab.github.io/sdg-airlines-quoter/index.html",
    code: "WT · ETS · XR · AW",
    description:
      "The cargo rating desk: rate quotation, arrival charges and the reference material, in one place.",
  },
  /** Direct link to the rate quotation form, used where that is the point. */
  quoteDirect: {
    label: "Open the rate quotation",
    url: "https://portvirtuallab.github.io/sdg-airlines-quoter/quote.html",
    code: "WT",
    description:
      "Rate quotation from origin to destination: chargeable weight, the rate band, surcharges and the charges waiting at the destination station.",
  },
  arrival: {
    label: "Check arrival charges",
    url: "https://portvirtuallab.github.io/sdg-airlines-quoter/arrival.html",
    code: "SD · CH · TD · ST",
    description:
      "Destination station only: security, customs clearance, truck loading, terminal handling, storage and import documentation.",
  },
  desk: {
    label: "Open the cargo rating desk",
    url: "https://portvirtuallab.github.io/sdg-airlines-quoter/",
    code: "DESK",
    description: "Both rating tools and the reference material in one place.",
  },
  glossary: {
    label: "Air cargo glossary",
    url: "https://portvirtuallab.github.io/sdg-airlines-quoter/glossary.html",
    code: "REF",
    description:
      "Every term the simulation puts on screen — chargeable weight, weight break, rate class, charge codes and the Incoterms.",
  },
  mawb: {
    label: "Get a Master AWB number",
    url: "https://sites.google.com/playpcs.com/sdg-airlines/quotations/master-awb-number-generator",
    code: "MAWB",
    description:
      "Issues the Master Air Waybill number for your shipment. Runs in the existing authorised Port Virtual Lab workflow.",
  },
  exercise: {
    label: "PVL air export exercise",
    url: "https://portvirtuallab.github.io/operations/airfreight/index.html",
    code: "CASE",
    description: "The air export case these tools feed into.",
  },
  /** Legacy path retained while live cases are confirmed — AUDIT.md Q2. */
  legacyQuoteForm: {
    label: "Legacy quotation form",
    url: "https://docs.google.com/forms/d/e/1FAIpQLSe0l6KI4iMR1spHb8_R3FkTqj_rhEVzMD1kIpfpONuG1PWjOQ/viewform",
    code: "LEGACY",
    description:
      "The Google Form used by the previous website. Kept reachable for cases that still reference it.",
  },
} as const;

export const EXTERNAL = {
  pvl: "https://www.pvl.one/",
  escola: "https://www.escolaeuropea.eu/",
  legacySite: "https://sites.google.com/playpcs.com/sdg-airlines",
} as const;

/** First-level navigation. Directory pages carry the detailed lists. */
export const NAV = [
  { label: "Cargo services", href: "/cargo-services/" },
  { label: "Routes & schedules", href: "/routes-schedules/" },
  { label: "Network & fleet", href: "/network/" },
  { label: "Resources", href: "/resources/" },
  { label: "About", href: "/about/" },
] as const;

/**
 * Prefix an internal path with the configured base path.
 * Always use this for internal links, assets and JSON fetched by the client.
 */
export function href(path: string): string {
  const base = import.meta.env.BASE_URL || "/";
  return `${base.replace(/\/$/, "")}/${path.replace(/^\//, "")}`.replace(/\/{2,}/g, "/");
}

/** Absolute URL for canonical links, social metadata and the sitemap. */
export function canonical(path: string): string {
  const site = import.meta.env.SITE ?? "https://portvirtuallab.github.io";
  return new URL(href(path), site).toString();
}
