/**
 * Air cargo glossary.
 *
 * Scope: the terms THIS website puts on screen — schedules, documents,
 * equipment, cargo handling and the charge lines on an invoice.
 *
 * Pricing and rating terms — chargeable weight, rate band, weight break, rate
 * class, Incoterms — are NOT repeated here. They belong to the cargo rating
 * desk, which maintains its own glossary alongside the tool that uses them.
 * Duplicating them would guarantee the two drift apart. Each entry that
 * touches rating links there instead.
 *
 * Every entry carries a source. Where the source is a standard the learner
 * can go and read, it is named; where a figure is specific to this
 * simulation, it says so. Nothing here is asserted without one.
 */

export type GlossarySource =
  | { kind: "standard"; label: string; url: string }
  | { kind: "simulation"; label: string }
  | { kind: "tool"; label: string; url: string };

export interface GlossaryEntry {
  /** Stable anchor id. */
  id: string;
  term: string;
  /** Abbreviation or expansion shown beside the term. */
  short?: string;
  category: Category;
  definition: string;
  /** Why it matters when working a case. */
  inPractice?: string;
  source: GlossarySource;
  /** Base-relative path on this site where the term is used. */
  seeAlso?: { label: string; href: string }[];
}

export type Category =
  | "Schedules and operations"
  | "Documents"
  | "Cargo types"
  | "Unit load devices"
  | "Ground handling"
  | "Charges on an invoice"
  | "Codes and identifiers"
  | "Bodies and frameworks";

export const CATEGORIES: Category[] = [
  "Schedules and operations",
  "Documents",
  "Cargo types",
  "Unit load devices",
  "Ground handling",
  "Charges on an invoice",
  "Codes and identifiers",
  "Bodies and frameworks",
];

const IATA_DGR = {
  kind: "standard" as const,
  label: "IATA Dangerous Goods Regulations",
  url: "https://www.iata.org/en/publications/dgr/",
};
const IATA_PCR = {
  kind: "standard" as const,
  label: "IATA Perishable Cargo Regulations",
  url: "https://www.iata.org/en/publications/store/perishable-cargo-regulations/",
};
const IATA_TCR = {
  kind: "standard" as const,
  label: "IATA Temperature Control Regulations",
  url: "https://www.iata.org/en/publications/store/temperature-control-regulations/",
};
const SIM_SCHEDULE = {
  kind: "simulation" as const,
  label: "SDG Airlines network data, generated 2026-11-19",
};
const SIM_LEGACY_FLEET = {
  kind: "simulation" as const,
  label: "SDG Airlines fleet and equipment pages",
};
const SIM_INVOICE = {
  kind: "simulation" as const,
  label: "SDG Airlines air cargo invoice breakdown",
};
const DESK_GLOSSARY = {
  kind: "tool" as const,
  label: "Cargo rating desk glossary",
  url: "https://portvirtuallab.github.io/sdg-airlines-quoter/glossary.html",
};

