/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// BASICS — LOT-FM-001 / CIVILIAN RATION SUBSCRIPTION (REV A, 2026-05-28)
//
// PUBLIC-SAFE DATA ONLY. This module ships in the client bundle.
// COGS, margin and supplier data are WITHHELD (LOT-FM-001 §5.3) and live in
// src/server/utils/basics-envelope.ts — never import cost data here.

export const BASICS_DOC_ID = 'LOT-FM-001'
export const BASICS_DOC_REV = 'A'

export const BASICS_TIER = 'BASIC'
export const BASICS_PRICE_USD = 100
export const BASICS_PRICE_LINE = 'BASIC — USD 100.00 / MONTH'

export type BasicsItemClass = 'CONSUMABLE' | 'DURABLE' | 'BRAND'

export type BasicsItem = {
  /** Three-digit issue code, e.g. "001" */
  code: string
  nomenclature: string
  class: BasicsItemClass
  /** Cadence months, 1–12, in the subscriber's own cycle */
  months: number[]
  /** Cadence as printed on the ledger */
  cadence: string
  /** Short directive phrase stamped on the item (§3.2) */
  directive: string
}

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const ODD = [1, 3, 5, 7, 9, 11]
const EVEN = [2, 4, 6, 8, 10, 12]

// LOT-FM-001 §2.1 ITEM REGISTER. The register is the authority for cadence.
export const BASICS_MANIFEST: BasicsItem[] = [
  { code: '001', nomenclature: 'SOCK, COTTON, CREW, 2 PAIR', class: 'CONSUMABLE', months: ALL, cadence: 'MONTHLY', directive: 'WEAR.' },
  { code: '002', nomenclature: 'BRIEF, COTTON', class: 'CONSUMABLE', months: ODD, cadence: 'MO 1,3,5,7,9,11', directive: 'WEAR.' },
  { code: '003', nomenclature: 'SHIRT, TEE, COTTON, BLACK', class: 'DURABLE', months: [2, 6, 10], cadence: 'MO 2,6,10', directive: 'WEAR.' },
  { code: '004', nomenclature: 'BRUSH, TOOTH', class: 'DURABLE', months: [1, 4, 7, 10], cadence: 'MO 1,4,7,10', directive: 'RETURN WHEN SPENT.' },
  { code: '005', nomenclature: 'PASTE, TOOTH, TUBE', class: 'CONSUMABLE', months: ODD, cadence: 'MO 1,3,5,7,9,11', directive: 'ISSUED.' },
  { code: '006', nomenclature: 'FLOSS, DENTAL', class: 'CONSUMABLE', months: [2, 5, 8, 11], cadence: 'MO 2,5,8,11', directive: 'ISSUED.' },
  { code: '007', nomenclature: 'SOAP, BAR', class: 'CONSUMABLE', months: ALL, cadence: 'MONTHLY', directive: 'ISSUED.' },
  { code: '008', nomenclature: 'DEODORANT, STICK', class: 'CONSUMABLE', months: ODD, cadence: 'MO 1,3,5,7,9,11', directive: 'ISSUED.' },
  { code: '009', nomenclature: 'PAD, COTTON, PACK', class: 'CONSUMABLE', months: EVEN, cadence: 'MO 2,4,6,8,10,12', directive: 'ISSUED.' },
  { code: '010', nomenclature: 'SWAB, COTTON, BOX', class: 'CONSUMABLE', months: [3, 9], cadence: 'MO 3,9', directive: 'ISSUED.' },
  { code: '011', nomenclature: 'BLADE, RAZOR, HEAD, 4-PACK', class: 'CONSUMABLE', months: [2, 5, 8, 11], cadence: 'MO 2,5,8,11', directive: 'RETURN WHEN SPENT.' },
  { code: '012', nomenclature: 'HANDLE, RAZOR', class: 'DURABLE', months: [1], cadence: 'MO 1 ONLY', directive: 'KEEP.' },
  { code: '013', nomenclature: 'SOAP, SHAVE', class: 'CONSUMABLE', months: [4, 10], cadence: 'MO 4,10', directive: 'ISSUED.' },
  { code: '014', nomenclature: 'BAR, SHAMPOO', class: 'CONSUMABLE', months: [2, 6, 10], cadence: 'MO 2,6,10', directive: 'ISSUED.' },
  { code: '015', nomenclature: 'CLIPPER, NAIL', class: 'DURABLE', months: [3], cadence: 'MO 3 ONLY', directive: 'KEEP.' },
  { code: '016', nomenclature: 'HANDKERCHIEF, COTTON, BLACK', class: 'DURABLE', months: [4, 8, 12], cadence: 'MO 4,8,12', directive: 'CARRY.' },
  { code: '017', nomenclature: 'BALM, LIP', class: 'CONSUMABLE', months: [1, 7], cadence: 'MO 1,7', directive: 'ISSUED.' },
  { code: '018', nomenclature: 'CREAM, HAND/FACE, TUBE', class: 'CONSUMABLE', months: [5, 11], cadence: 'MO 5,11', directive: 'ISSUED.' },
  { code: '019', nomenclature: 'STICK, SUN, SPF', class: 'CONSUMABLE', months: [6], cadence: 'MO 6 (SEASONAL)', directive: 'APPLY.' },
  { code: '020', nomenclature: 'TOWEL, COTTON/MICROFIBER', class: 'DURABLE', months: [7], cadence: 'MO 7 ONLY', directive: 'KEEP.' },
  { code: '021', nomenclature: 'CAP, COTTON / BEANIE', class: 'DURABLE', months: [9], cadence: 'MO 9 (SEASONAL)', directive: 'WEAR.' },
  { code: '022', nomenclature: 'BAG, COTTON, REUSABLE', class: 'DURABLE', months: [1, 12], cadence: 'MO 1,12', directive: 'CARRY.' },
  { code: '023', nomenclature: 'CARD, MANIFEST, PRINTED', class: 'BRAND', months: ALL, cadence: 'MONTHLY', directive: 'THIS IS BETWEEN US.' },
]

