# Design rationale

Creative direction from the brief: *an air cargo operations desk with editorial photography and
the clarity of an airport departure board.*

---

## 1. Two explorations

Both were worked up against the same three screens — header, homepage hero, schedules — before
one was taken forward.

### Exploration A — "Editorial airline"

A conventional cargo-airline marketing site. Full-bleed photographic hero of a freighter on the
apron, white overlay card with the H1, a four-up card grid of services beneath, warm neutral
palette, generous white space, photography carrying the mood on every page. Schedules as a
plain striped table in the page flow.

**Why it was not taken forward.** Two reasons:

1. **It buries the work.** The audience is a learner arriving from an exercise link with a
   class running. A full-bleed photographic hero puts the one thing they came for — quote,
   schedule, MAWB — below the fold.
2. **It is the direction that most resembles the legacy site**, which is what we are replacing.

> **Revised 3 December 2026.** A third reason originally stood above these: that the
> photography did not exist, because the legacy imagery had no per-asset provenance (AUDIT.md
> Q7). The product owner has since supplied the logo and aircraft artwork and instructed that
> the legacy fleet and equipment photography be used, so that objection is gone. Direction B
> still won on the two reasons above, but it now **carries photography** — see §4.

### Exploration B — "Operations desk" — **chosen**

The page is a working surface. Warm off-white paper for editorial content and graphite ink;
dark surfaces are **reserved for operational data** — the operations bar and the departure
board — so that the one visual shift on the page always means "this is data you act on". One
signal accent, used for the primary action and for links, and nothing else.

The hero is an asymmetric split: text and the two actions on the left, a schematic network map
on the right, built at build time from the verified station coordinates. Dense data lives in
departure-board tables with tabular numerals and monospace IATA codes. Directories are wide
rows, not cards; cards are kept for distinct entry points only.

**Why it won.**

- It ships today, with no asset-rights dependency, and it is honest about that rather than
  using placeholder imagery.
- The learner's three tasks are visible within the first screen on a phone.
- The departure board is the one visual idea the brief actually asked for, and making it the
  centrepiece rather than a detail gives the site a character the legacy site never had.
- Photography can be added later **without redesigning anything** — the editorial pages have
  the space reserved for it. See [CONTENT.md](CONTENT.md).

---

## 2. Independence from SDG Lines

SDG Lines (`sdglines.com`) is the sibling Port Virtual Lab product and the brief's benchmark
for depth. It was inspected on 2 December 2026 at desktop and mobile widths. The brief requires
a **recognisably independent** result across header, hero, directory layout, palette,
typography and photography.

| | SDG Lines | SDG Airlines |
|---|---|---|
| **Header** | Mega-menu: seven top-level items, each opening a panel of child links with one-line descriptions. Separate search icon, "Arrival charges" and "PVLONE" in the utility area, "Request a quote" button. | One compact row, five flat items, no panels. Directory pages carry the detail instead. One dominant "Get a simulated quote" button; PVL.ONE as a utility link. |
| **Hero** | Centred, full-width **dark navy** band. Eyebrow, three-line H1, lede, two buttons, then a row of **stat counters** (Services 9 · Ports of call 41 · Vessels 25). | Asymmetric split on **light paper**, text and both actions left, a photograph of the airline's own ATR 72-600F right. No counters — the brief rules out status counters, and a number with no live source behind it is decoration. |
| **Palette** | Cool: deep navy `#10182e`, white page, **cyan** accent. | **The same family** — navy `#242e59`, cyan `#03b8d9`, paper `#f7f9fc` — because those are the SDG Airlines logo's own colours. See the note below. |
| **Typography** | **Inter Variable**, **Space Grotesk Variable**, **JetBrains Mono Variable** — three loaded families. | Platform stacks only, **no webfonts**: `system-ui` and `ui-monospace`. Deliberately avoids Inter and JetBrains Mono so the two sites do not read as one template. Also means zero font requests. |
| **Directory layout** | Card grids and mega-menu panels. | Wide indexed rows — code, name, meta, tail — built for comparing one station or service against another. Cards reserved for entry points. |
| **Dense data** | Not the organising idea. | The organising idea: a departure board with tabular numerals, monospace codes and a labelled horizontal scroll region. |
| **Photography** | Minimal — three images on the homepage, largely illustrative. | **The airline's own fleet and ground equipment.** A freighter in SDG livery in the hero, aircraft photography on every tail tile, and eight ground-handling photographs on the equipment page. Operational pages stay photograph-free. |
| **Shared** | Port Virtual Lab attribution, the simulation notice, "arrival charges" as a first-class destination. | Same — this is the family resemblance, and it is intentional. |

