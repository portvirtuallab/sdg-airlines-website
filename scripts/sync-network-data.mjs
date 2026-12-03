/**
 * Pulls the verified network snapshot from the SDG Airlines quoter.
 *
 * The quoter (portvirtuallab.github.io/sdg-airlines-quoter) owns rate
 * calculation, tariff tables and destination charges. This website owns
 * discovery and guidance only. We therefore vendor a READ-ONLY snapshot of
 * the descriptive data — stations, services, legs, rotations — and never
 * copy the rate, surcharge or arrival-charge tables.
 *
 * Usage: node scripts/sync-network-data.mjs
 */
import { writeFile } from "node:fs/promises";

const SOURCE = "https://portvirtuallab.github.io/sdg-airlines-quoter/data/tariffs.json";
const OUT = new URL("../src/data/network.json", import.meta.url);

const res = await fetch(SOURCE);
if (!res.ok) throw new Error(`Source returned ${res.status}`);
const raw = await res.json();

const num = (v) => (v === "" || v == null ? null : Number(v));

const snapshot = {
  $source: SOURCE,
  $sourceGeneratedAt: raw.generated_at,
  $retrievedAt: new Date().toISOString(),
  $note:
    "Read-only snapshot of descriptive network data. Rates, surcharges and arrival charges stay in the quoter and are never copied here.",
  brand: raw.config.brand,
  airports: raw.airports
    .filter((a) => a.code)
    .map((a) => ({
      code: a.code,
      icao: a.icao ?? null,
      name: a.name,
      city: a.city,
      country: a.country,
      lat: a.lat,
      lon: a.lon,
      utcOffset: a.utcOffset,
      schengen: !!a.schengen,
      authority: a.authority ?? null,
      active: a.active !== false,
    }))
    .sort((a, b) => a.code.localeCompare(b.code)),
  services: raw.network.services.map((s) => ({
    id: s.service.toLowerCase().replace(/\s+/g, "-"),
    service: s.service,
    emblem: s.emblem,
    hub: s.hub,
    legCount: num(s.legs),
  })),
  legs: raw.network.legs.map((l) => ({
    service: l.service,
    seq: num(l.seq),
    origin: l.origin,
    destination: l.destination,
    km: num(l.km),
    flightNumber: l.flight_number,
    bound: l.bound,
    flightSeconds: num(l.flight_seconds),
    groundSeconds: num(l.ground_seconds),
    departureOffsetSeconds: num(l.departure_offset_seconds),
    arrivalOffsetSeconds: num(l.arrival_offset_seconds),
  })),
  rotations: raw.network.rotations.map((r) => ({
    aircraft: r.aircraft,
    model: r.model,
    tail: r.tail,
    services: r.services.split("|"),
    cycleDays: num(r.cycle_days),
    seedUtc: r.seed_utc,
  })),
  /** Lane coverage only — which pairs are published, never the prices. */
  lanes: Object.entries(raw.routes).flatMap(([from, tos]) =>
    Object.keys(tos).map((to) => `${from}-${to}`)
  ),
};

await writeFile(OUT, JSON.stringify(snapshot, null, 2) + "\n");
console.log(
  `network.json written — ${snapshot.airports.length} stations, ${snapshot.services.length} services, ${snapshot.legs.length} legs, ${snapshot.rotations.length} rotations, ${snapshot.lanes.length} lanes (source generated ${snapshot.$sourceGeneratedAt})`
);
