/**
 * SDG AIRLINES — PIN verification and quotation log
 * ================================================================
 * A NEW, standalone Apps Script web app. It does not touch, modify or
 * redeploy the existing Master AWB script: it only READS the team list.
 *
 * What it does
 *   POST {action:"verify", team, pin}  -> { ok, team }        (no PIN echoed)
 *   POST {action:"log", team, ...}     -> { ok, reference }   (writes a row)
 *   GET  (no parameters)               -> { ok, service, ready }  health check
 *
 * What it deliberately does NOT do
 *   - It never returns the PIN list, or any PIN, to the browser.
 *   - It never writes to the `base` tab. Read-only on your data.
 *   - It never accepts a PIN in the query string. See "Why POST" below.
 *
 * ────────────────────────────────────────────────────────────────
 * SETUP (about five minutes)
 *
 * 1. script.google.com -> New project. Name it "SDG PIN verification".
 * 2. Paste this file over Code.gs.
 * 3. Project Settings -> Script Properties -> Add:
 *
 *        SHEET_ID = <the id from your sheet's URL>
 *
 *    The id is kept here, not in this file, because this repository is
 *    public. The id is not a password — a private sheet stays private —
 *    but there is no reason to publish a pointer to student records.
 *
 * 4. Run `setup` once from the editor. It authorises the script and
 *    prints what it found: the tab, the columns, how many teams. If a
 *    column is missing it tells you which, instead of failing later in
 *    front of a class.
 * 5. Deploy -> New deployment -> Web app
 *        Execute as:      Me
 *        Who has access:  Anyone
 *    "Anyone" is what lets a student use it without a Google account.
 *    It does NOT give anyone access to the sheet — only to the two
 *    answers above.
 * 6. Copy the /exec URL into the quoter's config.quote.endpoint.
 *
 * ────────────────────────────────────────────────────────────────
 * WHY POST, NOT ?pinCode=
 *
 * The existing MAWB generator passes the PIN in the query string. A URL
 * is written to browser history, to Google's server logs, and to the
 * Referer header of anything the page links to afterwards. A POST body
 * is in none of those. This script refuses a PIN sent as a parameter.
 *
 * ────────────────────────────────────────────────────────────────
 * WHAT THIS IS AND IS NOT
 *
 * It is a classroom gate: it stops a learner skipping the step and
 * keeps a record of who asked for what.
 *
 * It is not security. The /exec URL is public, so anyone can send
 * guesses at it. RATE_LIMIT below caps attempts per team per window,
 * which turns a seconds-long brute force into a long one, but a short
 * PIN is still a short PIN. Do not use these PINs for anything that
 * matters outside the exercise.
 */

/* ═══════════════════════════ CONFIG ═══════════════════════════ */

var CONFIG = {
  /** Tab holding the team list. Read-only. */
  TEAMS_TAB: 'base',

  /**
   * Column headers, matched case-insensitively against row 1.
   * Give several spellings — the first one found wins — so this keeps
   * working if the sheet is in Spanish, or gets tidied up later.
   */
  COLUMNS: {
    team:   ['team name', 'team', 'equipo', 'nombre equipo', 'grupo'],
    pin:    ['pin', 'pin code', 'pvl pin', 'codigo', 'código', 'clave'],
    active: ['active', 'activo', 'enabled', 'status', 'estado'],
    course: ['course', 'curso', 'cohort', 'cohorte', 'class', 'clase']
  },

  /** Tab this script creates for the quotation log. Never `base`. */
  LOG_TAB: 'quote_log',

  /** Failed attempts allowed per team before a cool-off. */
  RATE_LIMIT: { attempts: 8, windowMinutes: 10 },

  /** Reference prefix for logged quotations. */
  REFERENCE_PREFIX: 'SDG'
};

/* ═══════════════════════════ ENTRY POINTS ═══════════════════════ */

function doGet(e) {
  // A PIN must never arrive in a URL. If one does, refuse it AND say so,
  // so a misconfigured caller is found immediately rather than silently
  // leaking PINs into logs for a term.
  var params = (e && e.parameters) || {};
  if (params.pin || params.pinCode || params.PIN) {
    return json({
      ok: false,
      error: 'pin_in_url',
      message: 'Send the PIN in a POST body, never in the URL.'
    });
  }
  return json({ ok: true, service: 'sdg-pin-verify', ready: isReady() });
}

