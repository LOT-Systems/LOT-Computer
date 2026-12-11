/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * BASIC (RATION) — PUBLIC LEDGER
 * Source: LOT-FM-001 REV A (2026-05-28), Sections 1, 2, 5, 6.
 *
 * This module ships to the client bundle. It carries NOMENCLATURE + CADENCE
 * only. COGS, margin and supplier data are WITHHELD from the public tab
 * (LOT-FM-001 §5.3) and live server-side in src/server/utils/ration-envelope.ts.
 */

export type RationClass = 'CONSUMABLE' | 'DURABLE' | 'BRAND'

export type RationItem = {
  /** Three-digit item code, e.g. "001" */
  code: string
  nomenclature: string
  class: RationClass
  /** Cadence as printed on the register */
  cadence: string
  /** Issue months within a 12-month cycle (1..12) */
  months: number[]
}

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const ODD = [1, 3, 5, 7, 9, 11]
const EVEN = [2, 4, 6, 8, 10, 12]

// LOT-FM-001 §2.1 ITEM REGISTER — 23 ITEMS
export const RATION_MANIFEST: readonly RationItem[] = [
  { code: '001', nomenclature: 'SOCK, COTTON, CREW, 2 PAIR', class: 'CONSUMABLE', cadence: 'MONTHLY', months: ALL },
  { code: '002', nomenclature: 'BRIEF, COTTON', class: 'CONSUMABLE', cadence: 'MO 1,3,5,7,9,11', months: ODD },
  { code: '003', nomenclature: 'SHIRT, TEE, COTTON, BLACK', class: 'DURABLE', cadence: 'MO 2,6,10', months: [2, 6, 10] },
  { code: '004', nomenclature: 'BRUSH, TOOTH', class: 'DURABLE', cadence: 'MO 1,4,7,10', months: [1, 4, 7, 10] },
  { code: '005', nomenclature: 'PASTE, TOOTH, TUBE', class: 'CONSUMABLE', cadence: 'MO 1,3,5,7,9,11', months: ODD },
  { code: '006', nomenclature: 'FLOSS, DENTAL', class: 'CONSUMABLE', cadence: 'MO 2,5,8,11', months: [2, 5, 8, 11] },
  { code: '007', nomenclature: 'SOAP, BAR', class: 'CONSUMABLE', cadence: 'MONTHLY', months: ALL },
  { code: '008', nomenclature: 'DEODORANT, STICK', class: 'CONSUMABLE', cadence: 'MO 1,3,5,7,9,11', months: ODD },
  { code: '009', nomenclature: 'PAD, COTTON, PACK', class: 'CONSUMABLE', cadence: 'MO 2,4,6,8,10,12', months: EVEN },
  { code: '010', nomenclature: 'SWAB, COTTON, BOX', class: 'CONSUMABLE', cadence: 'MO 3,9', months: [3, 9] },
  { code: '011', nomenclature: 'BLADE, RAZOR, HEAD, 4-PACK', class: 'CONSUMABLE', cadence: 'MO 2,5,8,11', months: [2, 5, 8, 11] },
  { code: '012', nomenclature: 'HANDLE, RAZOR', class: 'DURABLE', cadence: 'MO 1 ONLY', months: [1] },
  { code: '013', nomenclature: 'SOAP, SHAVE', class: 'CONSUMABLE', cadence: 'MO 4,10', months: [4, 10] },
  { code: '014', nomenclature: 'BAR, SHAMPOO', class: 'CONSUMABLE', cadence: 'MO 2,6,10', months: [2, 6, 10] },
  { code: '015', nomenclature: 'CLIPPER, NAIL', class: 'DURABLE', cadence: 'MO 3 ONLY', months: [3] },
  { code: '016', nomenclature: 'HANDKERCHIEF, COTTON, BLACK', class: 'DURABLE', cadence: 'MO 4,8,12', months: [4, 8, 12] },
  { code: '017', nomenclature: 'BALM, LIP', class: 'CONSUMABLE', cadence: 'MO 1,7', months: [1, 7] },
  { code: '018', nomenclature: 'CREAM, HAND/FACE, TUBE', class: 'CONSUMABLE', cadence: 'MO 5,11', months: [5, 11] },
  { code: '019', nomenclature: 'STICK, SUN, SPF', class: 'CONSUMABLE', cadence: 'MO 6 (SEASONAL)', months: [6] },
  { code: '020', nomenclature: 'TOWEL, COTTON/MICROFIBER', class: 'DURABLE', cadence: 'MO 7 ONLY', months: [7] },
  { code: '021', nomenclature: 'CAP, COTTON / BEANIE', class: 'DURABLE', cadence: 'MO 9 (SEASONAL)', months: [9] },
  { code: '022', nomenclature: 'BAG, COTTON, REUSABLE', class: 'DURABLE', cadence: 'MO 1,12', months: [1, 12] },
  { code: '023', nomenclature: 'CARD, MANIFEST, PRINTED', class: 'BRAND', cadence: 'MONTHLY', months: ALL },
] as const

