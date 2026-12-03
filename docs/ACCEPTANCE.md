# Acceptance scenarios — results

Tested **2 December 2026** against a **production build** (`npm run build`) served at the
GitHub Pages base path `/sdg-airlines-website/`, in a Chromium browser.

> **Not yet verified on GitHub Pages.** The repository
> `portvirtuallab/sdg-airlines-website` exists, but nothing has been published yet, so every
> result below is from the production build served locally at the real base path — not from a
> live Pages deployment. Section 9 lists exactly what still needs the live URL.

---

## 1. Open the rate quotation in one action — **PASS**

From the homepage at 1280px and at 360px, the rate quotation is **one click**:

- the header button "Get a simulated quote" → `.../sdg-airlines-quoter/quote.html`
- the hero button, same destination
- the operations bar tile "Get a simulated quote", same destination

At 360px the header button shortens to "Quote" visually but keeps the full accessible name
`Get a simulated quote`, so it reads the same to a screen reader at every width.

The printable result is reachable through the tool's own supported workflow — it prints from the
browser. **Not exercised:** producing an actual quotation requires a Port Virtual Lab PIN. The
tools were inspected without submitting anything. See section 9.

`/quote/` also exists as a guidance page listing the ten inputs the tool asks for, taken from
the deployed form, so a learner can gather them before starting.

## 2. Arrival charges as a distinct destination — **PASS**

`/arrival-charges/` is a dedicated page. It opens with the label "Destination station only" and
a notice that distinguishes it from the rate quotation in plain terms — *"This is not the rate
quotation… use this page when your case gives you a consignment that has already arrived."*

The glossary is reachable from that page, from every page footer, and from the resource index.
The two paths use the tools' own labels ("Arrival charges", "Rate quotation"), so the site and
the tool agree.

## 3. Master AWB reachable from the new homepage and the existing course link — **PASS**

- **From the new homepage:** the third operations-bar tile → `/master-awb/` → the authorised
  generator on Google Sites. Also in every page footer.
- **From the existing course link:** unchanged. The generator was not moved, copied or
  replaced; the site links out to it.
- **Legacy path:** `/quotations/master-awb-number-generator/` on the new host redirects to
  `/master-awb/`.

`/master-awb/` explains where the Team Name and PIN come from (the trainer), what the `083`
number is made of, and where it goes in the case documents — the MAWB itself, the flight
manifest, the house manifest and the invoice.

**Not exercised:** no number was requested. That needs authorised credentials. See section 9.

## 4. Trainer searches by airport code, and the data works without the map — **PASS**

`/search/?q=BCN` returns 14 results with **BARCELONA BCN ranked first**, ahead of the AZAHAR
service that is hubbed there and the flights that touch it. Exact IATA code matches are scored
above code prefixes, title prefixes, title substrings and full-text, in that order.

Flight numbers work too: `?q=Z9210` returns the nine EASTMED legs.

The station filter on `/network/` applies the same exact-code rule: typing a three-letter code
narrows to that station rather than every partial text match.

**Without the map:** every station is a row in the `/network/` directory with its ICAO code,
country, services and lane count, and every leg is a row on `/routes-schedules/`. The map is
inline SVG with no network request, but if it were ignored entirely no information would be
lost — which is why it is marked `role="img"` with a text alternative that points at the list.

## 5. Legacy URLs have working destinations — **PASS, with two external dependencies**

All **27** legacy path shapes are reproduced on the new host and redirect to a live page.
Verified in the browser: `/networkfleet/locations/` → `/network/`. Asserted for all 27 by
`tests/build.test.mjs`, which fails if any target falls outside the base path.

Three legacy pages were **empty on the source** and are not migrated — the quotation dashboard,
`resources/services` and `ready-to-play`. Each redirects to the nearest useful page and is
recorded in AUDIT.md (F6, F7, F8) for the owner.

Two destinations stay on external hosts on purpose: the **MAWB generator** and the **legacy
quotation form**. Both verified reachable.

**Downloads not verified at student access level** — five Google Drive files. Their sharing
settings cannot be checked without a student account, so they are labelled "Access unverified"
on the page and flagged as Q4. See section 9.

The secondary-domain retirement checklist is in [MIGRATION.md](MIGRATION.md) §4, including the
finding that **Google Sites cannot issue HTTP redirects**, which is why the link sweep has to
come before any domain change.

## 6. Keyboard, mobile, zoom, reduced motion and accessibility — **PASS**

**Automated.** axe-core 4.10.2, rulesets `wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa`, on
eleven pages — homepage, routes & schedules, a service page, network, a station page, fleet,
quote, arrival charges, resources, a resource detail page, an about page, search and 404:

> **0 violations.** `target-size` passes on 161 nodes on the schedules page.

Three real defects were found and fixed during this pass, all recorded in DESIGN.md §3:

| Defect | Cause |
|---|---|
| 2.5:1 grey text on the dark departure board | The `.muted` utility beat the `.board .muted` override, because utilities is the last cascade layer |
| 4.17:1 footer text at 12px | `--c-ink-faint` was measured against the paper surface but used on the sunk surface |
| The mobile quote button had no accessible name | Its long label was `display:none` and the short one was `aria-hidden` |

