# PIN verification and quotation log

A **new, standalone** Apps Script web app. It leaves the existing Master AWB script and its
deployment completely alone — it only *reads* the team list.

| | |
|---|---|
| Script | [`pin-verify.gs`](pin-verify.gs) |
| Reads | the `base` tab of the teams sheet, read-only |
| Writes | a `quote_log` tab that it creates itself |
| Never touches | the `base` tab, the MAWB script, the MAWB deployment |

---

## What it answers

```
POST { "action": "verify", "team": "...", "pin": "..." }
  -> { "ok": true,  "team": "Team 4", "course": "YEP MED" }
  -> { "ok": false, "error": "invalid" }

POST { "action": "log", "team": "...", "pin": "...",
       "origin": "BCN", "destination": "JED",
       "chargeableWeight": 420, "cargoType": "GEN" }
  -> { "ok": true, "reference": "SDG-20261208-0007" }

GET  (no parameters)
  -> { "ok": true, "service": "sdg-pin-verify", "ready": true }
```

**No PIN is ever returned**, and the whole list never leaves the server. The browser sends one
PIN and gets back yes or no.

---

## Setup

1. **script.google.com → New project**, name it `SDG PIN verification`.
2. Paste `pin-verify.gs` over `Code.gs`.
3. **Project Settings → Script Properties → Add property**

   | Property | Value |
   |---|---|
   | `SHEET_ID` | the id from your sheet's URL, the part between `/d/` and `/edit` |

   It lives there rather than in the file because **this repository is public**. The id is not a
   password — a private sheet stays private without it — but there is no reason to publish a
   pointer at student records.

4. **Run `setup` once** from the editor. It asks for authorisation, then prints what it found:

   ```
   Tab:     base
   Headers: Team Name | PIN | Course | Active
   team   -> column 1
   pin    -> column 2
   ✓ 24 teams readable, 24 active.
   ✓ Ready to deploy. No PIN has been printed by this check.
   ```

   If a column is not found it says so, and you add the spelling to `CONFIG.COLUMNS`. Better to
   discover that here than in front of a class.

5. **Deploy → New deployment → Web app**

   | Setting | Value |
   |---|---|
   | Execute as | **Me** |
   | Who has access | **Anyone** |

   "Anyone" is what lets a student use it without a Google account. It does **not** give anyone
   access to the sheet — only to the two answers above.

6. Copy the `/exec` URL into the quoter's `config.quote.endpoint`.

### Changing the sheet later

Nothing in the script is tied to a particular layout. Column headers are matched
case-insensitively against several spellings, English and Spanish, so renaming `PIN` to `Código`
or reordering the columns does not break it. Add new spellings to `CONFIG.COLUMNS`.

The team list is cached for **two minutes**, so a trainer adding a team mid-class waits at most
that long.

---

## Why the PIN goes in a POST body

The existing MAWB generator takes it as a query parameter:

```
.../exec?pinCode=1234
```

A URL ends up in browser history, in Google's server logs, and in the `Referer` header of
anything the page links to next. A POST body is in none of those.

This script **refuses** a PIN sent as a parameter and says why, so a caller that gets it wrong is
found immediately rather than quietly leaking PINs for a term.

Calling it from a browser:

```js
const res = await fetch(ENDPOINT, {
  method: "POST",
  // text/plain avoids a CORS preflight, which Apps Script does not answer.
  headers: { "Content-Type": "text/plain;charset=utf-8" },
  body: JSON.stringify({ action: "verify", team, pin }),
  redirect: "follow", // Apps Script redirects /exec to googleusercontent.com
});
const { ok, team: name } = await res.json();
```

---

## What this is, and what it is not

**It is a classroom gate.** It stops a learner skipping the step, and it gives you a record of
who asked for what.

**It is not security.**

- The `/exec` URL is public, so anyone can send guesses at it. `CONFIG.RATE_LIMIT` caps failed
  attempts per team — 8 in 10 minutes by default — which turns a seconds-long brute force into a
  long one. A short PIN is still a short PIN.
- "No such team" and "wrong PIN" return the **same** error, so the endpoint cannot be used to
  discover which team names exist.
- Do not reuse these PINs for anything that matters outside the exercise.

## Data protection

Switching this on changes the answer to "what do you keep about students". Today the tools keep
nothing — see [`../../docs/DATA.md`](../../docs/DATA.md).

The log deliberately records **team, course, route, weight, cargo type and timestamp**, and
**not** the email address. Team is a pseudonym; an email address is not. If you later add email,
you are processing identifiable student data, and retention, access and — if any participants
are minors — parental consent all become live questions.

`docs/DATA.md` must be updated the day this goes live, because it currently states that nothing
is stored.
