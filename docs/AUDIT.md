# SDG Airlines — content audit and URL migration matrix

Audit date: **2 December 2026**
Source of truth for the migration: **https://sites.google.com/playpcs.com/sdg-airlines**
Secondary domain under review: **https://sdgairlines.playpcs.com/**
Operational tools (unchanged, separately deployed): **https://portvirtuallab.github.io/sdg-airlines-quoter/**

Method: the official Google Sites publication was crawled page by page in a real browser (the
navigation tree was expanded in full), and each page's rendered text, embeds, outbound links and
downloads were recorded. Every row below was opened and checked individually.

---

## 1. Headline findings

| # | Finding | Impact | Disposition |
|---|---|---|---|
| F1 | **The legacy Routes & Schedules page contains no schedule data.** It renders a Google My Maps embed and six service badges. The badges are images, not links — they have no `href` and nothing behind them. There is no timetable, no cutoff, and no departure or arrival time anywhere on the legacy site. | High — the page named in course material cannot answer a schedule question | Rebuilt from the quoter's verified network data (see F2). No times were invented. |
| F2 | **The real network data lives in the quoter**, not the website: `.../sdg-airlines-quoter/data/tariffs.json`, generated `2026-11-19T16:06:53Z`. It holds 27 stations with ICAO codes, coordinates and UTC offsets; 6 services with hub and emblem; 42 legs with flight numbers, distances, flight and ground seconds and rotation offsets; 7 aircraft rotations; 702 published lanes. | High — this is the only source-backed operational data that exists | Vendored as a read-only descriptive snapshot (`src/data/network.json`) via `scripts/sync-network-data.mjs`. Rates, surcharges and arrival-charge tables were deliberately **not** copied — they stay in the quoter. |
| F3 | **Service emblem conflict.** The legacy site shows the AZAHAR service as **FLAMINGO**; the quoter dataset (newer, 2026-11-19) records it as **SQUIRREL**. | Medium — a learner comparing the two sees different names | **Resolved 3 December 2026:** the product owner confirmed **SQUIRREL**. The site already showed it; the legacy FLAMINGO badge is superseded. |
| F4 | `/routes-schedules` and `/routes-schedules/routes-schedules` are **duplicates**; the parent holds eBooking promotional copy, the child holds the map. | Low | Collapsed into one page; both legacy paths redirect to it. |
| F5 | The legacy **Request a Quote** page embeds Google Form `1FAIpQLSe0l6KI4iMR1spHb8_R3FkTqj_rhEVzMD1kIpfpONuG1PWjOQ`. It is **not** in the site navigation — it is reachable only from a homepage tile. | Medium — live cases may still link it | Legacy access preserved and explicitly labelled; the quoter is the default path. See Q2. |
| F6 | **`/quotations/quotation-dashboard` is empty** — heading only, no embed, no content. It *is* in the main navigation. | Medium — a navigation item that leads nowhere | Not migrated. Recorded as a broken destination for the owner. |
| F7 | **`/resources/services` is effectively empty** — the heading "REGULAR SERVICES" and nothing else. | Low | Folded into the rebuilt Routes & schedules page, which now carries the real service data. |
| F8 | **`/resources/ready-to-play` is effectively empty** — one line of copy, no embed, no game. | Low | Not migrated as a page. Recorded for the owner. |
| F9 | **The Master AWB generator exists and works** at `/quotations/master-awb-number-generator` ("Please fill in the form and request your AWB number to proceed with your case study"). It is **not in the site navigation** — it is reachable only by direct link. | High — a required exercise step that is hard to find | Kept live on Google Sites and given a first-class entry point on the new homepage and a dedicated page. Not replaced. |
| F10 | **`sdgairlines.playpcs.com` resolves 200 from Google (`Server: ESF`)** — it is a live custom-domain mapping onto the same Google Sites publication, not a separate site. | Medium — retiring it is a DNS and Sites change, not a content change | Retirement checklist in `docs/MIGRATION.md`. Both hosts serve identical content, so every path below applies to both. |
| F11 | Legacy marketing copy makes **commercial claims that are untrue of a simulation** — "more than +100 transportation professionals", "we have the most modern aircraft in the world", "TRY OUR CO2 CALCULATOR" (no calculator exists), a TaxiBot trial with Schiphol Airport, warehouse lighting savings. | High — misleading in a training product | Rewritten as descriptions of the simulation and its exercises. See section 4. |
| F12 | Legacy **downloads are Google Drive "view" links**, not direct files, and carry no format or size label. Four were found on `/resources/dlc`, one more on `/sdg-airlines/digitization`. | Medium — students may hit permission walls | Carried over as labelled external links with format stated. Access level unverified — see Q4. |
| F13 | The site's own cookie and consent chrome is **Spanish-language Google Sites UI** on an otherwise English site. | Low | Resolved by leaving Google Sites: the new site has no third-party consent banner and sets no cookies. |
| F14 | `/product-offer`, `/networkfleet` and `/resources` are **link-list stubs** with no content of their own. | Low | Rebuilt as real directory pages. |
| F15 | **Four aircraft are assigned to two services each** (`WEST AFRICA\|WESTMED`, and two aircraft on `ASIA`). The source publishes each service's leg offsets independently and does not state which service an aircraft flies on which day of its cycle, so two services sharing an aircraft compute the same clock time for their first departure. | Medium — a learner could read it as two simultaneous departures | Both are shown, and the schedules page carries a notice saying exactly what the source does and does not state. The "Cycle day" column is labelled as counting within a single service's own sequence. No frequency is inferred from it — see F16. |
| F16 | An earlier draft of this site divided rotation length by aircraft count to print an effective frequency ("Daily · 2 aircraft"). Given F15 that figure is not supported by the data. | Medium — invented operational data | Removed. The site now prints only what is published: rotation length and aircraft count. |
| F17 | **Resolved 8 December 2026, except one line.** The sheets were checked against the manufacturers. **ATR 72-600F: correct throughout** — 27.05 m span, 27.17 m length, 23,000 kg MTOW, 22,350 kg MLW, 9.2 t payload, 75 m³, 1,030 NM, all matching ATR's own figures. **A321P2F: two cells corrected from Airbus** — wingspan 122.08 m → **35.80 m** (Airbus: 117 ft 5 in), and "gross volume 27 tonnes" → **208 m³ containerised** (the 27 t was the payload repeated into the wrong row). Corrections are marked *Manufacturer* on the page with the legacy value noted beside them. Only the environmental figure remains open — see Q8. *Original finding below.* |
| | **The fleet specification sheets are tables rendered as images, and several figures are wrong.** The A321P2F wingspan is given as **122.08 m** (an A321 spans roughly 36 m); its "gross volume" is given as **27 tonnes**, a weight; the landing-distance row is duplicated, once with the ATR's 915 m and once with 3,806 ft; and the "environmental performance" figure, CO₂/100 kg — 54 g 0.12, is **identical for every type**, so it cannot be type-specific. | High — a training site teaching false figures, in a format no screen reader can read | Transcribed into real HTML tables on `/fleet/`. **Nothing was silently corrected** — a corrected figure would be one this project invented. Each unreliable row is published with the caveat shown beside it, and the original image is kept behind a disclosure so the transcription can be checked. Needs the product owner — see Q8. |

