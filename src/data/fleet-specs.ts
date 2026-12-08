/**
 * Aircraft specifications, transcribed from the spec sheets published on the
 * legacy fleet page as images.
 *
 * They were images of tables: not selectable, not searchable, not readable by
 * a screen reader, and unusable on a phone. They are reproduced here as real
 * tables.
 *
 * Transcribing them exposed several defects in the source. Nothing has been
 * silently corrected — a corrected figure would be a figure this project
 * invented. Rows the source gets wrong are published with `note` set, and the
 * page shows the caveat next to the value. See docs/AUDIT.md, F17.
 */

export interface Spec {
  label: string;
  value: string | null;
  /** Shown beside the value when the source figure cannot be right. */
  note?: string;
  /**
   * Where the figure comes from.
   *   legacy       — the SDG Airlines sheet, reproduced as published
   *   manufacturer — the real aircraft, from ATR or Airbus
   *   simulation   — a parameter of the simulation, not a real spec
   */
  from?: "legacy" | "manufacturer" | "simulation";
}

export interface FleetSpecSheet {
  model: string;
  source: string;
  specs: Spec[];
  uld?: string[];
}

const LEGACY_FLEET_PAGE =
  "https://sites.google.com/playpcs.com/sdg-airlines/networkfleet/our-fleet";

/**
 * Manufacturer references, checked 8 December 2026.
 *
 * Most of what the SDG sheets publish is simply the real aircraft, and the
 * real aircraft is documented by the people who build it. Where a sheet and
 * the manufacturer disagree on a PHYSICAL figure, the manufacturer wins and
 * the discrepancy is stated beside the value — that is citing, not inventing.
 *
 * The ATR 72-600F sheet was checked line by line against ATR's own figures
 * and is correct throughout: 27.05 m span, 27.17 m length, 23,000 kg MTOW,
 * 22,350 kg MLW, 9.2 t payload, 75 m³ gross volume, 1,030 NM on maximum
 * volumetric payload. Nothing there needed changing.
 */
export const MANUFACTURER_SOURCES = [
  { label: "ATR 72-600F — ATR", url: "https://www.atr-aircraft.com/our-aircraft/atr-72-600f-freighter/" },
  { label: "A321P2F — Airbus", url: "https://aircraft.airbus.com/en/aircraft/freighters/a321p2f" },
];

export const FLEET_SPECS: FleetSpecSheet[] = [
  {
    model: "ATR 72-600F",
    source: LEGACY_FLEET_PAGE,
    specs: [
      { label: "Maximum take-off weight", value: "23,000 kg" },
      { label: "Maximum landing weight", value: "22,350 kg" },
      { label: "Maximum zero fuel weight", value: "21,000 kg" },
      { label: "Maximum structural payload", value: "9,200 kg" },
      { label: "Maximum fuel load", value: "5,000 kg" },
      { label: "Gross volume", value: "75 m³" },
      { label: "Overall length", value: "27.17 m" },
      { label: "Wingspan", value: "27.05 m" },
      { label: "Take-off distance (MTOW, ISA, SL)", value: "1,315 m" },
      { label: "Landing distance (MLW, SL)", value: "915 m" },
      {
        label: "Range (max volumetric payload)",
        value: "1,908 km · 1,030 NM · 1,185 mi",
      },
      {
        label: "Environmental performance",
        value: "CO₂/100 kg — 54 g 0.12",
        from: "simulation",
        note:
          "Printed identically for every type, so it is a simulation parameter rather than an aircraft specification. Needs the product owner — AUDIT.md Q8.",
      },
    ],
    uld: ['7 × LD-3', '5 × 88" × 108" pallets', '9 × 88" × 62" pallets'],
  },
  {
    model: "AIRBUS A321P2F",
    source: LEGACY_FLEET_PAGE,
    specs: [
      { label: "Maximum take-off weight", value: "95,700 kg" },
      { label: "Maximum landing weight", value: "77,800 kg" },
      { label: "Maximum zero fuel weight", value: "73,800 kg" },
      { label: "Maximum structural payload", value: "27,000 kg" },
      { label: "Maximum fuel load", value: "30,030 kg" },
      {
        label: "Containerised volume",
        value: "208 m³",
        from: "manufacturer",
        note:
          'Airbus figure. The SDG sheet printed "27 tonnes" here, which is the payload repeated into the volume row.',
      },
      { label: "Overall length", value: "44.17 m" },
      {
        label: "Wingspan",
        value: "35.80 m",
        from: "manufacturer",
        note:
          'Airbus publishes 117 ft 5 in. The SDG sheet printed "122.08 m", which is not possible for an A321.',
      },
      { label: "Take-off distance (MTOW, ISA, SL)", value: "2,100 m" },
      {
        label: "Landing distance (MLW, SL)",
        value: "3,806 ft",
        note:
          "The source also repeats the ATR's 915 m on a duplicate row for this aircraft.",
      },
      { label: "Range (max volumetric payload)", value: "3,800 km" },
      {
        label: "Environmental performance",
        value: "CO₂/100 kg — 54 g 0.12",
        from: "simulation",
        note:
          "Printed identically for every type, so it is a simulation parameter rather than an aircraft specification. Needs the product owner — AUDIT.md Q8.",
      },
    ],
  },
  {
    model: "AIRBUS A350F",
    source: LEGACY_FLEET_PAGE,
    specs: [
      { label: "Maximum fuel load", value: "156,000 L" },
      { label: "Gross volume", value: "440 m³" },
      { label: "Overall length", value: "70.8 m" },
      { label: "Wingspan", value: "64.8 m" },
      { label: "Take-off distance (MTOW, ISA, SL)", value: "2,600 m" },
      {
        label: "Landing distance (MLW, SL)",
        value: "2,000 m",
        note:
          'The source labels this row "Landing distance (MLW, SL) 915m" while giving 2,000 m — the 915 m is left over from the ATR sheet.',
      },
      { label: "Range", value: "9,260 km" },
    ],
  },
];

export function specSheet(model: string): FleetSpecSheet | undefined {
  return FLEET_SPECS.find((s) => s.model === model);
}
