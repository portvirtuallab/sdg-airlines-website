---
title: Reading an air cargo invoice
description: What each line on an international air cargo invoice pays for — freight, fuel surcharge, IRC, customs clearance, handling, AWB issuance and the security fee.
order: 10
kind: reference
source: https://sites.google.com/playpcs.com/sdg-airlines/product-offer/air-cargo-invoice
status: verified
reviewed: 2026-12-02
note: Migrated as published. Cross-referenced to the charge codes the quoter actually prints.
---

These items are included in the price of international air transportation. When the rating desk
prints a quotation, the charge codes on it map onto this list.

| Line | What it pays for |
|---|---|
| **Air freight** | The international transport price — moving the goods from the airport of origin to the airport of destination. Quoted per kg on the chargeable weight. |
| **Fuel surcharge** | Fluctuation in the price of fuel. |
| **IRC** | Risk insurance surcharge charged by the airport. |
| **Customs clearance** | Payment for clearing the goods through customs. |
| **E2 / GTC air tax** | A tax charged by the airport for the passage of goods through its facilities. |
| **Handling** | Cargo handling at the airport terminal. |
| **AWB issuance** | Forwarding the documentation and issuing the air waybill — the air equivalent of the maritime bill of lading. |
| **S.R.C.** | The freight forwarder's liability insurance. |
| **PNS fee** | Security surcharge under the National Security Plan. It differs for known and unknown cargo: cargo from an unknown shipper is always physically inspected, by scanner or other means. |

## How this appears in the rating desk

The quotation tool prints a rate line with short charge codes. Four surcharges are applied on
every quotation or when customs clearance is required:

| Code | Charge | Basis |
|---|---|---|
| `ETS` | Emissions trading scheme | Per kilometre |
| `XR` | X-ray screening | A fixed fee for the machine, plus a rate on the weight put through it |
| `AP` | Airport surcharge | Flat |
| `CC` | Customs cost | Flat, when customs clearance is required |

Charges at the destination station — security, customs clearance, truck loading, terminal
handling, storage and import documentation — are calculated separately. Use the arrival charges
tool when you only need the destination side.
