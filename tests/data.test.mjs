/**
 * Integrity of the vendored network snapshot.
 *
 * The snapshot is pulled from the quoter, so these tests are what tells a
 * maintainer that an upstream change has broken an assumption the pages make,
 * rather than finding out from a blank column on a schedule.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const data = JSON.parse(
  readFileSync(fileURLToPath(new URL("../src/data/network.json", import.meta.url)), "utf8")
);

const codes = new Set(data.airports.map((a) => a.code));

test("the snapshot records where it came from and when", () => {
  assert.match(data.$source, /^https:\/\/portvirtuallab\.github\.io\//);
  assert.match(data.$sourceGeneratedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.match(data.$retrievedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test("rates and charges were not copied into this repository", () => {
  // The quoter owns pricing. Check the structure, not the prose: the $note
  // field legitimately mentions these words while promising they are absent.
  const topLevel = Object.keys(data);
  for (const forbidden of ["arrival_charges", "surcharges", "routes", "customs", "distances"]) {
    assert.ok(
      !topLevel.includes(forbidden),
      `top-level key "${forbidden}" found — pricing data must stay in the quoter`
    );
  }
  // Lane coverage is a list of "FROM-TO" strings, never objects with rates.
  for (const lane of data.lanes) {
    assert.equal(typeof lane, "string", "lane coverage must carry no rate objects");
    assert.match(lane, /^[A-Z]{3}-[A-Z]{3}$/, `lane "${lane}" is not a bare station pair`);
  }
});

test("every station has the fields the pages render", () => {
  assert.ok(data.airports.length >= 26, `only ${data.airports.length} stations`);
  for (const a of data.airports) {
    assert.match(a.code, /^[A-Z]{3}$/, `bad IATA code: ${a.code}`);
    assert.ok(a.name && a.city && a.country, `incomplete station ${a.code}`);
    assert.ok(Number.isFinite(a.lat) && Math.abs(a.lat) <= 90, `bad latitude for ${a.code}`);
    assert.ok(Number.isFinite(a.lon) && Math.abs(a.lon) <= 180, `bad longitude for ${a.code}`);
    // Offsets are not all whole hours — Mumbai is +5:30 — but they must be
    // finite and plausible, because they are used to derive local times.
    assert.ok(
      Number.isFinite(a.utcOffset) && a.utcOffset >= -12 && a.utcOffset <= 14,
      `bad UTC offset for ${a.code}: ${a.utcOffset}`
    );
  }
});

test("station codes are unique", () => {
  assert.equal(codes.size, data.airports.length, "duplicate IATA codes in the snapshot");
});

test("every leg references known stations and carries a flight number", () => {
  assert.ok(data.legs.length >= 40, `only ${data.legs.length} legs`);
  for (const l of data.legs) {
    assert.ok(codes.has(l.origin), `leg origin ${l.origin} is not a known station`);
    assert.ok(codes.has(l.destination), `leg destination ${l.destination} is not a known station`);
    assert.notEqual(l.origin, l.destination, `leg from ${l.origin} to itself`);
    assert.match(l.flightNumber, /^[A-Z0-9]{2,8}$/, `bad flight number: ${l.flightNumber}`);
    assert.ok(l.arrivalOffsetSeconds > l.departureOffsetSeconds, `${l.flightNumber} arrives before it departs`);
  }
});

test("every service has a hub that is a real station, and legs that exist", () => {
  for (const s of data.services) {
    assert.ok(codes.has(s.hub), `service ${s.service} has unknown hub ${s.hub}`);
    const legs = data.legs.filter((l) => l.service === s.service);
    assert.equal(
      legs.length,
      s.legCount,
      `service ${s.service} declares ${s.legCount} legs but ${legs.length} are published`
    );
  }
});

test("every service is flown by at least one rotation", () => {
  for (const s of data.services) {
    const rots = data.rotations.filter((r) => r.services.includes(s.service));
    assert.ok(rots.length > 0, `service ${s.service} has no aircraft assigned`);
  }
});

test("every rotation references services that exist", () => {
  const names = new Set(data.services.map((s) => s.service));
  for (const r of data.rotations) {
    for (const s of r.services) {
      assert.ok(names.has(s), `rotation ${r.aircraft} references unknown service ${s}`);
    }
    assert.ok(r.cycleDays > 0, `rotation ${r.aircraft} has no cycle length`);
    assert.ok(!Number.isNaN(Date.parse(r.seedUtc)), `rotation ${r.aircraft} has an unparseable seed`);
  }
});

test("every leg sequence starts at 1 and has no gaps", () => {
  for (const s of data.services) {
    const seqs = data.legs
      .filter((l) => l.service === s.service)
      .map((l) => l.seq)
      .sort((a, b) => a - b);
    assert.deepEqual(
      seqs,
      seqs.map((_, i) => i + 1),
      `service ${s.service} has a broken leg sequence: ${seqs.join(",")}`
    );
  }
});

test("lane coverage references known stations on both sides", () => {
  assert.ok(data.lanes.length > 600, `only ${data.lanes.length} lanes`);
  for (const lane of data.lanes) {
    const [from, to] = lane.split("-");
    assert.ok(codes.has(from) && codes.has(to), `lane ${lane} references an unknown station`);
  }
});
