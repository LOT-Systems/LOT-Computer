/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// LOT-FM-001 — BASIC (RATION) MODULE
// Shared doctrine: manifest, load engine, UPGRADE state machine.
// Public-safe. COGS is NOT in this file and must never be — it lives
// server-side only (src/server/utils/basics-cogs.ts).

// ─── TERMS ──────────────────────────────────────────────────────────────
export const BASIC_PRICE_USD = 100
export const BASIC_COGS_CEILING_USD = 40
export const BASIC_MARGIN_FLOOR_PCT = 60
export const BASIC_ITEM_COUNT = 23

export const BASIC_DOCTRINE: readonly string[] = [
  'LOT ISSUES. LOT DOES NOT SELL.',
  'ONE RATION. ONE CADENCE. ONE PRICE.',
  'THE LEDGER IS THE MARKETING. NOTHING STANDS BETWEEN YOU AND THE MANIFEST.',
  'ADDITIVE TO USERSHIP. STAND DOWN DROPS THE RATION, RETAINS THE AI.',
  'REPLACE BEFORE FAILURE. NEVER RUN OUT.',
]

// ─── MANIFEST ───────────────────────────────────────────────────────────
// cadence: issued every N months. offset: first issue month (0-based) —
// staggers heavy items so every issue stays under the COGS ceiling.
export type BasicClass = 'HYG' | 'APP' | 'MED' | 'SUS' | 'OPS'
export type BasicCadence = 1 | 2 | 3 | 6 | 12

export type BasicItem = {
  nsn: string // LOT stock number
  nomenclature: string
  qty: number
  ui: string // unit of issue
  cadence: BasicCadence
  offset: number
  cls: BasicClass
  sized?: 'TOP' | 'BOTTOM' | 'SOCK'
}

export const BASIC_CLASS_LABEL: Record<BasicClass, string> = {
  HYG: 'HYGIENE',
  APP: 'APPAREL',
  MED: 'MEDICAL',
  SUS: 'SUSTENANCE',
  OPS: 'OPERATIONAL',
}

