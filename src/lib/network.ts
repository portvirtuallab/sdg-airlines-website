/**
 * Typed access to the verified network snapshot.
 *
 * Everything here is derived from `src/data/network.json`, which is pulled
 * from the deployed quoter by `scripts/sync-network-data.mjs`. Nothing in this
 * module invents a value: if the source has no figure for something, the
 * helper returns null and the page says so.
 */
import raw from "../data/network.json";

export interface Airport {
  code: string;
  icao: string | null;
  name: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  utcOffset: number;
  schengen: boolean;
  authority: string | null;
  active: boolean;
}

export interface Service {
  id: string;
  service: string;
  emblem: string;
  hub: string;
  legCount: number | null;
}

export interface Leg {
  service: string;
  seq: number | null;
  origin: string;
  destination: string;
  km: number | null;
  flightNumber: string;
  bound: string;
  flightSeconds: number | null;
  groundSeconds: number | null;
  departureOffsetSeconds: number | null;
  arrivalOffsetSeconds: number | null;
}

export interface Rotation {
  aircraft: string;
  model: string;
  tail: string;
  services: string[];
  cycleDays: number | null;
  seedUtc: string;
}

export const AIRPORTS = raw.airports as Airport[];
export const SERVICES = raw.services as Service[];
export const LEGS = raw.legs as Leg[];
export const ROTATIONS = raw.rotations as Rotation[];
export const LANES = raw.lanes as string[];

/** Provenance, surfaced on every page that shows this data. */
export const PROVENANCE = {
  source: raw.$source as string,
  generatedAt: raw.$sourceGeneratedAt as string,
  retrievedAt: raw.$retrievedAt as string,
};

const byCode = new Map(AIRPORTS.map((a) => [a.code, a]));

export function airport(code: string): Airport | undefined {
  return byCode.get(code.toUpperCase());
}

/** Station label for a code, falling back to the code when unknown. */
export function stationLabel(code: string): string {
  const a = airport(code);
  return a ? `${a.city} ${a.code}` : code;
}

export function serviceById(id: string): Service | undefined {
  return SERVICES.find((s) => s.id === id);
}

export function legsOf(serviceName: string): Leg[] {
  return LEGS.filter((l) => l.service === serviceName).sort(
    (a, b) => (a.seq ?? 0) - (b.seq ?? 0)
  );
}

export function rotationsOf(serviceName: string): Rotation[] {
  return ROTATIONS.filter((r) => r.services.includes(serviceName));
}

/** Services that call at a station, either as origin or destination. */
export function servicesAt(code: string): Service[] {
  const names = new Set(
    LEGS.filter((l) => l.origin === code || l.destination === code).map((l) => l.service)
  );
  return SERVICES.filter((s) => names.has(s.service));
}

export function legsAt(code: string): Leg[] {
  return LEGS.filter((l) => l.origin === code || l.destination === code);
}

/** How many published lanes start at this station. Coverage only, never a price. */
export function lanesFrom(code: string): number {
  const prefix = `${code}-`;
  return LANES.filter((l) => l.startsWith(prefix)).length;
}

export function isHub(code: string): boolean {
  return SERVICES.some((s) => s.hub === code);
}

/* ── Derived times ────────────────────────────────────────────────────
   A rotation publishes a seed instant and a cycle length; each leg
   publishes its offset from that seed. Departure and arrival therefore
   repeat at a fixed local time of day every `cycleDays`. We compute that
   time of day and label it as derived — we never present it as live
   status, and no figure here is guessed.

   Station UTC offsets in the source are whole hours and carry no daylight
   saving rule, so these are the scheduled times as the simulation models
   them. Pages state this.                                              */

/**
 * Render a UTC offset the way a timetable does: "UTC+1", "UTC+5:30", "UTC".
 * Not every station is on a whole hour — Mumbai is +5:30 — so this must never
 * be printed as a bare number.
 */
export function formatOffset(hours: number): string {
  if (hours === 0) return "UTC";
  const sign = hours > 0 ? "+" : "−";
  const abs = Math.abs(hours);
  const h = Math.floor(abs);
  const m = Math.round((abs - h) * 60);
  return m === 0 ? `UTC${sign}${h}` : `UTC${sign}${h}:${String(m).padStart(2, "0")}`;
}

