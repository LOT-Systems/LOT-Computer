/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 · BASIC (RATION) MODULE — PUBLIC MANIFEST
 *
 * Shared by client and server. PUBLIC DATA ONLY.
 * Landed cost (COGS) is server-only: src/server/utils/basics-cogs.ts.
 * Never import cost data into this file — it ships in the client bundle.
 */

export const BASICS_FM = 'LOT-FM-001'
export const BASICS_MODULE = 'BASIC'
export const BASICS_REVISION = 'REV A · 2026-12-21'

/** Price line. Additive to Usership (AI plan). */
export const BASICS_PRICE_USD = 100
export const BASICS_BILLING = 'MONTHLY · ADDITIVE TO USERSHIP'

/** Cadence = issue period in months. */
export type BasicsCadence = 1 | 2 | 3 | 6 | 12

export const CADENCE_CODE: Record<BasicsCadence, string> = {
  1: 'M',
  2: 'B',
  3: 'Q',
  6: 'S',
  12: 'A',
}

export const CADENCE_LABEL: Record<BasicsCadence, string> = {
  1: 'MONTHLY',
  2: 'EVERY 2 MO',
  3: 'QUARTERLY',
  6: 'SEMIANNUAL',
  12: 'ANNUAL',
}

export type BasicsClass = 'HYG' | 'PAP' | 'TEX' | 'HSE' | 'FLD'

export const CLASS_LABEL: Record<BasicsClass, string> = {
  HYG: 'HYGIENE',
  PAP: 'PAPER',
  TEX: 'TEXTILE',
  HSE: 'HOUSEHOLD',
  FLD: 'FIELD',
}

export type BasicsItem = {
  /** Line number, 01–23. Stable. Never reuse. */
  line: string
  /** Nomenclature: NOUN, MODIFIER, SPEC. Upper case. */
  nomenclature: string
  /** Unit of issue. */
  ui: string
  /** Quantity per issue. */
  qty: number
  cls: BasicsClass
  cadence: BasicsCadence
  /**
   * Phase offset within the cadence (0 … cadence-1). Staggers heavy lines so
   * no single issue breaches the landed-cost ceiling.
   */
  phase: number
}

