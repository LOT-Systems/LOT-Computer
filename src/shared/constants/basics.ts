/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// ============================================================================
// LOT-FM-001 — BASIC (RATION) MODULE
// 23-ITEM CIVILIAN RATION LOAD · PUBLIC MANIFEST
//
// This file is SHARED (ships to the client bundle and the public API).
// It carries nomenclature and cadence ONLY. COGS is WITHHELD — unit costs
// live server-side in src/server/utils/basics-envelope.ts and never leave it.
// ============================================================================

export const BASIC_FM_REF = 'LOT-FM-001'
export const BASIC_MODULE_REV = 'M1' // Month 1 — LEDGER & DOCTRINE

export const BASIC_PRICE_USD = 100
export const BASIC_COGS_CEILING_USD = 40
export const BASIC_MARGIN_FLOOR_PCT = 60

/** Issue interval in months. 1 = every issue, 3 = every 3rd issue, 6 = every 6th. */
export type BasicCadence = 1 | 3 | 6

export const BASIC_CADENCE_LABEL: Record<BasicCadence, string> = {
  1: 'MONTHLY',
  3: 'QUARTERLY',
  6: 'SEMI-ANNUAL',
}

export type BasicSection = 'GARMENT' | 'HYGIENE' | 'DENTAL' | 'FIELD CARE' | 'QUARTERS' | 'PROVISION'

export type BasicItem = {
  seq: string
  nomenclature: string
  qty: number
  unit: string
  cadence: BasicCadence
  /** Offset within the cadence (0..cadence-1). Staggers heavy lines so no single box spikes. */
  phase: number
  section: BasicSection
}

export const BASIC_SECTIONS: BasicSection[] = [
  'GARMENT',
  'HYGIENE',
  'DENTAL',
  'FIELD CARE',
  'QUARTERS',
  'PROVISION',
]

/**
 * THE LOAD. 23 lines. Order is canonical — SEQ never re-numbers.
 * A line may be superseded (Month 3, supplier confirmation) but its SEQ is retired, not reused.
 */
export const BASIC_MANIFEST: BasicItem[] = [
  // GARMENT
  { seq: '01', nomenclature: 'SOCKS, CREW, COTTON, BLACK',         qty: 2, unit: 'PR', cadence: 1, phase: 0, section: 'GARMENT' },
  { seq: '02', nomenclature: 'BRIEFS, COTTON, BLACK',              qty: 2, unit: 'EA', cadence: 3, phase: 0, section: 'GARMENT' },
  { seq: '03', nomenclature: 'T-SHIRT, CREW, COTTON, WHITE',       qty: 1, unit: 'EA', cadence: 3, phase: 1, section: 'GARMENT' },
  // HYGIENE
  { seq: '04', nomenclature: 'SOAP, BAR, UNSCENTED',               qty: 1, unit: 'EA', cadence: 1, phase: 0, section: 'HYGIENE' },
  { seq: '05', nomenclature: 'SHAMPOO, UNSCENTED',                 qty: 1, unit: 'EA', cadence: 3, phase: 2, section: 'HYGIENE' },
  { seq: '06', nomenclature: 'DEODORANT, STICK, UNSCENTED',        qty: 2, unit: 'EA', cadence: 3, phase: 0, section: 'HYGIENE' },
  { seq: '07', nomenclature: 'RAZOR CARTRIDGE, 5-BLADE',           qty: 4, unit: 'EA', cadence: 3, phase: 2, section: 'HYGIENE' },
  { seq: '08', nomenclature: 'LIP BALM, SPF 15',                   qty: 1, unit: 'EA', cadence: 3, phase: 0, section: 'HYGIENE' },
  { seq: '09', nomenclature: 'HAND CREAM, FRAGRANCE-FREE',         qty: 1, unit: 'EA', cadence: 3, phase: 1, section: 'HYGIENE' },
  { seq: '10', nomenclature: 'SUNSCREEN, MINERAL, SPF 30',         qty: 1, unit: 'EA', cadence: 3, phase: 2, section: 'HYGIENE' },
  { seq: '11', nomenclature: 'COTTON SWABS, PAPER STEM',           qty: 1, unit: 'BX', cadence: 3, phase: 1, section: 'HYGIENE' },
  { seq: '12', nomenclature: 'NAIL CLIPPER, STEEL',                qty: 1, unit: 'EA', cadence: 6, phase: 1, section: 'HYGIENE' },
  // DENTAL
  { seq: '13', nomenclature: 'TOOTHBRUSH, SOFT, MANUAL',           qty: 1, unit: 'EA', cadence: 3, phase: 0, section: 'DENTAL' },
  { seq: '14', nomenclature: 'TOOTHPASTE, FLUORIDE',               qty: 1, unit: 'EA', cadence: 1, phase: 0, section: 'DENTAL' },
  { seq: '15', nomenclature: 'FLOSS, WAXED',                       qty: 1, unit: 'EA', cadence: 3, phase: 1, section: 'DENTAL' },
  // FIELD CARE
  { seq: '16', nomenclature: 'BANDAGES, ADHESIVE, ASSORTED',       qty: 1, unit: 'BX', cadence: 6, phase: 4, section: 'FIELD CARE' },
  { seq: '17', nomenclature: 'TISSUES, POCKET',                    qty: 2, unit: 'PK', cadence: 1, phase: 0, section: 'FIELD CARE' },
  // QUARTERS
  { seq: '18', nomenclature: 'LAUNDRY SHEETS, UNSCENTED',          qty: 1, unit: 'PK', cadence: 1, phase: 0, section: 'QUARTERS' },
  { seq: '19', nomenclature: 'SPONGE, DISH, CELLULOSE',            qty: 1, unit: 'EA', cadence: 1, phase: 0, section: 'QUARTERS' },
  { seq: '20', nomenclature: 'BATTERIES, AA, ALKALINE',            qty: 4, unit: 'EA', cadence: 3, phase: 1, section: 'QUARTERS' },
  { seq: '21', nomenclature: 'PEN, BALLPOINT, BLACK',              qty: 2, unit: 'EA', cadence: 3, phase: 2, section: 'QUARTERS' },
  // PROVISION
  { seq: '22', nomenclature: 'TEA, BLACK, BAGGED',                 qty: 1, unit: 'BX', cadence: 1, phase: 0, section: 'PROVISION' },
  { seq: '23', nomenclature: 'RATION BAR, OAT',                    qty: 2, unit: 'EA', cadence: 1, phase: 0, section: 'PROVISION' },
]