**Keyboard.** Skip link first in tab order and visible on focus. One focus ring, defined once,
never removed; it changes colour on dark surfaces rather than disappearing. Navigation, the
mobile menu toggle (with Escape to close and focus returned), all filters, the clear buttons
and search are operable. The dense schedule table sits in a focusable region
(`role="region"`, `tabindex="0"`, `aria-label="All departures, scrollable table"`) so it can be
scrolled from the keyboard.

**Mobile.** No horizontal page scroll at **320, 360 or 390** CSS pixels — measured
`document.scrollWidth === window.innerWidth` at each. Dense tables scroll inside their labelled
region rather than shrinking the type. Navigation collapses to a full-width column.

**Without JavaScript.** The navigation renders as a plain visible list, so no destination is
lost. Search says so and points at the directories, which list everything it can find.

**Reduced motion.** `prefers-reduced-motion: reduce` disables transitions, animations and smooth
scrolling.

**Contrast.** Every colour token records its measured ratio in `src/styles/tokens.css`.

**Not done: a screen-reader pass with a real assistive technology.** Automated checks and
semantic review are not a substitute for NVDA, JAWS or VoiceOver. See section 9.

## 7. Clean clone, production build, nested routes and performance — **PARTIAL**

**Build.** `npm ci` → `npm run check` (0 errors, 0 warnings) → `npm run build` → **87 HTML
pages**, 60 routes plus redirects. `npm test` — **18 of 18 pass**.

**Nested routes under the base path.** Direct loads and reloads verified for
`/routes-schedules/`, `/routes-schedules/eastmed/`, `/network/`, `/network/bcn/`, `/quote/`,
`/master-awb/`, `/search/` and the legacy redirects. A static 404 is emitted at `dist/404.html`,
which is what GitHub Pages serves.

**Measured weight** (production build, gzipped):

| Page | HTML | Requests | Transferred | CLS |
|---|---|---|---|---|
| Homepage | 6.3 KB | 2 | 11.5 KB | **0** |
| Routes & schedules (65 rows) | 10.2 KB | 2 | 11.0 KB | **0** |
| Network (27 stations) | 7.9 KB | 2 | — | — |

Shared CSS is **4.6 KB gzipped**. There are **no JavaScript bundles** (the three interactive
components are inline, a few hundred bytes each), **no webfonts**, **no images** and **no
third-party requests**. Every page is two requests: the document and one stylesheet.
Cumulative Layout Shift is **0** — the map reserves its space with `aspect-ratio`.

> **A Lighthouse score was not produced.** Lighthouse was not run, so no Performance number is
> reported here. The figures above are direct measurements from the browser's Navigation Timing
> and Layout Instability APIs on a local server, which is not a throttled mobile profile. The
> targets the brief sets should be met comfortably — two requests, 11 KB, no JavaScript, no
> fonts and zero layout shift leaves very little for a Lighthouse audit to penalise — but
> **that is a prediction, not a measurement.** Run Lighthouse against the deployed URL before
> signing this scenario off. See section 9.

## 8. Paired screenshots establishing an independent identity — **PASS**

Six screenshots in [screenshots/](screenshots/), paired desktop and mobile for the header,
homepage and schedules, plus the SDG Lines homepage for comparison.

The element-by-element comparison against SDG Lines is in [DESIGN.md](DESIGN.md) §2 — header,
hero, palette, typography, directory layout, dense data and photography all differ. SDG Lines
was inspected directly rather than assumed: cool navy and cyan, Inter / Space Grotesk /
JetBrains Mono, a mega-menu and stat counters. This site uses warm paper and a burnt-orange
signal, platform fonts only, a flat compact header, directory rows, and dark surfaces reserved
for operational data. Shared PVL attribution and the simulation notice connect the two
deliberately.

---

## 9. What is **not** verified

| # | Not verified | Why | Who can |
|---|---|---|---|
| 1 | Anything on a live GitHub Pages URL | No repository created, nothing published | Whoever owns the GitHub organisation |
| 2 | A Lighthouse mobile Performance score | Lighthouse was not run; local measurements are not a throttled mobile profile | Anyone, once deployed |
| 3 | Producing an actual quotation or arrival-charge calculation | Needs a Port Virtual Lab PIN. The tools were inspected without submitting. Nothing here stores, logs or links a credential | A trainer with authorised fixtures |
| 4 | Issuing a Master AWB number | Needs a Team Name and PIN | A trainer with authorised fixtures |
| 5 | The five Google Drive downloads at student access level | Sharing settings not checkable without a student account (Q4) | The course owner |
| 6 | A screen-reader pass with NVDA, JAWS or VoiceOver | Automated checks do not substitute | Anyone with the software |
| 7 | Whether any live case still submits the legacy Google Form (Q2) | Needs the course owners | Course owners |

Q1, Q3, Q5 and Q6 were answered by the product owner on 3 December 2026 and are applied —
AZAHAR is **SQUIRREL**, the fleet prefix is **`CA-`**, the contact route is
**coursemanager@playpcs.com**, and the repository is **`portvirtuallab/sdg-airlines-website`**.

Items 3 and 4 are the acceptance scenarios' own "test only with authorised fixtures" cases.
**No credential was entered anywhere during this work**, and `tests/build.test.mjs` fails the
build if a PIN, team name or email ever appears in a generated URL.