/** The 23-item ration load. */
export const BASICS_MANIFEST: readonly BasicsItem[] = [
  { line: '01', nomenclature: 'TOOTHBRUSH, MANUAL, SOFT', ui: 'EA', qty: 1, cls: 'HYG', cadence: 3, phase: 0 },
  { line: '02', nomenclature: 'TOOTHPASTE, FLUORIDE, 100 ML', ui: 'TB', qty: 1, cls: 'HYG', cadence: 1, phase: 0 },
  { line: '03', nomenclature: 'FLOSS, WAXED, 50 M', ui: 'EA', qty: 1, cls: 'HYG', cadence: 3, phase: 0 },
  { line: '04', nomenclature: 'SOAP, BAR, UNSCENTED, 120 G', ui: 'BR', qty: 2, cls: 'HYG', cadence: 1, phase: 0 },
  { line: '05', nomenclature: 'SHAMPOO, UNSCENTED, 400 ML', ui: 'BT', qty: 1, cls: 'HYG', cadence: 2, phase: 0 },
  { line: '06', nomenclature: 'DEODORANT, STICK, UNSCENTED', ui: 'EA', qty: 1, cls: 'HYG', cadence: 2, phase: 1 },
  { line: '07', nomenclature: 'RAZOR, CARTRIDGE, 4-BLADE', ui: 'PK', qty: 1, cls: 'HYG', cadence: 3, phase: 1 },
  { line: '08', nomenclature: 'LIP BALM, UNSCENTED', ui: 'EA', qty: 1, cls: 'HYG', cadence: 3, phase: 2 },
  { line: '09', nomenclature: 'SUNSCREEN, SPF 30, 100 ML', ui: 'TB', qty: 1, cls: 'HYG', cadence: 3, phase: 2 },
  { line: '10', nomenclature: 'TOILET TISSUE, 2-PLY, 6 RL', ui: 'PK', qty: 1, cls: 'PAP', cadence: 1, phase: 0 },
  { line: '11', nomenclature: 'PAPER TOWEL, 2 RL', ui: 'PK', qty: 1, cls: 'PAP', cadence: 2, phase: 1 },
  { line: '12', nomenclature: 'FACIAL TISSUE, 100 CT', ui: 'BX', qty: 1, cls: 'PAP', cadence: 2, phase: 0 },
  { line: '13', nomenclature: 'UNDERWEAR, COTTON, BLACK', ui: 'PK', qty: 2, cls: 'TEX', cadence: 3, phase: 1 },
  { line: '14', nomenclature: 'SOCKS, CREW, BLACK', ui: 'PR', qty: 3, cls: 'TEX', cadence: 3, phase: 2 },
  { line: '15', nomenclature: 'T-SHIRT, CREW, BLACK, 180 GSM', ui: 'EA', qty: 1, cls: 'TEX', cadence: 6, phase: 0 },
  { line: '16', nomenclature: 'TOWEL, HAND, WHITE', ui: 'EA', qty: 1, cls: 'TEX', cadence: 6, phase: 3 },
  { line: '17', nomenclature: 'DISH SOAP, CONCENTRATE, 500 ML', ui: 'BT', qty: 1, cls: 'HSE', cadence: 2, phase: 1 },
  { line: '18', nomenclature: 'SPONGE, CELLULOSE', ui: 'EA', qty: 3, cls: 'HSE', cadence: 1, phase: 0 },
  { line: '19', nomenclature: 'LAUNDRY SHEET, 32 CT', ui: 'PK', qty: 1, cls: 'HSE', cadence: 2, phase: 0 },
  { line: '20', nomenclature: 'TRASH BAG, 13 GAL, 20 CT', ui: 'RL', qty: 1, cls: 'HSE', cadence: 2, phase: 1 },
  { line: '21', nomenclature: 'BANDAGE, ADHESIVE, 30 CT', ui: 'BX', qty: 1, cls: 'FLD', cadence: 6, phase: 4 },
  { line: '22', nomenclature: 'BATTERY, AA, ALKALINE, 8 CT', ui: 'PK', qty: 1, cls: 'FLD', cadence: 6, phase: 2 },
  { line: '23', nomenclature: 'NOTEBOOK, FIELD, A5, 48 PG', ui: 'EA', qty: 1, cls: 'FLD', cadence: 6, phase: 5 },
] as const

/** Does line `item` issue in month index `m` (0 = first issue)? */
export function issuesInMonth(item: BasicsItem, m: number): boolean {
  return m >= 0 && m % item.cadence === item.phase % item.cadence
}

/** Lines issued in month index `m`. */
export function loadForMonth(m: number): BasicsItem[] {
  return BASICS_MANIFEST.filter((item) => issuesInMonth(item, m))
}

/** Doctrine. Quartermaster voice. Imperative. Terse. */
export const BASICS_DOCTRINE: readonly string[] = [
  'LOT ISSUES. LOT DOES NOT SELL.',
  'THE MEMBER IS ON STRENGTH. THE RATION ARRIVES ON CADENCE.',
  'ONE LOAD. TWENTY-THREE LINES. NO CHOICE FATIGUE.',
  'UNSCENTED. BLACK. WHITE. NO BRAND ON THE SHELF BUT THE SYSTEM.',
  'THE LEDGER IS PUBLIC. WHAT YOU READ IS WHAT SHIPS.',
  'STAND DOWN AT ANY TIME. THE AI PLAN REMAINS.',
]

/** Membership states. Month 2 builds the transitions. */
export type BasicsState = 'USERSHIP' | 'PENDING' | 'ON_STRENGTH' | 'STEADY_STATE' | 'STOOD_DOWN'

export const BASICS_STATE_LABEL: Record<BasicsState, string> = {
  USERSHIP: 'USERSHIP / AI',
  PENDING: 'PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'STEADY STATE',
  STOOD_DOWN: 'STOOD DOWN',
}

/** Public envelope verdict served by /api/public/basics (no figures). */
export type BasicsEnvelope = {
  ceiling: 'WITHIN' | 'BREACH'
  margin: 'WITHIN' | 'BREACH'
}

export type BasicsPublicPayload = {
  fm: string
  module: string
  revision: string
  priceUsd: number
  billing: string
  doctrine: readonly string[]
  manifest: readonly BasicsItem[]
  envelope: BasicsEnvelope
  phase: 'OPEN TAB'
}
