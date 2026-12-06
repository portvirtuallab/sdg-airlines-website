/**
 * Build-output tests. Run against dist/ after `npm run build`.
 *
 * These exist because the failures they catch are invisible in development:
 * the dev server serves from the site root, so a link that forgets the base
 * path works locally and 404s on GitHub Pages.
 *
 *   npm run build && npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, "dist");

/**
 * Normalised base path: a leading slash, no trailing slash, or "" when the
 * site is served from the domain root.
 *
 * This has to tolerate every shape the deployment can hand it —
 * "/repo", "/repo/", "repo", "//repo//" and "" — because GitHub's
 * configure-pages derives base_path from a URL pathname and a trailing slash
 * is not guaranteed. A previous version stripped only ONE trailing slash, so
 * "/repo//" became "/repo/" and then every link check compared against
 * "/repo//". Astro normalised the same value and built a correct site, so the
 * build passed and the tests failed on output that was actually fine.
 */
const BASE = (() => {
  const raw = process.env.BASE_PATH ?? "/sdg-airlines-website/";
  const trimmed = raw.replace(/^\/+/, "").replace(/\/+$/, "");
  return trimmed ? `/${trimmed}` : "";
})();

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const allFiles = walk(DIST);
const htmlFiles = allFiles.filter((f) => f.endsWith(".html"));

test("the build produced pages", () => {
  // Printed on every run so a CI failure says which base path was in play.
  console.log(
    `base path: BASE_PATH=${JSON.stringify(process.env.BASE_PATH ?? "(unset)")} -> ${JSON.stringify(BASE || "(root)")}`
  );
  assert.ok(existsSync(DIST), "dist/ does not exist — run `npm run build` first");
  assert.ok(htmlFiles.length > 40, `expected more than 40 pages, got ${htmlFiles.length}`);
});

test("the base path is normalised whatever shape the deployment supplies", () => {
  // Guards the exact regression above: these must all reduce identically.
  const normalise = (raw) => {
    const trimmed = raw.replace(/^\/+/, "").replace(/\/+$/, "");
    return trimmed ? `/${trimmed}` : "";
  };
  for (const variant of ["/repo", "/repo/", "repo", "repo/", "//repo//"]) {
    assert.equal(normalise(variant), "/repo", `"${variant}" did not normalise`);
  }
  for (const rootish of ["", "/", "//"]) {
    assert.equal(normalise(rootish), "", `"${rootish}" should mean the domain root`);
  }
});

test("every legacy redirect points below the base path", () => {
  const redirects = htmlFiles.filter((f) =>
    readFileSync(f, "utf8").includes('http-equiv="refresh"')
  );
  assert.ok(redirects.length >= 25, `expected the legacy redirects, found ${redirects.length}`);

  for (const file of redirects) {
    const html = readFileSync(file, "utf8");
    const match = html.match(/content="0;url=([^"]+)"/);
    assert.ok(match, `no redirect target in ${relative(DIST, file)}`);
    const target = match[1];
    assert.ok(
      target.startsWith(`${BASE}/`),
      `${relative(DIST, file)} redirects to "${target}", which is outside the base path "${BASE}/" and will 404 on GitHub Pages`
    );
  }
});

test("no internal link drops the base path", () => {
  // Any absolute href that is not under the base path, not a known root-level
  // artefact, and not external, would break under a repository subpath.
  const offenders = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const m of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const url = m[1];
      if (url.startsWith(`${BASE}/`) || url === `${BASE}` || url === `${BASE}/`) continue;
      offenders.push(`${relative(DIST, file)} → ${url}`);
    }
  }
  assert.deepEqual(offenders, [], `links missing the base path:\n${offenders.join("\n")}`);
});

test("every internal link resolves to a built file", () => {
  const broken = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const m of html.matchAll(/href="([^"]+)"/g)) {
      let url = m[1];
      if (!url.startsWith(BASE + "/")) continue; // external or anchor
      url = url.split("#")[0].split("?")[0];
      if (!url) continue;
      const rel = url.slice(BASE.length + 1);
      const candidates = [
        join(DIST, rel),
        join(DIST, rel, "index.html"),
        join(DIST, rel.replace(/\/$/, "") + ".html"),
      ];
      if (!candidates.some((c) => existsSync(c))) {
        broken.push(`${relative(DIST, file)} → ${m[1]}`);
      }
    }
  }
  assert.deepEqual(broken, [], `broken internal links:\n${broken.join("\n")}`);
});