---

## 2. URL migration matrix

Paths are relative to `https://sites.google.com/playpcs.com/sdg-airlines` and, identically, to
`https://sdgairlines.playpcs.com`. Destination paths are relative to the new site's base path.

Status key: **V** verified in browser · **E** verified empty or stub · **X** external dependency retained

| # | Legacy path | Title | Underlying asset or service | Destination | Action | St. | Owner |
|---|---|---|---|---|---|---|---|
| 1 | `/` and `/home` | SDG Airlines | Google Sites page | `/` plus `/home` alias | Rebuild | V | Web |
| 2 | `/sdg-airlines` | SDG Airlines | page | `/about/` | Rewrite (F11) | V | Content |
| 3 | `/sdg-airlines/our-team` | Our Team | page, fictional roster | `/about/team/` | Migrate, label as simulated | V | Content |
| 4 | `/sdg-airlines/innovation` | Innovation | page | `/about/innovation/` | Migrate, trim claims | V | Content |
| 5 | `/sdg-airlines/digitization` | Digitization | page plus Drive PDF | `/about/digitization/` | Migrate; download as external link | V | Content |
| 6 | `/sdg-airlines/sustainability` | Sustainability | page plus EU and IATA links | `/about/sustainability/` | Migrate; drop the CO2 calculator claim (F11) | V | Content |
| 7 | `/sdg-airlines/news` | News | 5 static items, undated | `/about/news/` | Migrate as undated notes | V | Content |
| 8 | `/sdg-airlines/about-us` | About Us | Escola Europea text and credits | `/about/escola-europea/` | Migrate | V | Content |
| 9 | `/product-offer` | Product Offer | link stub | `/cargo-services/` | Rebuild as directory | E | Web |
| 10 | `/product-offer/general-cargo` | General Cargo | page, full specifications | `/cargo-services/general-cargo/` | Migrate | V | Content |
| 11 | `/product-offer/temp-control` | Temp Control | page plus IATA TCR link | `/cargo-services/temperature-controlled/` | Migrate | V | Content |
| 12 | `/product-offer/dangerous-goods` | Dangerous Goods | page plus IATA DGR link | `/cargo-services/dangerous-goods/` | Migrate | V | Content |
| 13 | `/product-offer/perishable-goods` | Perishable Goods | page plus IATA PCR link | `/cargo-services/perishable-goods/` | Migrate | V | Content |
| 14 | `/product-offer/customer-support` | Customer Support | 4 lines, no contact details | `/about/contact/` | Merge; needs real contact route (Q3) | V | Content |
| 15 | `/product-offer/air-cargo-invoice` | Air Cargo Invoice | charge-component list | `/resources/air-cargo-invoice/` | Migrate; cross-link the quoter | V | Content |
| 16 | `/networkfleet` | Network&Fleet | link stub | `/network/` | Rebuild as directory | E | Web |
| 17 | `/networkfleet/locations` | Locations | 24 station names rendered as images | `/network/` and `/network/<code>/` | Rebuild from verified data (F2) | V | Web |
| 18 | `/networkfleet/our-fleet` | Our Fleet | 4 aircraft types, named tails | `/fleet/` | Migrate; reconcile with rotations (Q6) | V | Content |
| 19 | `/resources` | Resources | link stub | `/resources/` | Rebuild as searchable index | E | Web |
| 20 | `/resources/equipments` | Equipments | ground-handling equipment | `/resources/ground-equipment/` | Migrate | V | Content |
| 21 | `/resources/services` | Services | **empty** (F7) | — | Not migrated; folded into schedules | E | Owner |
| 22 | `/resources/ulds` | ULDs | 9 ULD specifications with dimensions | `/resources/ulds/` | Migrate as a specification table | V | Content |
| 23 | `/resources/dlc` | DLC | 4 Drive downloads | `/resources/downloads/` | Migrate as labelled links (F12) | V | Content |
| 24 | `/resources/ready-to-play` | Ready to play? | **empty** (F8) | — | Not migrated | E | Owner |
| 25 | `/routes-schedules` | Booking & schedules | eBooking promotional copy | `/routes-schedules/` | Collapse (F4) | V | Web |
| 26 | `/routes-schedules/routes-schedules` | Routes & Schedules | map plus 6 unlinked badges (F1) | `/routes-schedules/` and `/routes-schedules/<service>/` | Rebuild from verified data | V | Web |
| 27 | `/quotations` | Quotations! | one line plus an image link | `/quote/` | Replace with the quoter entry point | V | Web |
| 28 | `/quotations/request-a-quotation` | Request a Quote | **Google Form** `1FAIpQLSe0l6...WjOQ` | `/quote/#legacy-form` | Legacy access retained (F5, Q2) | X | Owner |
| 29 | `/quotations/quotation-dashboard` | Quotation Dashboard | **empty** (F6) | — | Not migrated | E | Owner |
| 30 | `/quotations/master-awb-number-generator` | Master AWB Number Generator | authorised MAWB workflow | `/master-awb/`, which links out — the tool **stays on Google Sites** | Keep live, do not replace (F9) | X | Owner |

