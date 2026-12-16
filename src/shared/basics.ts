/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// =============================================================================
// LOT-FM-001 — BASIC (RATION) MODULE — SHARED DOCTRINE
// Public half of the module. Safe to ship to the client.
// COGS is WITHHELD: it lives server-side only (src/server/utils/basics-cogs.ts).
// =============================================================================

export const BASICS_FM = 'LOT-FM-001'
export const BASICS_PRICE_USD = 100
export const BASICS_COGS_CEILING_USD = 40
export const BASICS_MARGIN_FLOOR_PCT = 60

export type RationCadence = 'MONTHLY' | 'QUARTERLY' | 'SEMI-ANNUAL' | 'ANNUAL'

/** Issue interval in months for each cadence. */
export const CADENCE_INTERVAL: Record<RationCadence, number> = {
  MONTHLY: 1,
  QUARTERLY: 3,
  'SEMI-ANNUAL': 6,
  ANNUAL: 12,
}

export type RationClass = 'HYGIENE' | 'MEDICAL' | 'SUSTENANCE' | 'OPERATIONAL'

export type RationItem = {
  /** Two-digit line number. Stable — never renumber. */
  seq: string
  /** Nomenclature: NOUN, MODIFIER, MODIFIER. */
  nomenclature: string
  qty: number
  unit: string
  cadence: RationCadence
  cls: RationClass
}