export const BASIC_MANIFEST: readonly BasicItem[] = [
  { nsn: 'LOT-01', nomenclature: 'TOOTHBRUSH, MANUAL, SOFT',        qty: 1, ui: 'EA', cadence: 3,  offset: 0, cls: 'HYG' },
  { nsn: 'LOT-02', nomenclature: 'TOOTHPASTE, FLUORIDE, 100ML',     qty: 1, ui: 'TU', cadence: 1,  offset: 0, cls: 'HYG' },
  { nsn: 'LOT-03', nomenclature: 'FLOSS, DENTAL, WAXED, 50M',       qty: 1, ui: 'EA', cadence: 2,  offset: 0, cls: 'HYG' },
  { nsn: 'LOT-04', nomenclature: 'SOAP, BAR, UNSCENTED, 110G',      qty: 1, ui: 'EA', cadence: 1,  offset: 0, cls: 'HYG' },
  { nsn: 'LOT-05', nomenclature: 'SHAMPOO, UNSCENTED, 250ML',       qty: 1, ui: 'BT', cadence: 2,  offset: 0, cls: 'HYG' },
  { nsn: 'LOT-06', nomenclature: 'DEODORANT, STICK, UNSCENTED',     qty: 1, ui: 'EA', cadence: 2,  offset: 1, cls: 'HYG' },
  { nsn: 'LOT-07', nomenclature: 'RAZOR, CARTRIDGE, REFILL',        qty: 2, ui: 'EA', cadence: 1,  offset: 0, cls: 'HYG' },
  { nsn: 'LOT-08', nomenclature: 'LIP BALM, PLAIN',                 qty: 1, ui: 'EA', cadence: 3,  offset: 1, cls: 'HYG' },
  { nsn: 'LOT-09', nomenclature: 'SUNSCREEN, MINERAL, SPF 30',      qty: 1, ui: 'TU', cadence: 3,  offset: 1, cls: 'HYG' },
  { nsn: 'LOT-10', nomenclature: 'HAND CREAM, FRAGRANCE-FREE',      qty: 1, ui: 'TU', cadence: 3,  offset: 2, cls: 'HYG' },
  { nsn: 'LOT-11', nomenclature: 'NAIL CLIPPER, STEEL',             qty: 1, ui: 'EA', cadence: 12, offset: 4, cls: 'HYG' },
  { nsn: 'LOT-12', nomenclature: 'UNDERWEAR, BRIEF, COTTON, BLACK', qty: 1, ui: 'EA', cadence: 1,  offset: 0, cls: 'APP', sized: 'BOTTOM' },
  { nsn: 'LOT-13', nomenclature: 'SOCKS, CREW, COTTON, BLACK',      qty: 1, ui: 'PR', cadence: 1,  offset: 0, cls: 'APP', sized: 'SOCK' },
  { nsn: 'LOT-14', nomenclature: 'T-SHIRT, CREW, COTTON, WHITE',    qty: 1, ui: 'EA', cadence: 3,  offset: 0, cls: 'APP', sized: 'TOP' },
  { nsn: 'LOT-15', nomenclature: 'TOWEL, HAND, COTTON, WHITE',      qty: 1, ui: 'EA', cadence: 6,  offset: 2, cls: 'APP' },
  { nsn: 'LOT-16', nomenclature: 'BANDAGE, ADHESIVE, ASSORTED',     qty: 1, ui: 'BX', cadence: 6,  offset: 4, cls: 'MED' },
  { nsn: 'LOT-17', nomenclature: 'ELECTROLYTE, POWDER, SACHET',     qty: 6, ui: 'EA', cadence: 1,  offset: 0, cls: 'MED' },
  { nsn: 'LOT-18', nomenclature: 'MULTIVITAMIN, TABLET, 30 CT',     qty: 1, ui: 'BT', cadence: 1,  offset: 0, cls: 'MED' },
  { nsn: 'LOT-19', nomenclature: 'COFFEE, GROUND, 250G',            qty: 1, ui: 'BG', cadence: 1,  offset: 0, cls: 'SUS' },
  { nsn: 'LOT-20', nomenclature: 'TEA, BLACK, BAGGED, 25 CT',       qty: 1, ui: 'BX', cadence: 1,  offset: 0, cls: 'SUS' },
  { nsn: 'LOT-21', nomenclature: 'OATS, ROLLED, 1KG',               qty: 1, ui: 'BG', cadence: 2,  offset: 1, cls: 'SUS' },
  { nsn: 'LOT-22', nomenclature: 'PEN, BALLPOINT, BLACK',           qty: 2, ui: 'EA', cadence: 6,  offset: 5, cls: 'OPS' },
  { nsn: 'LOT-23', nomenclature: 'NOTEBOOK, FIELD, RULED, A6',      qty: 1, ui: 'EA', cadence: 3,  offset: 2, cls: 'OPS' },
]

export function cadenceLabel(c: BasicCadence): string {
  if (c === 1) return 'MONTHLY'
  if (c === 12) return 'ANNUAL'
  return `Q${c}MO`
}

// ─── LOAD ENGINE ────────────────────────────────────────────────────────
// Issue numbers are 1-based. Issue 1 = first month on strength.
export function issueLoad(issueNo: number): BasicItem[] {
  if (!Number.isInteger(issueNo) || issueNo < 1) return []
  const m = issueNo - 1
  return BASIC_MANIFEST.filter(
    (it) => m >= it.offset && (m - it.offset) % it.cadence === 0
  )
}

// ─── ROSTER ─────────────────────────────────────────────────────────────
export const BASIC_SIZES = {
  top: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  bottom: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  sock: ['S', 'M', 'L'],
} as const

export type BasicRoster = {
  name: string
  line1: string
  line2?: string
  city: string
  region: string
  postal: string
  country: 'US'
  top: string
  bottom: string
  sock: string
  cadenceStart: string // YYYY-MM — first issue month
}