### Assets and downloads

| Asset | Source | Format | Destination | Status |
|---|---|---|---|---|
| Air Waybill, ready to fill | `drive.google.com/file/d/1QtVMuknjuyjC4xK-tyQFKK6RhdITTuCM` | PDF, size unverified | `/resources/downloads/` | X — access level unverified (Q4) |
| INCOTERMS, printable | `drive.google.com/file/d/1Mtji7rv9zXO-rrTGZ_JwnOhP7fjLe5mw` | PDF | `/resources/downloads/` | X — same |
| Air cargo terms glossary | `drive.google.com/file/d/1P1VEdzpZcgnXu_3UroaK4_3PU8K5kiOT` | PDF | `/resources/downloads/` | X — the quoter glossary is offered alongside it |
| Air cargo container JPG set | `drive.google.com/file/d/1ZtLdh8PNJMm60v8uvgZBXqlsdEzbPg18` | JPG | `/resources/downloads/` | X — same |
| e-AWB multilateral agreement | `drive.google.com/file/d/18XbFKCkwI_ZQstzD5EFZQfXpBQDqPWHT` | PDF | `/about/digitization/` | X — same |
| Routes map | Google My Maps embed | iframe | `/routes-schedules/` | Replaced by an SVG map built from the verified station coordinates, with a keyboard-accessible list beside it |
| Logo, "We Fly" wordmark, photography | Google Sites image CDN | — | `public/` | **Not republished** — see section 6 |