export const GLOSSARY: GlossaryEntry[] = [
  // ── Schedules and operations ─────────────────────────────────────────
  {
    id: "std",
    term: "STD",
    short: "Scheduled Time of Departure",
    category: "Schedules and operations",
    definition:
      "The time a flight is planned to leave the origin station, as published in the schedule.",
    inPractice:
      "Cut-offs are expressed as hours before STD, so STD is what you count backwards from when deciding whether a consignment can make a flight.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Routes & schedules", href: "/routes-schedules/" }],
  },
  {
    id: "atd",
    term: "ATD",
    short: "Actual Time of Departure",
    category: "Schedules and operations",
    definition: "The time the flight actually left, which may differ from STD.",
    inPractice:
      "The general cargo recovery promise is measured from ATD, not STD — notification within 4 hours of ATD if the cargo did not fly as booked.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "General cargo", href: "/cargo-services/general-cargo/" }],
  },
  {
    id: "sta",
    term: "STA",
    short: "Scheduled Time of Arrival",
    category: "Schedules and operations",
    definition: "The time a flight is planned to reach the destination station.",
    source: SIM_SCHEDULE,
  },
  {
    id: "ata",
    term: "ATA",
    short: "Actual Time of Arrival",
    category: "Schedules and operations",
    definition: "The time the flight actually arrived.",
    inPractice:
      "Freight and document availability are quoted as hours after ATA — 2 to 4 hours for unitised freight, 1 to 2 for loose.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "General cargo", href: "/cargo-services/general-cargo/" }],
  },
  {
    id: "leg",
    term: "Leg",
    category: "Schedules and operations",
    definition: "One flight between two stations, with its own flight number.",
    inPractice:
      "A consignment may travel several legs. Each has its own block time, and the connection between them has a minimum.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Routes & schedules", href: "/routes-schedules/" }],
  },
  {
    id: "rotation",
    term: "Rotation",
    category: "Schedules and operations",
    definition:
      "The closed loop of legs an aircraft flies before starting the sequence again. SDG Airlines publishes a fixed rotation per aircraft, which is what makes the schedule repeat.",
    inPractice:
      "Because the rotation repeats on a cycle, a departure happens at the same local clock time every cycle rather than at an arbitrary time.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Fleet", href: "/fleet/" }],
  },
  {
    id: "cycle-day",
    term: "Cycle day",
    category: "Schedules and operations",
    definition:
      "Which day of a rotation a leg falls on. A three-day rotation has legs on cycle days 1, 2 and 3.",
    inPractice:
      "It counts within one service's own sequence. Where an aircraft is assigned to two services, the source does not state which service it flies on which day.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Routes & schedules", href: "/routes-schedules/" }],
  },
  {
    id: "block-time",
    term: "Block time",
    category: "Schedules and operations",
    definition:
      "The time from leaving the stand at the origin to arriving at the stand at the destination — the flight time as the schedule counts it.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Routes & schedules", href: "/routes-schedules/" }],
  },
  {
    id: "ground-time",
    term: "Ground time",
    short: "turnaround",
    category: "Schedules and operations",
    definition:
      "The interval between an aircraft arriving at a station and departing again on the next leg.",
    inPractice:
      "Ground time is where unloading, loading and documentation all have to fit. A short turnaround is what makes a cut-off tight.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Routes & schedules", href: "/routes-schedules/" }],
  },
  {
    id: "hub",
    term: "Hub",
    category: "Schedules and operations",
    definition:
      "The station a service is built around, where its rotation begins and ends. Each SDG Airlines service has one.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Network", href: "/network/" }],
  },
  {
    id: "cut-off",
    term: "Cut-off",
    short: "freight and document",
    category: "Schedules and operations",
    definition:
      "The latest moment a consignment, or its documentation, can be accepted for a given flight. Quoted as hours before STD.",
    inPractice:
      "Unitised and loose cargo have different cut-offs — 1 to 2 hours against 3 to 6 — because loose cargo has to be built up onto a device before it can be loaded.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "General cargo", href: "/cargo-services/general-cargo/" }],
  },
  {
    id: "connection-time",
    term: "Minimum connection time",
    category: "Schedules and operations",
    definition:
      "The least time that must be allowed between an arriving and a departing flight for cargo to transfer between them.",
    inPractice:
      "One hour for unitised, two for loose. Plan a routing with less and the consignment misses the onward leg.",
    source: SIM_LEGACY_FLEET,
  },
  {
    id: "unitised-loose",
    term: "Unitised and loose",
    category: "Schedules and operations",
    definition:
      "Unitised cargo travels in or on a unit load device. Loose cargo — also called bulk — is loaded piece by piece.",
    inPractice:
      "The choice drives cut-off, availability after arrival, connection time and the truck-loading charge at the destination.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "ULD specifications", href: "/resources/ulds/" }],
  },

  // ── Documents ────────────────────────────────────────────────────────
  {
    id: "awb",
    term: "Air waybill",
    short: "AWB",
    category: "Documents",
    definition:
      "The receipt issued by an airline for goods, and the evidence of the contract of carriage. It is not a document of title and it is not negotiable — which is the difference that matters against a sea bill of lading.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Downloads", href: "/resources/downloads/" }],
  },
  {
    id: "mawb",
    term: "Master air waybill",
    short: "MAWB",
    category: "Documents",
    definition:
      "The waybill the airline issues for the whole consignment, identified by the airline prefix, a serial and a check digit.",
    inPractice:
      "Every PVL air export case needs one. It ties the flight manifest, the house manifest and the invoice together.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Get a Master AWB number", href: "/master-awb/" }],
  },
  {
    id: "hawb",
    term: "House air waybill",
    short: "HAWB",
    category: "Documents",
    definition:
      "The waybill a freight forwarder issues to its own customer for one shipment inside a consolidated consignment.",
    inPractice:
      "Several HAWBs sit under one MAWB. The house manifest is what lists them.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Digitization and e-freight", href: "/about/digitization/" }],
  },
  {
    id: "flight-manifest",
    term: "Flight manifest",
    category: "Documents",
    definition:
      "The transport document listing everything carried on a particular flight.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Digitization and e-freight", href: "/about/digitization/" }],
  },
  {
    id: "house-manifest",
    term: "House manifest",
    category: "Documents",
    definition:
      "The transport document listing the house air waybills consolidated under one master air waybill.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Digitization and e-freight", href: "/about/digitization/" }],
  },
  {
    id: "csd",
    term: "Consignment Security Declaration",
    short: "CSD",
    category: "Documents",
    definition:
      "The transport document recording the security status of a consignment and who established it.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Digitization and e-freight", href: "/about/digitization/" }],
  },
  {
    id: "shippers-declaration",
    term: "Shipper's Declaration for Dangerous Goods",
    category: "Documents",
    definition:
      "The commercial document in which the shipper states what the dangerous goods are, how they are classified and that they are packed to the regulations.",
    inPractice:
      "Without a correct declaration the consignment cannot be accepted. The classification on it drives everything downstream.",
    source: IATA_DGR,
    seeAlso: [{ label: "Dangerous goods", href: "/cargo-services/dangerous-goods/" }],
  },
  {
    id: "e-freight",
    term: "e-freight and e-AWB",
    category: "Documents",
    definition:
      "Replacing the paper documents that move with air cargo by an agreed international electronic messaging standard.",
    inPractice:
      "IATA attributes cost, speed, data-quality, visibility and regulatory benefits to it, and the elimination of more than 7,800 tonnes of paper.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Digitization and e-freight", href: "/about/digitization/" }],
  },

  // ── Cargo types ──────────────────────────────────────────────────────
  {
    id: "general-cargo",
    term: "General cargo",
    category: "Cargo types",
    definition:
      "Goods needing no special handling in the air: retail and most consumer goods, dry goods, hardware, textiles. Not mobile phones, tablets or laptops.",
    inPractice:
      "Rated as GEN in the quotation tool, which selects general terminal handling and general storage.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "General cargo", href: "/cargo-services/general-cargo/" }],
  },
  {
    id: "dangerous-goods",
    term: "Dangerous goods",
    short: "DGR",
    category: "Cargo types",
    definition:
      "Articles and substances classified as hazardous in transport, assigned a UN number and a proper shipping name and grouped into nine classes.",
    inPractice:
      "Rated as DGR. No radioactive material and no munitions of war are accepted on any SDG service.",
    source: IATA_DGR,
    seeAlso: [{ label: "Dangerous goods", href: "/cargo-services/dangerous-goods/" }],
  },
  {
    id: "un-number",
    term: "UN number and proper shipping name",
    category: "Cargo types",
    definition:
      "The identifier and the standard name assigned to a dangerous substance or article according to its hazard classification and composition.",
    inPractice:
      "Getting this identification right is what drives packing, packaging, documentation, acceptance and handling. The DGR lists around 3,000 entries.",
    source: IATA_DGR,
    seeAlso: [{ label: "Dangerous goods", href: "/cargo-services/dangerous-goods/" }],
  },
  {
    id: "perishables",
    term: "Perishable goods",
    short: "PER",
    category: "Cargo types",
    definition:
      "Goods subject to deterioration — fresh produce, flowers and similar — carried by air because the journey is short and the temperature can be held.",
    inPractice:
      "Packaging must meet food-grade standards and withstand temperature change and stacking. Labelled perishable, this way up, or wet cargo.",
    source: IATA_PCR,
    seeAlso: [{ label: "Perishable goods", href: "/cargo-services/perishable-goods/" }],
  },
  {
    id: "temperature-controlled",
    term: "Temperature controlled",
    short: "PHA",
    category: "Cargo types",
    definition:
      "Goods needing the temperature they are exposed to during transport to be controlled — pharmaceuticals, blood supplies, organs and other life sciences products.",
    inPractice:
      "Acceptance requires the contents, packaging, routing, aircraft type, environmental conditions, journey span and a 24-hour emergency contact to be agreed in advance.",
    source: IATA_TCR,
    seeAlso: [
      { label: "Temperature controlled", href: "/cargo-services/temperature-controlled/" },
    ],
  },
  {
    id: "dry-ice",
    term: "Dry ice",
    category: "Cargo types",
    definition:
      "Solid carbon dioxide used as a refrigerant. It is itself classified as a dangerous good.",
    inPractice:
      "Its use must be noted in the Nature and Quantity of Goods box of the air waybill, and marked on the packaging. A common trap: a perishable shipment becomes a dangerous goods shipment the moment dry ice is added.",
    source: IATA_TCR,
    seeAlso: [
      { label: "Temperature controlled", href: "/cargo-services/temperature-controlled/" },
    ],
  },
  {
    id: "valuable-cargo",
    term: "Valuable cargo",
    short: "VAL",
    category: "Cargo types",
    definition:
      "High-value consignments requiring secure storage. Rated as VAL, using general terminal handling and general storage.",
    inPractice: "Held in the strong room rather than on the open warehouse floor.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [
      { label: "Ground handling equipment", href: "/resources/ground-equipment/" },
    ],
  },

  // ── Unit load devices ────────────────────────────────────────────────
  {
    id: "uld",
    term: "Unit load device",
    short: "ULD",
    category: "Unit load devices",
    definition:
      "A pallet or container used to hold loose freight for carriage by air, built to the curve of an aircraft hold.",
    inPractice:
      "ULDs protect goods in transit and speed movement through customs and the airport. They also change the cut-off and the truck-loading charge.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "ULD specifications", href: "/resources/ulds/" }],
  },
  {
    id: "uld-pallet",
    term: "Pallet",
    short: "PMC · PAG · PBP",
    category: "Unit load devices",
    definition:
      "A flat aluminium base with rims designed to lock onto cargo net lugs. Sizes run from 88 × 62 inches to 96 × 125 inches.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "ULD specifications", href: "/resources/ulds/" }],
  },
  {
    id: "uld-container",
    term: "Container",
    short: "can · pod",
    category: "Unit load devices",
    definition:
      "A closed unit of aluminium, or aluminium and polycarbonate with cargo nets, shaped to fit the hold. LD-3 for lower holds, AAY, AMD, AMA and AMF for main decks.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "ULD specifications", href: "/resources/ulds/" }],
  },
  {
    id: "tare-weight",
    term: "Tare weight",
    category: "Unit load devices",
    definition: "The weight of the empty device itself, before any cargo is loaded.",
    inPractice:
      "Maximum gross weight minus tare is what you can actually load. An LD-3 reefer has a tare of 210 kg against a plain LD-3's 78 kg — the refrigeration costs you 132 kg of payload.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "ULD specifications", href: "/resources/ulds/" }],
  },
  {
    id: "mgw",
    term: "Maximum gross weight",
    short: "MGW",
    category: "Unit load devices",
    definition: "The heaviest a device may be when loaded, including its own tare.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "ULD specifications", href: "/resources/ulds/" }],
  },

  // ── Ground handling ──────────────────────────────────────────────────
  {
    id: "cls",
    term: "Cargo Loading System",
    short: "CLS",
    category: "Ground handling",
    definition:
      "An electrically powered system in the aircraft that allows ULDs to be moved and locked in place, reducing manpower and loading time.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Fleet", href: "/fleet/" }],
  },
  {
    id: "container-loader",
    term: "Container loader",
    category: "Ground handling",
    definition:
      "A vehicle with a raising and a descending platform that lifts ULDs to the aircraft door, with wheels to move them in and out.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [
      { label: "Ground handling equipment", href: "/resources/ground-equipment/" },
    ],
  },
  {
    id: "belt-loader",
    term: "Belt loader",
    category: "Ground handling",
    definition:
      "A vehicle with a conveyor belt, positioned at a hold door for loading and unloading loose cargo.",
    inPractice:
      "Used for narrowbody aircraft and the bulk hold of widebodies — that is, where cargo is not unitised.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [
      { label: "Ground handling equipment", href: "/resources/ground-equipment/" },
    ],
  },
  {
    id: "dolly",
    term: "Dolly",
    category: "Ground handling",
    definition:
      "A flatbed trolley with rollers or ball bearings above the deck, for moving ULDs and pallets between warehouse and aircraft.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [
      { label: "Ground handling equipment", href: "/resources/ground-equipment/" },
    ],
  },
  {
    id: "cool-dolly",
    term: "Cool dolly",
    category: "Ground handling",
    definition:
      "A temperature-controlled dolly that keeps the cool chain unbroken on the ramp, between the cargo warehouse and the aircraft.",
    inPractice:
      "The ramp is where a cool chain is most often broken — the aircraft and the warehouse are both controlled, the apron is not.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [
      { label: "Ground handling equipment", href: "/resources/ground-equipment/" },
    ],
  },
  {
    id: "known-unknown-shipper",
    term: "Known and unknown shipper",
    category: "Ground handling",
    definition:
      "A security status. Cargo from an unknown shipper is always physically inspected, by scanner or other means.",
    inPractice: "It changes the security fee on the invoice.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },

  // ── Charges on an invoice ────────────────────────────────────────────
  {
    id: "air-freight",
    term: "Air freight",
    short: "WT",
    category: "Charges on an invoice",
    definition:
      "The international transport price: moving the goods from the airport of origin to the airport of destination, quoted per kilo on the chargeable weight.",
    inPractice: "How the rate itself is built is covered by the rating desk glossary.",
    source: DESK_GLOSSARY,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },
  {
    id: "fuel-surcharge",
    term: "Fuel surcharge",
    category: "Charges on an invoice",
    definition: "A surcharge covering fluctuation in the price of fuel.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },
  {
    id: "ets",
    term: "Emissions trading scheme",
    short: "ETS",
    category: "Charges on an invoice",
    definition:
      "A surcharge charged per kilometre flown, representing the cost of aviation emissions under the EU ETS.",
    inPractice:
      "In this simulation it is derived using the GLEC Framework v3.0 default air freight intensity, 800 g CO₂e per tonne-kilometre, well-to-wake. It makes routing and chargeable weight the two levers on emissions cost.",
    source: {
      kind: "standard",
      label: "GLEC Framework v3.0, via the SDG Airlines tariff data",
      url: "https://ec.europa.eu/clima/eu-action/transport-emissions/reducing-emissions-aviation_en",
    },
    seeAlso: [{ label: "Sustainability", href: "/about/sustainability/" }],
  },
  {
    id: "xr",
    term: "X-ray screening",
    short: "XR",
    category: "Charges on an invoice",
    definition:
      "A fixed fee for the screening machine plus a rate on the weight put through it.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Ground handling equipment", href: "/resources/ground-equipment/" },
    ],
  },
  {
    id: "irc",
    term: "IRC",
    category: "Charges on an invoice",
    definition: "A risk insurance surcharge charged by the airport.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },
  {
    id: "pns",
    term: "PNS fee",
    category: "Charges on an invoice",
    definition:
      "A security surcharge levied to comply with the National Security Plan. It differs for known and unknown cargo.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },
  {
    id: "src",
    term: "S.R.C.",
    category: "Charges on an invoice",
    definition: "The freight forwarder's liability insurance.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },
  {
    id: "e2-gtc",
    term: "E2 / GTC air tax",
    category: "Charges on an invoice",
    definition:
      "A tax charged by the airport for the passage of goods through its facilities.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },
  {
    id: "thc",
    term: "Terminal handling",
    short: "THC",
    category: "Charges on an invoice",
    definition:
      "Handling of the cargo at the airport terminal, rated by cargo type: general, dangerous goods, or pharma — which also covers perishables.",
    source: SIM_INVOICE,
    seeAlso: [{ label: "Arrival charges", href: "/arrival-charges/" }],
  },
  {
    id: "storage-free-days",
    term: "Storage and free days",
    category: "Charges on an invoice",
    definition:
      "Storage at the destination station is tiered and charged per 100 kg, after a grace period that differs by cargo type.",
    inPractice:
      "Each cargo type has its own free-day allowance, a rate for days 1 to 20 and a higher rate from day 21. Days in the warehouse is an input on both rating tools.",
    source: SIM_INVOICE,
    seeAlso: [{ label: "Arrival charges", href: "/arrival-charges/" }],
  },
  {
    id: "awb-issuance",
    term: "AWB issuance",
    category: "Charges on an invoice",
    definition:
      "The cost of forwarding the documentation and issuing the air waybill.",
    source: SIM_INVOICE,
    seeAlso: [
      { label: "Reading an air cargo invoice", href: "/resources/air-cargo-invoice/" },
    ],
  },

  // ── Codes and identifiers ────────────────────────────────────────────
  {
    id: "iata-code",
    term: "IATA code",
    short: "three letters",
    category: "Codes and identifiers",
    definition:
      "The three-letter code identifying an airport — BCN, FCO, JED. What schedules, waybills and rate tables use.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Network", href: "/network/" }],
  },
  {
    id: "icao-code",
    term: "ICAO code",
    short: "four letters",
    category: "Codes and identifiers",
    definition:
      "The four-letter code identifying an airport — LEBL, LIRF, OEJN. Used in flight planning and air traffic rather than in commercial documents.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Network", href: "/network/" }],
  },
  {
    id: "airline-prefix",
    term: "Airline prefix",
    short: "083",
    category: "Codes and identifiers",
    definition:
      "The three digits that open every air waybill number and identify the carrier. SDG Airlines uses 083.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Get a Master AWB number", href: "/master-awb/" }],
  },
  {
    id: "check-digit",
    term: "Check digit",
    category: "Codes and identifiers",
    definition:
      "The final digit of an air waybill number, derived from the serial so that a mistyped number fails the check instead of being accepted.",
    inPractice:
      "Under the IATA rule it is the serial divided by 7, remainder taken. This is why you cannot invent an AWB number.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Get a Master AWB number", href: "/master-awb/" }],
  },
  {
    id: "handling-codes",
    term: "IATA handling codes",
    short: "three letters",
    category: "Codes and identifiers",
    definition:
      "Three-letter codes on the cargo manifest telling handlers how a consignment must be treated.",
    inPractice:
      "They are for internal use, and they are what makes sure perishables and temperature-controlled goods are handled properly. Listed in Appendix D of the PCR.",
    source: IATA_PCR,
    seeAlso: [{ label: "Perishable goods", href: "/cargo-services/perishable-goods/" }],
  },
  {
    id: "schengen",
    term: "Schengen",
    category: "Codes and identifiers",
    definition:
      "The European area without internal customs frontiers. Whether a station is inside it changes whether clearance, the customs cost and the import paperwork apply.",
    source: SIM_SCHEDULE,
    seeAlso: [{ label: "Network", href: "/network/" }],
  },

  // ── Bodies and frameworks ────────────────────────────────────────────
  {
    id: "iata",
    term: "IATA",
    short: "International Air Transport Association",
    category: "Bodies and frameworks",
    definition:
      "The airline trade association that publishes the regulations air cargo runs on — the DGR, PCR and TCR among them — developed with governments, other associations and ICAO.",
    source: { kind: "standard", label: "IATA", url: "https://www.iata.org/" },
  },
  {
    id: "icao",
    term: "ICAO",
    short: "International Civil Aviation Organization",
    category: "Bodies and frameworks",
    definition:
      "The United Nations agency for civil aviation. IATA develops the dangerous goods regulations in step with it.",
    source: IATA_DGR,
  },
  {
    id: "dgr-manual",
    term: "Dangerous Goods Regulations",
    short: "DGR",
    category: "Bodies and frameworks",
    definition:
      "The global reference for shipping dangerous goods by air and the only standard airlines recognise. Published annually, listing around 3,000 substances and articles.",
    source: IATA_DGR,
    seeAlso: [{ label: "Dangerous goods", href: "/cargo-services/dangerous-goods/" }],
  },
  {
    id: "pcr-manual",
    term: "Perishable Cargo Regulations",
    short: "PCR",
    category: "Bodies and frameworks",
    definition:
      "The IATA manual governing the carriage of perishables — acceptance, marking and labelling, packaging, and shipper and carrier responsibilities.",
    source: IATA_PCR,
    seeAlso: [{ label: "Perishable goods", href: "/cargo-services/perishable-goods/" }],
  },
  {
    id: "tcr-manual",
    term: "Temperature Control Regulations",
    short: "TCR",
    category: "Bodies and frameworks",
    definition:
      "The IATA manual governing time- and temperature-sensitive goods, including what must be agreed before a carrier can accept them.",
    source: IATA_TCR,
    seeAlso: [
      { label: "Temperature controlled", href: "/cargo-services/temperature-controlled/" },
    ],
  },
  {
    id: "incoterms",
    term: "Incoterms 2020",
    category: "Bodies and frameworks",
    definition:
      "The ICC rules saying where the seller's costs and risk end and the buyer's begin. They do not change what a shipment costs to fly — they change who pays which part.",
    inPractice:
      "The rating desk defaults to CPT and offers the full set. Its glossary covers FCA, CPT, CIP, DAP and DDP in detail.",
    source: DESK_GLOSSARY,
    seeAlso: [{ label: "Downloads", href: "/resources/downloads/" }],
  },
  {
    id: "glec",
    term: "GLEC Framework",
    category: "Bodies and frameworks",
    definition:
      "The method for calculating and reporting logistics emissions. Its default air freight intensity is what the ETS surcharge in this simulation is derived from.",
    source: {
      kind: "standard",
      label: "GLEC Framework v3.0, via the SDG Airlines tariff data",
      url: "https://ec.europa.eu/clima/eu-action/transport-emissions/reducing-emissions-aviation_en",
    },
    seeAlso: [{ label: "Sustainability", href: "/about/sustainability/" }],
  },
  {
    id: "eu-ets",
    term: "EU Emissions Trading System",
    short: "EU ETS",
    category: "Bodies and frameworks",
    definition:
      "The European scheme that prices greenhouse gas emissions, revised in 2021 as part of reaching climate neutrality by 2050 with a 55% net reduction by 2030.",
    inPractice:
      "Under the European Green Deal transport emissions are to fall 90% by 2050 against 1990 levels, and aviation has to contribute.",
    source: {
      kind: "standard",
      label: "European Commission — reducing emissions from aviation",
      url: "https://ec.europa.eu/clima/eu-action/transport-emissions/reducing-emissions-aviation_en",
    },
    seeAlso: [{ label: "Sustainability", href: "/about/sustainability/" }],
  },
  {
    id: "saf",
    term: "Sustainable aviation fuel",
    short: "SAF",
    category: "Bodies and frameworks",
    definition:
      "Jet fuel produced from biomass or recycled carbon, meeting sustainability standards on land, water and energy use.",
    inPractice:
      "Up to 90% reduction in particulate matter and up to 100% in sulphur. The constraints are cost and availability — it cannot share tanks with conventional fuel, so many airports do not carry it.",
    source: SIM_LEGACY_FLEET,
    seeAlso: [{ label: "Innovation", href: "/about/innovation/" }],
  },
];

export function entriesByCategory(category: Category): GlossaryEntry[] {
  return GLOSSARY.filter((e) => e.category === category).sort((a, b) =>
    a.term.localeCompare(b.term)
  );
}