export function validateRoster(r: Partial<BasicRoster>): string[] {
  const errs: string[] = []
  const req = (k: keyof BasicRoster, label: string) => {
    const v = r[k]
    if (typeof v !== 'string' || !v.trim()) errs.push(`${label} REQUIRED`)
    else if (v.length > 120) errs.push(`${label} TOO LONG`)
  }
  req('name', 'NAME')
  req('line1', 'ADDRESS')
  req('city', 'CITY')
  req('region', 'STATE')
  req('postal', 'ZIP')
  if (r.country !== 'US') errs.push('CONUS ONLY')
  if (r.postal && !/^\d{5}(-\d{4})?$/.test(r.postal)) errs.push('ZIP INVALID')
  if (!BASIC_SIZES.top.includes(r.top as any)) errs.push('TOP SIZE REQUIRED')
  if (!BASIC_SIZES.bottom.includes(r.bottom as any)) errs.push('BOTTOM SIZE REQUIRED')
  if (!BASIC_SIZES.sock.includes(r.sock as any)) errs.push('SOCK SIZE REQUIRED')
  if (!r.cadenceStart || !/^\d{4}-(0[1-9]|1[0-2])$/.test(r.cadenceStart)) {
    errs.push('CADENCE START REQUIRED')
  }
  return errs
}

// ─── UPGRADE STATE MACHINE ──────────────────────────────────────────────
// USERSHIP (AI only) → PENDING → ON_STRENGTH → STEADY_STATE
// STAND_DOWN from any ration state returns to USERSHIP. AI is never touched.
export type BasicState = 'USERSHIP' | 'PENDING' | 'ON_STRENGTH' | 'STEADY_STATE'
export type BasicEvent =
  | 'UPGRADE'
  | 'ROSTER_CONFIRMED'
  | 'FIRST_ISSUE_DELIVERED'
  | 'STAND_DOWN'

const TRANSITIONS: Record<BasicState, Partial<Record<BasicEvent, BasicState>>> = {
  USERSHIP: { UPGRADE: 'PENDING' },
  PENDING: { ROSTER_CONFIRMED: 'ON_STRENGTH', STAND_DOWN: 'USERSHIP' },
  ON_STRENGTH: { FIRST_ISSUE_DELIVERED: 'STEADY_STATE', STAND_DOWN: 'USERSHIP' },
  STEADY_STATE: { STAND_DOWN: 'USERSHIP' },
}

export function nextBasicState(s: BasicState, e: BasicEvent): BasicState | null {
  return TRANSITIONS[s]?.[e] ?? null
}

export const BASIC_STATE_LABEL: Record<BasicState, string> = {
  USERSHIP: 'USERSHIP / AI',
  PENDING: 'PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'STEADY STATE',
}

// ─── ISSUE LOG ──────────────────────────────────────────────────────────
export type BasicIssueStatus = 'SCHEDULED' | 'PACKED' | 'DISPATCHED' | 'DELIVERED' | 'CANCELLED'

export const BASIC_ISSUE_FLOW: BasicIssueStatus[] = [
  'SCHEDULED',
  'PACKED',
  'DISPATCHED',
  'DELIVERED',
]

export type BasicIssue = {
  no: number
  month: string // YYYY-MM
  status: BasicIssueStatus
  nsn: string[]
  tracking?: string | null
  updatedAt: string
}

export type BasicEventRecord = { at: string; event: BasicEvent; from: BasicState; to: BasicState }

export type BasicRecord = {
  state: BasicState
  roster: BasicRoster | null
  issues: BasicIssue[]
  history: BasicEventRecord[]
  billing: 'NONE' | 'PENDING_PROVISION' | 'ACTIVE'
}

export type BasicView = {
  eligible: boolean // holds Usership
  state: BasicState
  roster: BasicRoster | null
  issues: BasicIssue[]
  nextIssue: BasicIssue | null
  billing: BasicRecord['billing']
}

export const EMPTY_BASIC_RECORD: BasicRecord = {
  state: 'USERSHIP',
  roster: null,
  issues: [],
  history: [],
  billing: 'NONE',
}

export function addMonths(ym: string, n: number): string {
  const [y, m] = ym.split('-').map(Number)
  const idx = y * 12 + (m - 1) + n
  return `${Math.floor(idx / 12)}-${String((idx % 12) + 1).padStart(2, '0')}`
}

// Issue number drives the load rotation (continuous across a re-up);
// month is the calendar month the issue ships.
export function scheduleIssue(no: number, month: string, now: string): BasicIssue {
  return {
    no,
    month,
    status: 'SCHEDULED',
    nsn: issueLoad(no).map((i) => i.nsn),
    tracking: null,
    updatedAt: now,
  }
}
