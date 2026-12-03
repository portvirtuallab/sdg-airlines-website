# Cutover and domain retirement

Companion to [AUDIT.md](AUDIT.md), which holds the full URL matrix. This document is the
running order.

---

## 1. What stays live, permanently

Two things on the legacy host are **not** being replaced, and must not be switched off:

| Keep live | Why |
|---|---|
| `sites.google.com/playpcs.com/sdg-airlines/quotations/master-awb-number-generator` | The authorised MAWB workflow. The new site links to it; it holds the credential flow. Only its owner can approve a replacement. |
| `docs.google.com/forms/d/e/1FAIpQLSe0l6…/viewform` | The legacy quotation form, until Q2 confirms no live case submits to it. |

Everything else on the legacy host is superseded by the new site.

---

## 2. Before the cutover

- [x] **Confirm the repository** — `portvirtuallab/sdg-airlines-website`, so the public URL is
      `https://portvirtuallab.github.io/sdg-airlines-website/` (AUDIT.md Q5, resolved 2026-12-03).
- [x] **Resolve the content questions that change what a page says** — AZAHAR is **SQUIRREL**
      (Q1), the fleet prefix is **`CA-`** (Q6), and the contact route is
      **coursemanager@playpcs.com** (Q3). All three applied 2026-12-03.
- [ ] **Enable Pages** — Settings → Pages → Build and deployment → Source → **GitHub Actions**.
- [ ] **Deploy** and let the workflow's live verification pass.
- [ ] **Walk the acceptance scenarios** on the deployed URL, not locally — see
      [ACCEPTANCE.md](ACCEPTANCE.md).
- [ ] **Check the downloads as a student would** (Q4). Five Google Drive files are linked. If
      any needs an access request, fix the sharing before the cutover, not after.
- [ ] **Decide on the legacy form** (Q2).

---

## 3. Links to update

Both legacy hosts serve the same Google Sites publication, so search for **both**:

- `sites.google.com/playpcs.com/sdg-airlines`
- `sdgairlines.playpcs.com`

Places to search:

| Where | Owner | Done |
|---|---|---|
| PVL.ONE | PVL | ☐ |
| Course and case materials (air export case in particular) | Course owners | ☐ |
| Google Classroom | Course owners | ☐ |
| The air export exercise at `portvirtuallab.github.io/operations/airfreight/` | PVL | ☐ |
| The quoter — its homepage links to the MAWB generator | PVL | ☐ |
| Escola Europea website and newsletters | Escola Europea | ☐ |
| Slide decks and handouts | Trainers | ☐ |

**The quoter's own link to the MAWB generator should stay pointing at Google Sites.** That
tool is not moving.

### The new site accepts the old paths

Every legacy path shape is reproduced on the new host as a redirect — `/product-offer/general-cargo/`,
`/networkfleet/locations/`, `/quotations/master-awb-number-generator/` and the rest, 27 in all.
So a link that is re-pointed at the new origin keeps working even if the path is left alone.
This is a safety net for links that are missed, not a reason to skip the sweep: the redirects
live on the **new** host and do nothing for a link still pointing at Google Sites.

---

## 4. Retiring `sdgairlines.playpcs.com`

This domain returns HTTP 200 from Google (`Server: ESF`). It is a **custom-domain mapping onto
the same Google Sites publication**, not a separate site. Retiring it is a DNS and Google Sites
change, not a content change.

Order of operations:

1. **Do not touch it until section 3 is complete.** Every unswept link that uses this host
   breaks the moment the mapping is removed.
2. Confirm with the course owners that no active cohort is mid-exercise.
3. **Preferred: repoint rather than remove.** If the domain can be pointed at the new site
   instead of being deleted, every old link keeps working, because the new host reproduces the
   legacy path shapes. This is the lowest-risk option by a wide margin.
4. If it must be removed: unmap it in Google Sites, and keep the Google Sites publication
   itself online — the MAWB generator lives there.
5. Re-check the MAWB generator and the legacy form immediately afterwards. They are on
   `sites.google.com`, so unmapping the custom domain should not affect them — confirm it did
   not.

> **Google Sites cannot serve HTTP redirects.** There is no way to make
> `sdgairlines.playpcs.com/product-offer` issue a 301 to the new site. The choice is repoint
> the whole domain, or accept that unswept links break. That is why section 3 comes first.

---

## 5. Rollback

The new site and the legacy site are independent, so rollback is cheap at every stage.

| If this fails | Roll back by |
|---|---|
| A bad deploy | Re-run the last good **Deploy to GitHub Pages** run (README, "Rolling back"). Takes about two minutes. |
| The new site is wrong in a way that blocks a class | Point course links back at the Google Sites publication. **Keep it online until a full cohort has completed an exercise on the new site.** |
| The domain retirement breaks links | Re-add the custom-domain mapping in Google Sites. |
| The MAWB generator stops working | Nothing in this migration touched it. Check Google Sites directly — it is an upstream issue. |

**Do not delete the Google Sites publication.** Beyond holding the MAWB generator, it is the
rollback target and the reference for anything this audit recorded as unverified.

---

## 6. After the cutover

- [ ] Watch for 404s on the new host for a cohort cycle; each one is a link that was missed.
- [ ] Record the real answers to the open questions in AUDIT.md and update the pages.
- [ ] Re-run `node scripts/sync-network-data.mjs` whenever the quoter's tariffs are regenerated,
      so the schedules and the rates agree. The current snapshot is dated **2026-11-19**.
- [ ] Revisit the brand assets (AUDIT.md Q7) — the site ships with a typographic lock-up and
      no photography until rights are confirmed.
