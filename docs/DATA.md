# Where the data lives, and how to change it

Verified against the deployed quoter on 6 December 2026.

---

## 1. Does anything a learner types get saved?

**No. Nothing from the rating tools is sent or stored anywhere.**

Checked in the deployed code — `engine.js`, `quote.html`, `arrival.html`, `map.js`:

| | Result |
|---|---|
| `fetch()` calls | 0 |
| `XMLHttpRequest` | 0 |
| `<form action="...">` | none — there is no submitting form |
| `sendBeacon` | 0 |
| `localStorage` / `sessionStorage` / cookies | 0 |

The name, email address and PIN are used **only to print on the quotation**. They never leave
the browser. Close the tab and they are gone.

### There is a switch to change that, and it is off

`tariffs.json` → `config.quote`:

```json
{
  "reference_prefix": "SDG",
  "validity_days": 15,
  "endpoint": "",
  "endpoint_note": "Apps Script web app /exec URL. Leave blank to hide the send-by-email panel."
}
```

Put an Apps Script `/exec` URL in `endpoint` and a send-by-email panel appears. Leave it blank
and it stays hidden. **It is blank today.**

If it is ever filled in, note what changes: the PIN and email address would start leaving the
browser, and that becomes a data-protection question about minors and students, not just a
feature. The current state — nothing collected — is the safer default and is why this website
tells learners to enter their PIN only in the tool itself.

### What *does* collect data

| Thing | Where it goes |
|---|---|
| The legacy quotation Google Form | Its own Google Forms responses sheet, owned by the course owner |
| The Master AWB generator | The Port Virtual Lab workflow on Google Sites |

Neither is part of this repository, and neither is reachable from a form on this website — the
site links out to them.

---

## 2. Yes, there is a Google Sheet

`tariffs.json` → `config.data_source`:

```json
{
  "mode": "local",
  "sheet_id": "1gOVYF-CoBiaGt3JmyMOuczZq_H0CUIAXmNQJ5vD0QVc",
  "sheets": {
    "airports": "airports",
    "arrival_charges": "arrival_charges",
    "routes": "routes"
  }
}
```

Three tabs: **airports**, **routes**, **arrival_charges**. That sheet is where the operational
data is authored.

### But editing it does not change the live site

Two separate reasons, and both have to be dealt with:

**Reason 1 — the mode is `local`.** The deployed quoter reads the bundled
`docs/data/tariffs.json`, not the sheet. The sheet is the authoring source; `scripts/build.py`
turns it into that JSON.

**Reason 2 — the sheet is not publicly readable.** Fetching each tab's gviz CSV anonymously
returns **HTTP 401**. So even switching `mode` to `"sheet"` would not work for a student: the
loader catches the failure and falls back to the bundled copy —

```js
console.warn("Live sheet unavailable, falling back to the bundled copy:", err.message);
bundle.source = "local (sheet did not respond)";
```

That fallback is good engineering — the tool never breaks — but it fails **quietly**. A class
would see last month's tariffs with nothing on screen saying so. Do not switch to sheet mode
without fixing the sharing first.

---

## 3. Adding a new airport, today

Five steps across two repositories. There is no shortcut while `mode` is `local`.

### In the quoter

1. **Add the row to the `airports` tab**: `code`, `icao`, `name`, `city`, `country`, `lat`,
   `lon`, `utcOffset`, `schengen`, `authority`, `active`.
2. **Add its lanes to the `routes` tab.** A station with no routes is rateable from nowhere.
   Each lane needs `min`, `r0`, `r100`, `r300`, `r500`.
3. **Add its row to `arrival_charges`.** Without it the arrival charges tool has nothing to
   calculate at that station.
4. **Run the build and redeploy the quoter:**
   ```
   python scripts/build.py
   ```
   then commit the regenerated `docs/data/tariffs.json`.

### In this repository

5. **Re-sync and redeploy the website:**
   ```powershell
   node scripts/sync-network-data.mjs
   npm run build
   npm test
   ```
   Commit `src/data/network.json`. Pushing to `main` deploys.

The website's data tests will tell you if the new station is inconsistent — a leg referencing
an unknown station, a service whose declared leg count no longer matches, a lane pointing
nowhere.

> **A new station will not appear in any schedule** unless it is also added to the `legs` of a
> service. Stations, lanes and schedules are three different things: a station can be rateable
> without being flown to.

### Checking the sheet without deploying anything

The quoter accepts `?source=sheet` in the URL, which forces live-sheet mode for that one visit:

```
https://portvirtuallab.github.io/sdg-airlines-quoter/quote.html?source=sheet
```

Today that falls back to the bundle, because of the 401 above. Once the sheet is readable, this
is the way to check an edit before rebuilding.

---

## 4. If you want sheet edits to go live by themselves

Two things have to change, in this order:

1. **Share the sheet** so the gviz endpoint answers — "Anyone with the link can view". Worth
   thinking about first: it makes the tariff table publicly readable by anyone who has the
   sheet id, and that id is already visible in `tariffs.json`.
2. **Set `data_source.mode` to `"sheet"`** in the quoter's config.

Then the quoter picks up sheet edits on the next page load, with the bundled copy as a
fallback.

**This website would still need its re-sync**, because it vendors a snapshot deliberately — so
that a broken sheet edit cannot take the schedules page down mid-class. If you want that
automated too, the step is a scheduled GitHub Action here that runs
`scripts/sync-network-data.mjs` and opens a pull request when the data changed. That keeps a
human in the loop, which is the point.

---

## 5. Summary

| Question | Answer |
|---|---|
| Do quotation requests reach a sheet? | **No.** Nothing is sent or stored. The capability exists (`config.quote.endpoint`) and is switched off. |
| Is there a Google Sheet? | **Yes** — three tabs, id in `config.data_source.sheet_id`. |
| Can I add an airport from the sheet? | **Yes, that is where you author it** — but it needs a rebuild of the quoter and a re-sync here before anyone sees it. |
| Can I make it automatic? | Yes: share the sheet, set `mode: "sheet"`. The sheet currently returns 401 and would fall back silently. |
| What breaks if I only edit the sheet? | Nothing visibly — and that is the risk. The live site keeps showing the bundled data. |