// LOT-FM-001 §1.1 / §5.3 — abridged doctrine for the public tab.
export const BASICS_DOCTRINE: string[] = [
  'LOT ISSUES. IT DOES NOT SELL.',
  'THE SUBSCRIBER IS ON STRENGTH: CARRIED ON THE ROSTER, SUPPLIED ACCORDINGLY.',
  'DAILY CONSUMABLES ARRIVE ON A FIXED CADENCE. YOU CEASE TO DECIDE. THE SYSTEM DECIDES.',
  'MONOCHROME. UNBRANDED AT ITEM LEVEL. LABELED AS EQUIPMENT.',
  'ELIMINATE ONE DISTRACTION.',
]

// LOT-FM-001 §5.3 TERMS.
export const BASICS_TERMS: { key: string; value: string }[] = [
  { key: 'ISSUE', value: 'ONE LOAD PER MONTH. CONTENTS FIXED BY CADENCE.' },
  { key: 'RETURN WHEN SPENT', value: 'SPENT DURABLES MAY BE RETURNED WITH THE NEXT BAG.' },
  { key: 'ON STRENGTH', value: 'BASIC STACKS ON USERSHIP (AI). THE AI PLAN PERSISTS BENEATH.' },
  { key: 'STAND DOWN', value: 'ISSUE CEASES AT END OF PAID CYCLE. AI PLAN RETAINED.' },
]

// LOT-FM-001 §6.2 UPGRADE STATE MACHINE. Month 2 wires transitions.
export type BasicsPlanState =
  | 'PUBLIC'
  | 'USERSHIP'
  | 'PENDING'
  | 'ON_STRENGTH'
  | 'STEADY_STATE'
  | 'STOOD_DOWN'

/** Cycle month (1–12) → item codes issued that month, derived from the register. */
export function basicsLoadForMonth(cycleMonth: number): BasicsItem[] {
  const m = ((((Math.floor(cycleMonth) - 1) % 12) + 12) % 12) + 1
  return BASICS_MANIFEST.filter((item) => item.months.includes(m))
}

/** Full 12-month load matrix: month → codes. */
export function basicsLoadMatrix(): { month: number; codes: string[] }[] {
  return Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    codes: basicsLoadForMonth(i + 1).map((item) => item.code),
  }))
}

/** STATUS LINE (§4.3): "ON STRENGTH | NEXT ISSUE: DD-MM | TIER: BASIC" */
export function basicsStatusLine(
  state: BasicsPlanState,
  nextIssue?: Date | null
): string {
  const dd = (d: Date) =>
    `${String(d.getUTCDate()).padStart(2, '0')}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
  switch (state) {
    case 'ON_STRENGTH':
    case 'STEADY_STATE':
      return `ON STRENGTH | NEXT ISSUE: ${nextIssue ? dd(nextIssue) : '--'} | TIER: ${BASICS_TIER}`
    case 'PENDING':
      return `UPGRADE PENDING | NEXT ISSUE: -- | TIER: USERSHIP (AI)`
    case 'STOOD_DOWN':
      return `OFF STRENGTH | AI PLAN RETAINED | TIER: USERSHIP (AI)`
    case 'USERSHIP':
      return `OFF STRENGTH | NEXT ISSUE: -- | TIER: USERSHIP (AI)`
    case 'PUBLIC':
    default:
      return `TAB OPEN | READ-ONLY | TIER: --`
  }
}