// 23-ITEM CIVILIAN RATION LOAD. Order is the issue order on the manifest card.
export const RATION_LOAD: readonly RationItem[] = [
  { seq: '01', nomenclature: 'SOAP, CASTILE, UNSCENTED',      qty: 1, unit: '4 OZ BAR',  cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '02', nomenclature: 'SHAMPOO, LIQUID, UNSCENTED',    qty: 1, unit: '2 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '03', nomenclature: 'CONDITIONER, LIGHT',            qty: 1, unit: '2 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '04', nomenclature: 'BODY WASH, FOAMING',            qty: 1, unit: '2 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '05', nomenclature: 'TOOTHPASTE, FLUORIDE',          qty: 1, unit: '1 OZ TUBE', cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '06', nomenclature: 'FLOSS, DENTAL, WAXED',          qty: 1, unit: '30 YD',     cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '07', nomenclature: 'TOOTHBRUSH, MANUAL, SOFT',      qty: 1, unit: 'EA',        cadence: 'QUARTERLY',   cls: 'HYGIENE' },
  { seq: '08', nomenclature: 'DEODORANT, SOLID, UNSCENTED',   qty: 1, unit: '1 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '09', nomenclature: 'LIP BALM, SPF 15',              qty: 1, unit: 'EA',        cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '10', nomenclature: 'MOISTURIZER, FRAGRANCE-FREE',   qty: 1, unit: '1 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '11', nomenclature: 'SUNSCREEN, MINERAL, SPF 50',    qty: 1, unit: '1 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '12', nomenclature: 'SANITIZER, HAND, 70% ETHANOL',  qty: 1, unit: '2 OZ',      cadence: 'MONTHLY',     cls: 'HYGIENE' },
  { seq: '13', nomenclature: 'CLIPPERS, NAIL, STAINLESS',     qty: 1, unit: 'EA',        cadence: 'SEMI-ANNUAL', cls: 'HYGIENE' },
  { seq: '14', nomenclature: 'BANDAGE, ADHESIVE, ASSORTED',   qty: 1, unit: '10 CT',     cadence: 'QUARTERLY',   cls: 'MEDICAL' },
  { seq: '15', nomenclature: 'VITAMIN C, 500 MG, TABLET',     qty: 1, unit: '30 CT',     cadence: 'MONTHLY',     cls: 'MEDICAL' },
  { seq: '16', nomenclature: 'MULTIVITAMIN, DAILY, TABLET',   qty: 1, unit: '30 CT',     cadence: 'MONTHLY',     cls: 'MEDICAL' },
  { seq: '17', nomenclature: 'MELATONIN, 3 MG, TABLET',       qty: 1, unit: '30 CT',     cadence: 'MONTHLY',     cls: 'MEDICAL' },
  { seq: '18', nomenclature: 'ELECTROLYTE, POWDER, SACHET',   qty: 4, unit: 'EA',        cadence: 'MONTHLY',     cls: 'MEDICAL' },
  { seq: '19', nomenclature: 'BAR, PROTEIN, ASSORTED',        qty: 2, unit: 'EA',        cadence: 'MONTHLY',     cls: 'SUSTENANCE' },
  { seq: '20', nomenclature: 'COFFEE, GROUND, DARK ROAST',    qty: 1, unit: '3 OZ',      cadence: 'MONTHLY',     cls: 'SUSTENANCE' },
  { seq: '21', nomenclature: 'TEA, BAGGED, ASSORTED',         qty: 1, unit: '10 CT',     cadence: 'MONTHLY',     cls: 'SUSTENANCE' },
  { seq: '22', nomenclature: 'NOTECARD, RULED',               qty: 1, unit: '50 SH PAD', cadence: 'QUARTERLY',   cls: 'OPERATIONAL' },
  { seq: '23', nomenclature: 'PEN, BALLPOINT, BLACK',         qty: 2, unit: 'EA',        cadence: 'QUARTERLY',   cls: 'OPERATIONAL' },
] as const

export const DOCTRINE: readonly string[] = [
  'THE RATION IS ISSUED, NOT SOLD.',
  'MEMBERS ON STRENGTH RECEIVE THE LOAD ON CADENCE.',
  'THE LEDGER IS THE MARKETING. NO LAYER BETWEEN PUBLIC AND MANIFEST.',
  'ADDITIVE TO USERSHIP. STAND DOWN DROPS RATION, RETAINS AI.',
]

// -----------------------------------------------------------------------------
// LOAD ENGINE — which lines ship on issue N (1-based).
// An item ships on issue N when (N - 1) is a multiple of its interval.
// Issue 1 is therefore the heaviest issue: every line ships.
// -----------------------------------------------------------------------------

export function isLineDue(item: RationItem, issueNo: number): boolean {
  if (!Number.isInteger(issueNo) || issueNo < 1) return false
  return (issueNo - 1) % CADENCE_INTERVAL[item.cadence] === 0
}

export function loadForIssue(issueNo: number): RationItem[] {
  return RATION_LOAD.filter((item) => isLineDue(item, issueNo))
}

// -----------------------------------------------------------------------------
// UPGRADE STATE MACHINE
//   CIVILIAN      — no Usership. Read-only Open Tab.
//   USERSHIP      — AI plan only. May UPGRADE.
//   PENDING       — upgrade requested, roster intake open.
//   ON_STRENGTH   — roster confirmed, billing live, awaiting first issue.
//   STEADY_STATE  — first issue delivered, ration on cadence.
// STAND_DOWN from any ration state returns to USERSHIP (AI retained).
// -----------------------------------------------------------------------------

export type RationState = 'CIVILIAN' | 'USERSHIP' | 'PENDING' | 'ON_STRENGTH' | 'STEADY_STATE'

export type RationEvent =
  | 'UPGRADE'
  | 'ROSTER_CONFIRMED'
  | 'FIRST_ISSUE_DELIVERED'
  | 'STAND_DOWN'

const TRANSITIONS: Record<RationState, Partial<Record<RationEvent, RationState>>> = {
  CIVILIAN: {},
  USERSHIP: { UPGRADE: 'PENDING' },
  PENDING: { ROSTER_CONFIRMED: 'ON_STRENGTH', STAND_DOWN: 'USERSHIP' },
  ON_STRENGTH: { FIRST_ISSUE_DELIVERED: 'STEADY_STATE', STAND_DOWN: 'USERSHIP' },
  STEADY_STATE: { STAND_DOWN: 'USERSHIP' },
}

/** Returns the next state, or null when the event is refused in this state. */
export function rationTransition(state: RationState, event: RationEvent): RationState | null {
  return TRANSITIONS[state][event] ?? null
}

export function allowedEvents(state: RationState): RationEvent[] {
  return Object.keys(TRANSITIONS[state]) as RationEvent[]
}

export const STATE_LABEL: Record<RationState, string> = {
  CIVILIAN: 'CIVILIAN',
  USERSHIP: 'USERSHIP / AI',
  PENDING: 'PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'STEADY STATE',
}

/** Public Open Tab payload (served by /api/public/basics). COGS withheld. */
export type BasicsOpenTab = {
  fm: string
  priceUsd: number
  doctrine: readonly string[]
  load: readonly RationItem[]
  envelope: 'WITHIN' | 'BREACH'
  issuedAt: string
}
