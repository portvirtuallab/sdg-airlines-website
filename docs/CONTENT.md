# Maintaining the content

## Where each kind of content lives

| Content | Where | Edited by |
|---|---|---|
| Editorial pages (about, cargo services, resources) | `src/content/**/*.md` | Content owner |
| Stations, services, legs, rotations | `src/data/network.json` — **generated** | `scripts/sync-network-data.mjs` |
| Tool URLs, navigation | `src/lib/site.ts` | Web |
| Legacy path redirects | `astro.config.mjs` → `redirects` | Web |
| Colour, type, spacing | `src/styles/tokens.css` | Web |

---

## Writing an editorial page

Add a Markdown file to the right collection. The front matter is validated at build time, so a
missing field fails the build rather than publishing a blank page.

```markdown
---
title: Ground handling equipment
description: One sentence, unique across the whole site — this becomes the meta description.
order: 30
kind: reference          # resources only
source: https://sites.google.com/playpcs.com/sdg-airlines/resources/equipments
status: verified
reviewed: 2026-12-02
---

Body in Markdown.
```

### The provenance fields are not bureaucracy

`source`, `status` and `reviewed` are **rendered at the foot of every page**. A trainer can see
what has been checked and when.

| `status` | Means |
|---|---|
| `verified` | Checked against the legacy source and migrated faithfully |
| `rewritten` | Content kept, but a claim was corrected — say what and why in `note` |
| `original` | Written for this site; set `source: original` |
| `unverified` | **Has an unresolved question and is not finished.** The page renders an "Incomplete" banner automatically. |

Use `unverified` honestly. `src/content/about/contact.md` is the worked example: the legacy
page gave no contact details, so the page says so rather than inventing one.

### House rules

- **Never invent an operational figure.** If the source has no number, omit it, or write
  "Schedule unavailable" where its absence affects the task.
- **Mark derived values as derived.** Anything computed rather than published says so on the page.
- **Correct commercial claims.** This is a training simulation. If legacy copy asserts a
  partnership, a workforce or a tonne of CO₂ saved, rewrite it and record it in
  [AUDIT.md](AUDIT.md) §4.
- **Downloads state their format**, and `accessUnverified: true` where the sharing settings
  could not be checked.
- **Keep copy translatable.** Short sentences, no idiom, no text baked into images. Publish
  only completed languages — there is no partial-translation mode.
- **Never put a credential in a URL.** No PIN, team name or email in a link, a query string or
  an example. `tests/build.test.mjs` fails the build if one appears.

### Renaming

The filename is the URL. Renaming `ulds.md` changes `/resources/ulds/`. If you rename, add a
redirect in `astro.config.mjs` so existing course links survive.

---

## Refreshing the network data

`src/data/network.json` is generated. **Do not hand-edit it.**

```bash
node scripts/sync-network-data.mjs
npm run build && npm test
```

It pulls from the deployed quoter and keeps only descriptive data — stations, services, legs,
rotations and which lanes exist. It never copies a rate, a surcharge or an arrival charge:
those belong to the quoter, and `tests/data.test.mjs` fails if they turn up here.

Run it whenever the quoter's tariffs are regenerated, so the schedules and the rates agree.
The snapshot records `$sourceGeneratedAt`, which is the date every page shows as "tariffs of".

If the upstream shape changes, the data tests name the problem — a service whose declared leg
count no longer matches, a leg referencing an unknown station, a broken leg sequence.

---

## Images

### Where they live, and why

**All images go in `src/assets/`, never in `public/`.** Only `favicon.svg` sits in `public/`.

Anything under `src/assets/` goes through Astro's image pipeline, which converts to WebP,
generates the responsive sizes, and writes real `width` and `height` into the markup so the box
is reserved before the file loads. The two legacy spec sheets were 1.4 MB PNGs; they come out
between 35 and 113 KB. An image dropped into `public/` gets none of that and is shipped at full
weight.

```
src/assets/
  brand/      logo
  photos/     hero artwork
  fleet/      aircraft photography and the original spec sheets
  equipment/  ground handling photography
```

### Adding a photograph to a page

```astro
---
import { Image } from "astro:assets";
import apron from "../assets/equipment/container-loader.jpg";
---
<div class="media media--photo">
  <Image
    src={apron}
    alt="A container loader raising a unit load device to an aircraft main deck door."
    widths={[320, 640]}
    sizes="(min-width: 48rem) 22rem, 92vw"
    loading="lazy"
  />
</div>
```

Rules:

- `loading="lazy"` for anything below the fold. **Never** on the hero — it is the largest
  paint, and the homepage hero also sets `fetchpriority="high"`.
- `widths` and `sizes` together: choose the mobile size deliberately rather than letting a wide
  landscape shot shrink to an unreadable strip.
- Alt text describes what is happening operationally, not "a plane". It is teaching material.
- Wrap in `.media` with an aspect class (`--photo`, `--wide`, `--hero`) so the box is fixed.

### Adding a gallery to a resource page

The `resources` collection takes a `gallery` in front matter. Paths are relative to the
Markdown file, and Astro validates that each one exists at build time — a typo fails the build
rather than shipping a broken image.

```yaml
gallery:
  - src: ../../assets/equipment/warehouse.jpg
    alt: The SDG Airlines cargo warehouse, with loading docks and racked freight.
    caption: 1,500 m² warehouse with direct airport access
```

### Where photography belongs

On **editorial** pages: fleet, resources, about. Keep it off the departure board, the station
pages and the directories. The brief asks for photography to distinguish editorial content from
operational data, and mixing them loses that signal.

### If a photograph does not exist

Say so. The fleet page has four photographed tails out of seven; the other three get a hatched
panel stating the registration and "No photograph on file". **Do not substitute a stock image
of a different aircraft** — on a training site that teaches the wrong airframe.

### Replacing the logo

`src/assets/brand/sdg-airlines-logo.png`, referenced once in `src/layouts/Base.astro`. The
artwork carries its own light backdrop, which is why `.brand__plate` paints `#f7f9fc` behind
it. A transparent SVG replacement can drop that plate.

`public/favicon.svg` is drawn by hand in the brand colours and is separate.

### Data that arrives as a picture

The legacy fleet spec sheets were tables saved as images: not selectable, not searchable,
invisible to a screen reader, unusable on a phone. They were transcribed into
`src/data/fleet-specs.ts` and render as real tables.

**Transcribe, do not decorate.** And when the source is wrong — the A321 wingspan of "122.08 m"
is not possible — publish the source figure with the caveat beside it and raise a question.
Silently correcting it would mean publishing a number this project invented. See AUDIT.md F17
and Q8.

---

## Review workflow

1. Edit the Markdown.
2. Update `reviewed` to today and `status` to match what you actually did.
3. `npm run build && npm test`.
4. Open a pull request — CI runs a clean install, type-check, build and the tests.
5. Merge to `main` deploys, and the workflow verifies the live URL before the run goes green.

When a question in AUDIT.md §5 is answered, update the page **and** strike the row, so the
audit stays a true picture of what is outstanding.
