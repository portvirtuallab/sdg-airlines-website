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

## Adding brand assets

The site ships with a **typographic lock-up** and no photography, because the legacy assets
carry no per-asset provenance (AUDIT.md Q7). Once rights are confirmed:

### The logo

1. Put the file in `public/` — `public/sdg-airlines-logo.svg`.
2. In `src/layouts/Base.astro`, replace the contents of `.brand`:

```astro
<a class="brand" href={href("/")}>
  <img src={href("/sdg-airlines-logo.svg")} alt="SDG Airlines" width="150" height="34" />
  <span class="brand__sub">Port Virtual Lab · Simulation</span>
</a>
```

Keep `width` and `height` on the image — they reserve the space and stop the header shifting.

Also replace `public/favicon.svg`.

### Editorial photography

The layout has room for it with no restructuring. On a content page, add at the top of the
body:

```html
<figure>
  <img
    src="/sdg-airlines-website/photos/apron-loading.jpg"
    srcset="/sdg-airlines-website/photos/apron-loading-800.jpg 800w,
            /sdg-airlines-website/photos/apron-loading-1600.jpg 1600w"
    sizes="(min-width: 62rem) 48rem, 100vw"
    width="1600" height="900"
    alt="A unit load device being loaded through the main deck door of a freighter."
    loading="lazy" decoding="async" />
  <figcaption class="text-sm muted">Credit — licence.</figcaption>
</figure>
```

Rules, all of which the brief requires:

- **Always** `width` and `height`, so the aspect ratio is reserved and nothing shifts.
- **Always** `srcset` and `sizes` — choose the mobile crop deliberately rather than letting a
  wide landscape shot shrink to an unreadable strip.
- `loading="lazy"` for anything below the fold; **never** on a hero image.
- Alt text describes what is happening operationally, not "a plane".
- Record the licence per asset, and add it to AUDIT.md §6.

Photography belongs on **editorial** pages. Keep it off the departure board, the station pages
and the directories — the brief asks for photography to distinguish editorial content from
operational data, and mixing them loses that signal.

### The hero

The homepage hero figure is the schematic map. To use a photograph instead, swap `<NetworkMap />`
in `src/pages/index.astro` for the figure above and move the map down to the schedules section —
do not stack both, the hero should carry one idea.

---

## Review workflow

1. Edit the Markdown.
2. Update `reviewed` to today and `status` to match what you actually did.
3. `npm run build && npm test`.
4. Open a pull request — CI runs a clean install, type-check, build and the tests.
5. Merge to `main` deploys, and the workflow verifies the live URL before the run goes green.

When a question in AUDIT.md §5 is answered, update the page **and** strike the row, so the
audit stays a true picture of what is outstanding.
