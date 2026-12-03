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
}

export interface FleetSpecSheet {
  model: string;
  source: string;
  specs: Spec[];
  uld?: string[];
}

const LEGACY_FLEET_PAGE =
  "https://sites.google.com/playpcs.com/sdg-airlines/networkfleet/our-fleet";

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
        note:
          "The source prints this same figure for every type, so it cannot be type-specific.",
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
        label: "Gross volume",
        value: "27 tonnes",
        note: "The source gives a weight where a volume belongs.",
      },
      { label: "Overall length", value: "44.17 m" },
      {
        label: "Wingspan",
        value: "122.08 m",
        note:
          "This cannot be metres — an A321 spans roughly 36 m. The source does not say what unit is meant.",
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
        note:
          "The source prints this same figure for every type, so it cannot be type-specific.",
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