export const RATION_ITEM_COUNT = RATION_MANIFEST.length // 23

// LOT-FM-001 §1.2 — public price line only. Envelope internals are server-side.
export const RATION_TIER = 'BASIC'
export const RATION_PRICE_USD = 100
export const RATION_PRICE_LINE = 'BASIC — USD 100.00 / MONTH'

// LOT-FM-001 §1 abridged (§5.3 DOCTRINE STATEMENT)
export const RATION_DOCTRINE: readonly string[] = [
  'LOT ISSUES. IT DOES NOT SELL.',
  'THE SUBSCRIBER IS ON STRENGTH: CARRIED ON THE ROSTER AND SUPPLIED ACCORDINGLY.',
  'DAILY-ROUTINE CONSUMABLES ARE REMOVED FROM YOUR COGNITIVE LOAD AND ISSUED ON A FIXED CADENCE.',
  'YOU CEASE TO DECIDE. THE SYSTEM DECIDES.',
  'MONOCHROME. UNBRANDED AT ITEM LEVEL. LABELED AS EQUIPMENT.',
  'ELIMINATE ONE DISTRACTION.',
]

// LOT-FM-001 §5.3 TERMS
export const RATION_TERMS: readonly { term: string; directive: string }[] = [
  { term: 'ISSUE', directive: 'ONE LOAD PER MONTH. CONTENTS PER CADENCE. NO SELECTION.' },
  { term: 'RETURN WHEN SPENT', directive: 'SPENT DURABLES RETURN TO THE SYSTEM.' },
  { term: 'ON STRENGTH', directive: 'ACTIVE ROSTER STATUS. ISSUE CONTINUES WHILE ON STRENGTH.' },
  { term: 'STAND DOWN', directive: 'ISSUE CEASES AT END OF PAID CYCLE. AI PLAN RETAINED.' },
  { term: 'PLAN', directive: 'ADD-ON TO USERSHIP (AI). AI PLAN PERSISTS BENEATH.' },
]

// LOT-FM-001 §6.2 UPGRADE STATE MACHINE
export type RationState =
  | 'PUBLIC'          // not signed in — read-only
  | 'MEMBER'          // signed in, no Usership (AI) plan — upgrade not available
  | 'USERSHIP'        // signed in, AI plan, not on ration roster
  | 'PENDING'         // roster intake in progress
  | 'ON_STRENGTH'     // payment authorized, first issue scheduled
  | 'STEADY_STATE'    // cadence running, issue log accruing
  | 'STOOD_DOWN'      // off roster at end of paid cycle; AI plan retained

export const RATION_STATE_LABEL: Record<RationState, string> = {
  PUBLIC: 'TAB / OPEN',
  MEMBER: 'MEMBER',
  USERSHIP: 'USERSHIP (AI)',
  PENDING: 'UPGRADE / PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'ON STRENGTH',
  STOOD_DOWN: 'OFF STRENGTH. AI PLAN RETAINED.',
}

/**
 * Month-by-month load engine (pure). Derives the load for cycle month
 * 1..12 from the §2.1 cadence register. Single source of truth: the register.
 */
export function rationLoadForMonth(month: number): RationItem[] {
  const m = ((((month - 1) % 12) + 12) % 12) + 1
  return RATION_MANIFEST.filter((item) => item.months.includes(m))
}

/** Full 12-month cycle: month → item codes. */
export function rationCycle(): { month: number; codes: string[] }[] {
  return Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    codes: rationLoadForMonth(i + 1).map((it) => it.code),
  }))
}

/** Zero-padded two-digit helper for the grid. */
export const pad2 = (n: number) => String(n).padStart(2, '0')