The one thing deliberately **not** differentiated is the simulation disclaimer and the PVL
attribution. Those should look like a family.

### The palette is no longer differentiated, and that was a deliberate trade

**This changed on 3 December 2026 and the brief's requirement is no longer fully met.** It is
recorded here rather than glossed over.

The original palette was warm — off-white paper, graphite, a burnt-orange signal — chosen
partly so the two Port Virtual Lab sites would not read as one template. The product owner then
supplied the SDG Airlines logo and asked for the brand colours to be used. Those colours,
sampled from the artwork, are **cyan `#03b8d9` and navy `#242e59`** — the same cool
navy-and-cyan family SDG Lines is built on.

So the brief's "recognisably independent palette" lost to brand fidelity, on the owner's
instruction. That is the right call — a simulated airline whose website ignores its own livery
is worse than one that resembles its sibling — but the consequence is real: **the two sites now
share a colour family.**

Independence now rests on everything else, and those differences are unchanged and substantial:

- **Light paper versus a dark hero band.** SDG Lines opens on a full-width dark navy field.
  This site is light throughout, with dark reserved for operational data.
- **A photograph of the actual aircraft** versus abstract illustration.
- **A flat five-item header** versus a seven-item mega-menu with description panels.
- **Directory rows and a departure board** versus card grids and stat counters.
- **Platform fonts** versus three loaded families.

If stronger separation is wanted later, the lever is the accent: the signal colour used for
links and the board could move off-cyan without touching the logo. That is a one-token change
in `tokens.css`.

---

## 3. Token structure

`src/styles/tokens.css` is the only file that defines a colour, a size or a duration.
`src/styles/base.css` declares the layer order once — `tokens, base, components, utilities` —
so nothing can win by accident.

- **Colour** records its **measured contrast ratio** in a comment. The tightest case in the
  palette is 12px text on the sunk surface in the footer, which is what set `--c-ink-faint`.
  An earlier value passed on paper and failed there; re-measure against the sunk surface when
  changing it.
- **Type** is fluid via `clamp()` across a 360 → 1280px viewport.
- **Space** is a 4px rhythm, fluid at the top three steps only.
- **Focus** is one ring, defined once, never removed. A dark surface swaps the ring colour,
  it does not drop it.
- **Dark mode** retargets the paper tokens to the board palette, so the departure board and the
  page speak one language instead of two.

### A layering trap worth knowing about

Utilities is the last layer, so `.muted { color: var(--c-ink-muted) }` beat every
`.board .muted` override and put light-surface grey on the dark board at 2.5:1. The fix was to
indirect through a variable the container can retarget:

```css
.muted { color: var(--muted-ink, var(--c-ink-muted)); }
.board { --muted-ink: var(--c-board-muted); }
```

Prefer that pattern over raising specificity.

---

## 4. Decisions worth recording

**No map library.** The network map is inline SVG generated at build time from the verified
coordinates. Nothing to load, nothing to fail, no third-party request, no layout shift — and
the same data is always present as a keyboard-accessible list, so the map is never the only
route to it.

**No webfonts.** Platform stacks render immediately, cost nothing, and separate this site from
SDG Lines.

**Dark surfaces mean "data".** The operations bar, the departure board and the map share one
surface. That consistency is what makes the shift legible rather than decorative.

**Rows over cards for directories.** Users compare stations and services. Cards force a
one-at-a-time reading; rows let the eye run down a column.

**No stat counters, no live status.** The brief rules them out, and the data has no live
source. Where a figure is unavailable the page says so rather than showing a zero.

**Derived values are labelled.** Departure and arrival times are computed from the published
rotation. The schedules page says so, in a notice, including what the source does *not* state —
which service a dual-assigned aircraft flies on which day of its cycle.