test("every page has one h1, a unique title and a unique description", () => {
  const titles = new Map();
  const descriptions = new Map();
  const problems = [];

  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    if (html.includes('http-equiv="refresh"')) continue; // redirect stubs
    const name = relative(DIST, file).split(sep).join("/");

    const h1s = [...html.matchAll(/<h1[\s>]/g)].length;
    if (h1s !== 1) problems.push(`${name}: ${h1s} h1 elements`);

    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
    if (!title) problems.push(`${name}: no title`);
    if (titles.has(title)) problems.push(`${name}: title duplicates ${titles.get(title)}`);
    titles.set(title, name);

    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    if (!desc) problems.push(`${name}: no meta description`);
    else if (descriptions.has(desc)) {
      problems.push(`${name}: description duplicates ${descriptions.get(desc)}`);
    }
    descriptions.set(desc, name);

    if (!html.includes('rel="canonical"')) problems.push(`${name}: no canonical link`);
    if (!html.includes('class="skip"')) problems.push(`${name}: no skip link`);
  }

  assert.deepEqual(problems, [], problems.join("\n"));
});

test("the decorative hero arc is not dragged back into the layout", () => {
  // Regression. `.hero--home > *` and `.hero__arc` have the SAME specificity,
  // so a later `.hero--home > * { position: relative }` quietly overrode the
  // arc's `position: absolute`. That dropped a 736px square into the flow and
  // pushed the entire hero — heading, buttons, photo — below the fold on wide
  // screens. It looked fine in a stale screenshot, which is why this is a
  // test and not a note.
  const css = allFiles
    .filter((f) => f.endsWith(".css"))
    .map((f) => readFileSync(f, "utf8"))
    .join("\n");

  assert.ok(css.length > 0, "no CSS was emitted");
  assert.ok(
    !/\.hero--home\s*>\s*\*/.test(css),
    "`.hero--home > *` matches the decorative arc too and overrides its positioning — scope it with :not(.hero__arc)"
  );
  assert.ok(
    /\.hero__arc\{[^}]*position:absolute/.test(css.replace(/\s+/g, "")) ||
      /\.hero__arc\s*\{[^}]*position:\s*absolute/.test(css),
    "the hero arc must stay absolutely positioned"
  );
});

test("the nav breakpoint is not hard-coded in the menu script", () => {
  // The CSS breakpoint and a matchMedia() copy of it drifted apart once
  // already: between the two values the menu closed itself while the toggle
  // was still the only way to open it. The script now asks the button
  // whether it is visible instead.
  const layouts = htmlFiles
    .filter((f) => !readFileSync(f, "utf8").includes('http-equiv="refresh"'))
    .map((f) => readFileSync(f, "utf8"));
  const offenders = layouts.filter((h) => /matchMedia\(\s*["']\(min-width/.test(h));
  assert.equal(
    offenders.length,
    0,
    "the menu script hard-codes a breakpoint; derive it from the toggle's visibility instead"
  );
});

test("a 404 page was emitted at the artifact root", () => {
  assert.ok(existsSync(join(DIST, "404.html")), "GitHub Pages serves /404.html — it is missing");
});

test("the search index was emitted and is valid JSON with station codes", () => {
  const file = join(DIST, "search-index.json");
  assert.ok(existsSync(file), "search-index.json missing");
  const data = JSON.parse(readFileSync(file, "utf8"));
  assert.ok(Array.isArray(data) && data.length > 80, `thin index: ${data.length} entries`);
  const bcn = data.find((e) => e.code === "BCN" && e.kind === "Station");
  assert.ok(bcn, "BCN is not in the search index");
  assert.ok(
    bcn.href.startsWith(`${BASE}/network/`),
    `search result href missing base path: ${bcn.href}`
  );
});

test("no credential-shaped field ever appears in a generated link", () => {
  // The site must never put a PIN, team name or email into a URL.
  const offenders = [];
  for (const file of htmlFiles) {
    const html = readFileSync(file, "utf8");
    for (const m of html.matchAll(/href="([^"]*[?&](?:pin|PIN|team|teamName|email)=[^"]*)"/g)) {
      offenders.push(`${relative(DIST, file)} → ${m[1]}`);
    }
  }
  assert.deepEqual(offenders, [], `credentials in URLs:\n${offenders.join("\n")}`);
});