### Operational destinations (verified 2 December 2026, all HTTP 200)

| Site action | Destination |
|---|---|
| Get a simulated quote | `https://portvirtuallab.github.io/sdg-airlines-quoter/quote.html` |
| Check arrival charges | `https://portvirtuallab.github.io/sdg-airlines-quoter/arrival.html` |
| Open the cargo rating desk | `https://portvirtuallab.github.io/sdg-airlines-quoter/` |
| Air cargo glossary | `https://portvirtuallab.github.io/sdg-airlines-quoter/glossary.html` |
| Get a Master AWB number | `https://sites.google.com/playpcs.com/sdg-airlines/quotations/master-awb-number-generator` |
| PVL air export exercise | `https://portvirtuallab.github.io/operations/airfreight/index.html` |

---

## 3. What the quoter needs from a learner

Taken from the deployed forms on 2 December 2026, so the site can tell learners what to have ready.

**Rate quotation** (`quote.html`): airport of departure · airport of destination · nature and
quantity of goods · currency, EUR or USD · Incoterm 2020, default CPT · ready-for-departure date ·
optional chargeable-weight override · handling · customs clearance · days in the destination
warehouse · name · email address · Port Virtual Lab PIN, described on the form as "your
institution's code". The result is a printable rate line.

**Arrival charges** (`arrival.html`): airport of arrival · chargeable weight in kg · number of
pieces · nature of goods · currency · handling · customs clearance · days in the destination
warehouse · name · email address · Port Virtual Lab PIN.

> The PIN and email fields were **not** exercised. Both tools were inspected without submitting
> anything. Nothing in this repository stores, logs or forwards a Team Name, PIN or email address,
> and no credential appears in any URL the site generates.

---

## 4. Commercial claims rewritten (F11)

| Legacy claim | Why it was changed | Replacement |
|---|---|---|
| "We are an international team of more than +100 transportation professionals" | States a workforce that does not exist | Described as a simulated airline operated by Escola Europea for training |
| "we have the most modern aircraft in the world, the Airbus A350, in our fleet" | Marketing superlative about a fictional fleet | The fleet page states the simulated fleet and what each type is used for in exercises |
| "TRY OUR CO2 CALCULATOR" | No such calculator exists on the site or in the tools | Removed. The quoter's ETS surcharge and its GLEC emissions factor are described instead |
| "SDG AIRLINES is testing a TaxiBot in collaboration with Schiphol Airport" | Asserts a real partnership | Removed |
| "new energy-efficient lighting ... avoiding 285 tons of CO2 emissions per year" | Fabricated operational metric | Removed |
| "Our SDG Airline Cargo eServices portal allows you to make routine bookings (eBookings)" | No booking portal exists | Replaced with the real path: quote, then MAWB, then the case |
| "Track the status of your cargo by mail" and "Recovery Promise ... within 24 hours" | Service promises with nothing behind them | Kept on the General cargo page, clearly marked as exercise parameters |

---

## 5. Open questions

### Resolved

| Q | Question | Answer | Resolved |
|---|---|---|---|
| Q1 | AZAHAR service emblem: **SQUIRREL** (quoter) or **FLAMINGO** (legacy site)? | **SQUIRREL.** The site already showed it; no change was needed. The legacy FLAMINGO badge is superseded. | 2026-12-03, product owner |
| Q3 | `/product-offer/customer-support` gives no contact address or form. What should the contact route be? | **coursemanager@playpcs.com.** `/about/contact/` now carries it and is no longer marked incomplete. | 2026-12-03, product owner |
| Q5 | Confirm the GitHub owner and repository name, and therefore the base path. | **`portvirtuallab/sdg-airlines-website`**, so `https://portvirtuallab.github.io/sdg-airlines-website/`. This matches the defaults already in `astro.config.mjs`. | 2026-12-03, product owner |
| Q6 | Legacy fleet tails (`EI-`) or quoter tails (`CA-`)? | **`CA-`.** The site already used them; the fleet page now states this is confirmed rather than contested. | 2026-12-03, product owner |
| Q7 | Logo and photography rights. | **Resolved by supply.** The product owner provided the SDG Airlines logo and the ATR 72-600F artwork directly, and instructed that the brand colours and the legacy fleet photography be used. Brand assets are now in `src/assets/`. | 2026-12-03, product owner |