function doPost(e) {
  try {
    var body = parseBody(e);
    switch (String(body.action || 'verify').toLowerCase()) {
      case 'verify': return json(verify(body));
      case 'log':    return json(logQuotation(body));
      default:       return json({ ok: false, error: 'unknown_action' });
    }
  } catch (err) {
    // Never let an internal message reach the browser: it can describe
    // the sheet's shape. Log the detail, return something generic.
    console.error(err && err.stack ? err.stack : err);
    return json({ ok: false, error: 'server_error' });
  }
}

/* ═══════════════════════════ VERIFY ════════════════════════════ */

function verify(body) {
  var team = normalise(body.team);
  var pin = String(body.pin == null ? '' : body.pin).trim();

  if (!team || !pin) return { ok: false, error: 'missing_fields' };

  if (isRateLimited(team)) {
    return { ok: false, error: 'rate_limited',
             message: 'Too many attempts. Wait a few minutes and try again.' };
  }

  var record = findTeam(team);

  // Same answer for "no such team" and "wrong PIN". Distinguishing them
  // tells an attacker which team names are real.
  if (!record || !equalsConstantTime(record.pin, pin)) {
    countFailure(team);
    return { ok: false, error: 'invalid' };
  }

  if (record.active === false) {
    return { ok: false, error: 'inactive',
             message: 'This team is not active. Ask your trainer.' };
  }

  clearFailures(team);
  // Only the display name and course go back. Never the PIN.
  return { ok: true, team: record.team, course: record.course || null };
}

/* ═══════════════════════════ LOG ═══════════════════════════════ */

function logQuotation(body) {
  var team = normalise(body.team);
  var pin = String(body.pin == null ? '' : body.pin).trim();

  // Logging re-checks the PIN. Otherwise anyone could write rows.
  var record = findTeam(team);
  if (!record || !equalsConstantTime(record.pin, pin)) {
    return { ok: false, error: 'invalid' };
  }

  var sheet = logSheet();
  var reference = CONFIG.REFERENCE_PREFIX + '-' +
    Utilities.formatDate(new Date(), 'UTC', 'yyyyMMdd') + '-' +
    String(sheet.getLastRow()).padStart(4, '0');

  sheet.appendRow([
    new Date(),
    record.team,
    record.course || '',
    String(body.origin || '').toUpperCase().slice(0, 3),
    String(body.destination || '').toUpperCase().slice(0, 3),
    Number(body.chargeableWeight) || '',
    String(body.cargoType || '').slice(0, 8),
    reference
  ]);

  return { ok: true, reference: reference };
}

/* ═══════════════════════════ SHEET ACCESS ══════════════════════ */

function sheetId() {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('SHEET_ID script property is not set.');
  return id;
}

function book() {
  return SpreadsheetApp.openById(sheetId());
}

/** Reads the team list and caches it briefly. Read-only. */
function teams() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('teams');
  if (hit) return JSON.parse(hit);

  var tab = book().getSheetByName(CONFIG.TEAMS_TAB);
  if (!tab) throw new Error('Tab "' + CONFIG.TEAMS_TAB + '" not found.');

  var values = tab.getDataRange().getValues();
  if (values.length < 2) return [];

  var idx = columnIndexes(values[0]);
  if (idx.team < 0 || idx.pin < 0) {
    throw new Error('Could not find a team column and a PIN column in row 1.');
  }

  var list = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var name = normalise(row[idx.team]);
    if (!name) continue;
    list.push({
      team: String(row[idx.team]).trim(),
      key: name,
      pin: String(row[idx.pin] == null ? '' : row[idx.pin]).trim(),
      course: idx.course >= 0 ? String(row[idx.course] || '').trim() : '',
      active: idx.active >= 0 ? truthy(row[idx.active]) : true
    });
  }

  // Short cache: a trainer adding a team mid-class should not wait long.
  cache.put('teams', JSON.stringify(list), 120);
  return list;
}