/** Clock time of day at a station for an offset from a rotation's seed. */
export function localClock(
  seedUtc: string,
  offsetSeconds: number | null,
  stationCode: string
): string | null {
  if (offsetSeconds == null) return null;
  const station = airport(stationCode);
  if (!station) return null;
  const instantMs =
    Date.parse(seedUtc) + offsetSeconds * 1000 + station.utcOffset * 3600 * 1000;
  if (Number.isNaN(instantMs)) return null;
  const d = new Date(instantMs);
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mm = String(d.getUTCMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

/** Day index within the rotation cycle, 1-based — "day 2 of a 3-day cycle". */
export function cycleDay(offsetSeconds: number | null): number | null {
  if (offsetSeconds == null) return null;
  return Math.floor(offsetSeconds / 86400) + 1;
}

/** Block time as h:mm. Returns null when the source has no flight time. */
export function blockTime(seconds: number | null): string | null {
  if (seconds == null || seconds <= 0) return null;
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

/** Ground time between arrival and the next departure, as h:mm. */
export function groundTime(seconds: number | null): string | null {
  return blockTime(seconds);
}

/**
 * Frequency label for a service.
 *
 * Deliberately reports only what the source publishes — the rotation length
 * and how many aircraft are assigned. It does not divide one by the other to
 * claim an effective departure frequency: where an aircraft is assigned to two
 * services, the source does not say which service it flies on which day of the
 * cycle, so any such figure would be a guess.
 */
export function frequency(serviceName: string): string {
  const rots = rotationsOf(serviceName);
  if (rots.length === 0) return "Rotation unavailable";
  const cycles = [...new Set(rots.map((r) => r.cycleDays).filter((c): c is number => c != null))];
  const aircraft = rots.length === 1 ? "1 aircraft" : `${rots.length} aircraft`;
  if (cycles.length === 0) return `${aircraft} assigned`;
  const label =
    cycles.length === 1
      ? `${cycles[0]}-day rotation`
      : `${Math.min(...cycles)}–${Math.max(...cycles)}-day rotation`;
  return `${label} · ${aircraft}`;
}

/** One flat row per leg per rotation — the departure board's data. */
export interface BoardRow {
  service: Service;
  leg: Leg;
  rotation: Rotation;
  departure: string | null;
  arrival: string | null;
  day: number | null;
  block: string | null;
}

export function boardRows(filterService?: string): BoardRow[] {
  const rows: BoardRow[] = [];
  for (const service of SERVICES) {
    if (filterService && service.service !== filterService) continue;
    for (const rotation of rotationsOf(service.service)) {
      for (const leg of legsOf(service.service)) {
        rows.push({
          service,
          leg,
          rotation,
          departure: localClock(rotation.seedUtc, leg.departureOffsetSeconds, leg.origin),
          arrival: localClock(rotation.seedUtc, leg.arrivalOffsetSeconds, leg.destination),
          day: cycleDay(leg.departureOffsetSeconds),
          block: blockTime(leg.flightSeconds),
        });
      }
    }
  }
  return rows.sort(
    (a, b) =>
      a.service.service.localeCompare(b.service.service) ||
      a.rotation.aircraft.localeCompare(b.rotation.aircraft) ||
      (a.leg.seq ?? 0) - (b.leg.seq ?? 0)
  );
}

/** Aircraft types in the simulated fleet, grouped from the rotations. */
export function fleetTypes(): { model: string; tails: Rotation[] }[] {
  const map = new Map<string, Rotation[]>();
  for (const r of ROTATIONS) {
    const list = map.get(r.model) ?? [];
    list.push(r);
    map.set(r.model, list);
  }
  return [...map.entries()]
    .map(([model, tails]) => ({ model, tails: tails.sort((a, b) => a.aircraft.localeCompare(b.aircraft)) }))
    .sort((a, b) => a.model.localeCompare(b.model));
}

/* ── Search index ─────────────────────────────────────────────────────
   Built from the same structured content the pages render, so search can
   never drift from what a page shows.                                  */
export interface SearchEntry {
  kind: "station" | "service" | "resource" | "page";
  code?: string;
  title: string;
  subtitle: string;
  href: string;
  terms: string;
}

export function stationEntries(hrefFn: (p: string) => string): SearchEntry[] {
  return AIRPORTS.map((a) => ({
    kind: "station" as const,
    code: a.code,
    title: `${a.city} ${a.code}`,
    subtitle: `${a.name} · ${a.country}`,
    href: hrefFn(`/network/${a.code.toLowerCase()}/`),
    terms: [a.code, a.icao ?? "", a.city, a.name, a.country].join(" ").toLowerCase(),
  }));
}

export function serviceEntries(hrefFn: (p: string) => string): SearchEntry[] {
  return SERVICES.map((s) => ({
    kind: "service" as const,
    title: `${s.emblem} · ${s.service}`,
    subtitle: `Hub ${s.hub} · ${s.legCount ?? "?"} legs`,
    href: hrefFn(`/routes-schedules/${s.id}/`),
    terms: [s.service, s.emblem, s.hub, "service", "route", "schedule"].join(" ").toLowerCase(),
  }));
}
