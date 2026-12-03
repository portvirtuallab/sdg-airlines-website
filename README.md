# SDG Airlines — website

The public website for **SDG Airlines®**, the simulated cargo airline of
[Port Virtual Lab](https://www.pvl.one/), operated by
[Escola Europea – Intermodal Transport](https://www.escolaeuropea.eu/).

It replaces the Google Sites publication at
`sites.google.com/playpcs.com/sdg-airlines`. Learners use it to find a routing, reach the
rate quotation and arrival charges tools, and get the Master Air Waybill number their PVL case
needs.

> **This site describes a training simulation.** SDG Airlines is not a real airline. Nothing on
> it books cargo or sells a service.

---

## What this repository owns, and what it does not

| Owned here | Owned elsewhere |
|---|---|
| Discovery, guidance and the hand-off to the tools | **Rate calculation, tariffs, surcharges and destination charges** — `portvirtuallab.github.io/sdg-airlines-quoter/` |
| Routes, schedules, network and fleet **pages** | The **Master AWB generator** — still on Google Sites, authorised workflow, not replaced |
| Migrated editorial content | The source network data, pulled read-only into `src/data/network.json` |

Rates and charge tables are deliberately **not** copied into this repository.
`tests/data.test.mjs` fails the build if they ever appear.

---

## Quick start

```bash
npm ci
npm run dev      # http://localhost:4322/sdg-airlines-website/
```

```bash
npm run build    # static output in dist/
npm test         # build-output and data tests — run AFTER a build
npm run check    # Astro + TypeScript type-check
```

`npm test` reads `dist/`, so build first. That is deliberate: the failures worth catching —
a link that drops the base path, a redirect pointing at the domain root — only exist in
built output.

---

## Stack

Astro 5 with TypeScript, static output, no UI framework. Client JavaScript is scoped to three
interactive components (schedule filters, station filters, site search) and every one of them
degrades: without JavaScript the directories still list everything and the navigation is a
plain list of links.

```
src/
  content.config.ts      Content collections: schema, provenance, review dates
  content/               Migrated editorial content as Markdown
    about/ cargo-services/ resources/
  data/network.json      Read-only snapshot of the verified network data
  lib/
    site.ts              Tool URLs, navigation, href()/canonical() base-path helpers
    network.ts           Typed access and derived values (local times, frequencies)
  components/            OpsBar, DepartureBoard, NetworkMap
  layouts/Base.astro     Head, header, footer, skip link, metadata
  pages/                 Routes, plus search-index.json.ts and robots.txt.ts
  styles/
    tokens.css           Design tokens — the only place colours and sizes are defined
    base.css             Layers: base, components, utilities
scripts/
  sync-network-data.mjs  Refreshes src/data/network.json from the quoter
tests/                   Build-output and data-integrity tests
docs/                    Audit, migration matrix, design rationale, content guide
```

---

## Deploying to GitHub Pages

### One-time repository setup

1. Push to `github.com/portvirtuallab/sdg-airlines-website`.
2. **Settings → Pages → Build and deployment → Source → GitHub Actions.**
3. Push to `main`.

That is all. `.github/workflows/deploy.yml` builds, type-checks, tests, uploads the Pages
artifact and deploys it with the official Pages actions. The deployment job carries the
`pages: write` and `id-token: write` permissions; the build job does not.

### The canonical host is read from the deployment

The workflow passes `SITE_URL` and `BASE_PATH` from `actions/configure-pages`, so the
canonical URLs, the sitemap, every asset path and every internal link follow whatever
repository the site is deployed from. **Rename the repository, fork it under another owner, or
add a custom domain later, and nothing in the source needs editing.**

The repository is **`portvirtuallab/sdg-airlines-website`**, so the public URL is
**`https://portvirtuallab.github.io/sdg-airlines-website/`** — which is what the defaults in
`astro.config.mjs` already assume. Override them for a different host with:

```bash
SITE_URL=https://example.org BASE_PATH=/ npm run build
```

### Verifying a deployment

The deploy job fetches the URL GitHub actually published and fails the run if the homepage or
any of four nested routes does not return 200. So a green deploy means the live site was
checked, not that an upload succeeded.

To check by hand:

```powershell
curl -sS -o NUL -w "%{http_code}`n" https://portvirtuallab.github.io/sdg-airlines-website/routes-schedules/
```

### Rolling back

Pages keeps the deployment history, and the workflow is re-runnable:

1. **Settings → Pages**, or the **Deployments → github-pages** environment, shows what is live.
2. To restore a known-good commit, open **Actions → Deploy to GitHub Pages**, pick the run for
   that commit, and choose **Re-run all jobs**. It rebuilds that exact tree and redeploys it.
3. If the bad commit is on `main`, `git revert` it as well — otherwise the next push deploys it
   again.

`workflow_dispatch` is enabled, so a maintainer can also deploy `main` without pushing.

### Checking the workflow

**Actions → Deploy to GitHub Pages.** The run has two jobs: `build` (install, type-check,
build, test, upload) and `deploy`. If `build` fails the site is untouched — a broken commit
cannot replace a working deployment.

---

## Updating content

### Editorial pages

Markdown in `src/content/`. Front matter is validated at build time by
`src/content.config.ts`, so a missing field fails the build rather than shipping a blank page.
Every entry carries:

- `source` — the legacy URL it came from, or `original`
- `status` — `verified`, `rewritten`, `original` or `unverified`
- `reviewed` — the date it was last checked

`source`, `status` and `reviewed` are rendered at the foot of each page. That is intentional:
a trainer can see what has been checked.

The file name becomes the URL, so **renaming a file changes a public URL.** Add a redirect in
`astro.config.mjs` if you do.

### Network, schedules and fleet data

Do not edit `src/data/network.json` by hand. It is a snapshot of the quoter:

```bash
node scripts/sync-network-data.mjs
npm run build && npm test
```

The script copies only descriptive data — stations, services, legs, rotations and which lanes
exist. It never copies a rate. If the upstream shape changes, `tests/data.test.mjs` says so.

### Tool URLs and navigation

`src/lib/site.ts`. Every outbound destination is defined once there.

---

## Accessibility

Target: **WCAG 2.2 AA**. Verified on 2 December 2026 with axe-core 4.10.2 against
`wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa` on eleven pages — **0 violations**. Manual
keyboard and responsive checks at 320, 360, 390 and 1280 CSS pixels. Full results in
[docs/ACCEPTANCE.md](docs/ACCEPTANCE.md).

Colour tokens record their measured contrast ratios in `src/styles/tokens.css`. If you change
one, re-measure it — the footer's small text sits on the sunk surface, which is the tightest
case in the palette.

---

## Documentation

| Document | What it covers |
|---|---|
| [docs/AUDIT.md](docs/AUDIT.md) | Content audit, the full URL migration matrix, rewritten claims, and seven open questions with owners |
| [docs/MIGRATION.md](docs/MIGRATION.md) | Cutover and the `sdgairlines.playpcs.com` retirement checklist, with rollback |
| [docs/DESIGN.md](docs/DESIGN.md) | The two visual explorations, why one was chosen, and the comparison against SDG Lines |
| [docs/CONTENT.md](docs/CONTENT.md) | Adding brand assets, writing content, the review workflow |
| [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) | The eight acceptance scenarios, with what was verified and what was not |

---

## Licence and marks

PortVirtualLab © Escola Europea Short Sea Shipping, Spain. The Port Virtual Lab® name and mark,
along with SDG Lines®, SDG Airlines®, MEDtrade® and Playforwarding®, are owned by Escola
Europea de Short Sea Shipping AEIE.