### Still open

| Q | Question | Owner | Blocks |
|---|---|---|---|
| Q2 | Does any live case still submit the legacy Google Form `1FAIpQLSe0l6...`? If not, it can be retired. | Course owners | Retiring `/quotations/request-a-quotation` |
| Q4 | Are the five Google Drive downloads shared as "anyone with the link"? Not testable without a student account. | Product owner | Acceptance scenario 5 |
| Q8 | **The environmental performance figure** — `CO₂/100 kg — 54 g 0.12` — is printed identically for every aircraft type, so it is a simulation parameter, not a specification. Is it meant to be per type or fleet-wide? *(Narrowed 8 December 2026: the physical figures were resolved against the manufacturers, below.)* | Product owner | The last caveat on `/fleet/` |
| Q9 | **`CA-SDLL` “Maria” has no namesake.** It flies in the operational rotation but does not appear on the fleet material, which names eleven other aircraft. Who is she? A proposal that fits the pattern is **Maria Theresia von Paradis** (1759–1824), Viennese pianist and composer, blind from childhood, for whom Mozart is believed to have written a concerto. | Product owner | The namesakes section on `/fleet/` |
| Q10 | **No photograph exists for `CA-SDJJ` Alondra or `CA-SDDD` Fanny.** The legacy fleet page carries livery photographs for six aircraft only. Both currently show their type, marked as such. Producing artwork for them is the only fix. | Escola Europea | Per-aircraft photography on `/fleet/` |

---

## 6. Brand assets

**Updated 3 December 2026.** The product owner supplied the SDG Airlines logo and the ATR
72-600F artwork directly, and instructed that the brand colours and the legacy fleet and
equipment photography be used. Q7 is closed on that basis.

What is now in the repository, under `src/assets/`:

| Asset | Count | Source |
|---|---|---|
| Logo | 1 | Supplied by the product owner |
| Hero aircraft artwork | 1 | Supplied by the product owner |
| Aircraft photography and spec sheets | 10 | Legacy fleet page |
| Ground handling photography | 8 | Legacy equipment page |

All are processed through Astro's image pipeline, which emits responsive WebP with explicit
dimensions. The two spec-sheet images were 1.4 MB PNGs; they come out at 35–113 KB.

### Namesake portraits

The eleven aircraft namesake cards were migrated from the legacy fleet page on 8 December 2026,
with their biographies. Ten are portraits of historical figures.

The eleventh, **Olivia**, is a photograph of an identifiable child — the director's
granddaughter, per the acknowledgements on the Escola Europea page. It was raised explicitly
rather than migrated silently. **The product owner confirmed on 8 December 2026 that it should
stay**, on the grounds that it was already published on the legacy site.

Recorded here because it is a decision about republishing a minor's photograph, and the record
of who took it should not live only in a chat log. To reverse it later, replace
`src/assets/namesakes/olivia.png` with artwork carrying no photograph — the card layout needs
no change.

### Palette

Sampled from the supplied logo artwork rather than guessed:

| Token | Value | Use |
|---|---|---|
| Brand cyan | `#03b8d9` | Graphics, rules, the map, accents on dark surfaces. **Only 2.25:1 on paper, so never small text on a light surface.** |
| Brand navy | `#242e59` | Ink (12.4:1) and the primary action plate (13.0:1 with white) |
| Paper | `#f7f9fc` | Page background, taken from the logo's own backdrop |
| Signal | `#0b7489` | Links and small accented text — cyan darkened until it reaches 5.1:1 |

The **automatic dark mode was removed**. The brief asked for a light palette with dark surfaces
reserved for operational data; inverting the whole page destroyed that distinction, and a
trainer projecting in a light room saw a different page from a student on a dark-themed phone.
The dark surface is now a component decision, not a user-agent preference.
