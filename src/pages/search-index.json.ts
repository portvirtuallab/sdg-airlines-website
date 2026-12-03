import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { AIRPORTS, SERVICES, LEGS, stationLabel } from "../lib/network";
import { href } from "../lib/site";
import { GLOSSARY } from "../data/glossary";

/**
 * The search index is generated from the same structured content the pages
 * render, so search results can never describe something a page does not show.
 * It is a static JSON file: no server, no API, nothing to keep running.
 */
export const GET: APIRoute = async () => {
  // Use the same helper the pages use. Building these by hand produced
  // "/repo//network/bcn/" when the base path carried a trailing slash: the
  // pages were fine and only the search index was malformed.
  const url = href;

  const entries: unknown[] = [];

  // Stations — an exact IATA code match must outrank everything else, so the
  // code is stored separately rather than only inside the text blob.
  for (const a of AIRPORTS) {
    entries.push({
      kind: "Station",
      code: a.code,
      title: `${a.city} ${a.code}`,
      subtitle: `${a.name} · ${a.country}`,
      href: url(`/network/${a.code.toLowerCase()}/`),
      terms: [a.code, a.icao ?? "", a.city, a.name, a.country].join(" ").toLowerCase(),
    });
  }

  for (const s of SERVICES) {
    entries.push({
      kind: "Service",
      code: s.hub,
      title: `${s.emblem} — ${s.service}`,
      subtitle: `Hub ${s.hub} · ${s.legCount ?? "?"} legs`,
      href: url(`/routes-schedules/${s.id}/`),
      terms: [s.service, s.emblem, s.hub, "service route schedule rotation"]
        .join(" ")
        .toLowerCase(),
    });
  }

  for (const l of LEGS) {
    const service = SERVICES.find((s) => s.service === l.service);
    entries.push({
      kind: "Flight",
      code: l.flightNumber,
      title: `${l.flightNumber} · ${l.origin} → ${l.destination}`,
      subtitle: `${stationLabel(l.origin)} to ${stationLabel(l.destination)} · ${l.service}`,
      href: url(`/routes-schedules/${service?.id ?? ""}/`),
      terms: [l.flightNumber, l.origin, l.destination, l.service, stationLabel(l.origin), stationLabel(l.destination)]
        .join(" ")
        .toLowerCase(),
    });
  }

  const collections = [
    { name: "cargoServices" as const, path: "/cargo-services", kind: "Cargo service" },
    { name: "resources" as const, path: "/resources", kind: "Resource" },
    { name: "about" as const, path: "/about", kind: "About" },
  ];
  for (const c of collections) {
    for (const e of await getCollection(c.name)) {
      entries.push({
        kind: c.kind,
        title: e.data.title,
        subtitle: e.data.description,
        href: url(`${c.path}/${e.id}/`),
        terms: `${e.data.title} ${e.data.description}`.toLowerCase(),
      });
    }
  }

  // Glossary terms are searchable individually and deep-link to their anchor,
  // so looking up "MAWB" lands on the definition rather than on a long page.
  for (const g of GLOSSARY) {
    entries.push({
      kind: "Term",
      code: g.short ? undefined : undefined,
      title: g.short ? `${g.term} (${g.short})` : g.term,
      subtitle: g.definition.slice(0, 140),
      href: url(`/resources/glossary/#${g.id}`),
      terms: `${g.term} ${g.short ?? ""} ${g.definition} ${g.category}`.toLowerCase(),
    });
  }

  const pages = [
    { title: "Routes & schedules", subtitle: "All services, legs and departures", href: url("/routes-schedules/") },
    { title: "Network", subtitle: "All stations", href: url("/network/") },
    { title: "Fleet", subtitle: "Aircraft and rotations", href: url("/fleet/") },
    { title: "Get a simulated quote", subtitle: "Rate quotation", href: url("/quote/") },
    { title: "Arrival charges", subtitle: "Destination station only", href: url("/arrival-charges/") },
    { title: "Get a Master AWB number", subtitle: "Exercise step", href: url("/master-awb/") },
  ];
  for (const p of pages) {
    entries.push({ kind: "Page", ...p, terms: `${p.title} ${p.subtitle}`.toLowerCase() });
  }

  return new Response(JSON.stringify(entries), {
    headers: { "Content-Type": "application/json" },
  });
};