function findTeam(key) {
  var all = teams();
  for (var i = 0; i < all.length; i++) if (all[i].key === key) return all[i];
  return null;
}

function columnIndexes(header) {
  var lower = header.map(function (h) { return String(h || '').trim().toLowerCase(); });
  var out = {};
  Object.keys(CONFIG.COLUMNS).forEach(function (field) {
    out[field] = -1;
    CONFIG.COLUMNS[field].some(function (candidate) {
      var at = lower.indexOf(candidate);
      if (at !== -1) { out[field] = at; return true; }
      return false;
    });
  });
  return out;
}

/** The log tab is created on first use, so `base` is never altered. */
function logSheet() {
  var wb = book();
  var tab = wb.getSheetByName(CONFIG.LOG_TAB);
  if (!tab) {
    tab = wb.insertSheet(CONFIG.LOG_TAB);
    tab.appendRow([
      'Timestamp (UTC)', 'Team', 'Course', 'Origin', 'Destination',
      'Chargeable weight (kg)', 'Cargo type', 'Reference'
    ]);
    tab.setFrozenRows(1);
  }
  return tab;
}

/* ═══════════════════════════ RATE LIMIT ════════════════════════ */

function failureKey(team) { return 'fail:' + team; }

function isRateLimited(team) {
  var n = Number(CacheService.getScriptCache().get(failureKey(team)) || 0);
  return n >= CONFIG.RATE_LIMIT.attempts;
}

function countFailure(team) {
  var cache = CacheService.getScriptCache();
  var key = failureKey(team);
  var n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), CONFIG.RATE_LIMIT.windowMinutes * 60);
}

function clearFailures(team) {
  CacheService.getScriptCache().remove(failureKey(team));
}

/* ═══════════════════════════ HELPERS ═══════════════════════════ */

function parseBody(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); }
    catch (err) { /* fall through to form-encoded */ }
  }
  return (e && e.parameter) || {};
}

function normalise(v) {
  return String(v == null ? '' : v).trim().toLowerCase().replace(/\s+/g, ' ');
}

function truthy(v) {
  var s = String(v == null ? '' : v).trim().toLowerCase();
  return !(s === 'no' || s === 'false' || s === '0' || s === 'inactive' ||
           s === 'inactivo' || s === 'baja');
}

/** Length-independent comparison, so timing does not leak the PIN. */
function equalsConstantTime(a, b) {
  a = String(a || ''); b = String(b || '');
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function isReady() {
  try { return teams().length > 0; } catch (err) { return false; }
}

/* ═══════════════════════════ SETUP CHECK ═══════════════════════ */

/**
 * Run this once from the editor after setting SHEET_ID.
 * It authorises the script and reports what it can see, so a missing
 * column is found now and not in front of a class.
 */
function setup() {
  var tab = book().getSheetByName(CONFIG.TEAMS_TAB);
  if (!tab) {
    Logger.log('✗ Tab "%s" not found. Tabs here: %s', CONFIG.TEAMS_TAB,
      book().getSheets().map(function (s) { return s.getName(); }).join(', '));
    return;
  }

  var header = tab.getDataRange().getValues()[0] || [];
  var idx = columnIndexes(header);

  Logger.log('Tab:     %s', CONFIG.TEAMS_TAB);
  Logger.log('Headers: %s', header.join(' | '));
  Logger.log('team   -> column %s', idx.team < 0 ? 'NOT FOUND' : (idx.team + 1));
  Logger.log('pin    -> column %s', idx.pin < 0 ? 'NOT FOUND' : (idx.pin + 1));
  Logger.log('active -> column %s', idx.active < 0 ? 'not present (all active)' : (idx.active + 1));
  Logger.log('course -> column %s', idx.course < 0 ? 'not present' : (idx.course + 1));

  if (idx.team < 0 || idx.pin < 0) {
    Logger.log('✗ Add the missing spelling to CONFIG.COLUMNS and run setup again.');
    return;
  }

  var list = teams();
  Logger.log('✓ %s teams readable, %s active.', list.length,
    list.filter(function (t) { return t.active; }).length);
  Logger.log('✓ Ready to deploy. No PIN has been printed by this check.');
}