export const BASIC_DOCTRINE: string[] = [
  'LOT ISSUES. LOT DOES NOT SELL.',
  'ONE LOAD. TWENTY-THREE LINES. NO CHOICE AT THE COUNTER.',
  'THE LEDGER IS THE MARKETING. NOTHING SITS BETWEEN YOU AND THE MANIFEST.',
  'BASIC IS ADDITIVE TO USERSHIP. STAND DOWN DROPS THE RATION, KEEPS THE AI.',
]

export const BASIC_TERMS: string[] = [
  `USD ${BASIC_PRICE_USD} / MONTH`,
  'ADDITIVE TO USERSHIP (AI)',
  'ISSUED MONTHLY',
  'STAND DOWN AT ANY TIME',
]

/**
 * Subscription state machine (Month 2). Declared now so the status line
 * speaks the same vocabulary from day one.
 */
export type BasicState = 'USERSHIP' | 'PENDING' | 'ON_STRENGTH' | 'STEADY_STATE'

export const BASIC_STATE_LABEL: Record<BasicState, string> = {
  USERSHIP: 'USERSHIP / AI',
  PENDING: 'PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'STEADY STATE',
}

/**
 * LOAD ENGINE — which lines ship on issue N (1-indexed).
 * A line with cadence C and phase P ships when (N - 1) mod C === P.
 * Phases stagger the quarterly and semi-annual lines across the cycle so the
 * landed cost of every box stays under the ceiling — no spike months.
 * Over any 6 consecutive issues every one of the 23 lines ships at least once.
 */
export function basicLoadForIssue(issueNumber: number): BasicItem[] {
  if (!Number.isInteger(issueNumber) || issueNumber < 1) return []
  return BASIC_MANIFEST.filter((item) => (issueNumber - 1) % item.cadence === item.phase)
}

/** Lines per issue, issues 1–12. Used by the ledger's cadence strip. */
export function basicLoadProfile(issues = 12): number[] {
  return Array.from({ length: issues }, (_, i) => basicLoadForIssue(i + 1).length)
}
