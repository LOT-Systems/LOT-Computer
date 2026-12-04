/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 · MODULE: BASIC (RATION)
 *
 * PUBLIC manifest. Ships to the client bundle — nomenclature and cadence ONLY.
 * Unit cost (COGS) is withheld and lives server-side in
 * src/server/basics/cogs.ts. Never import cost data into this file.
 */

/** Months between issues. 1 = every issue, 3 = quarterly, 6 = semiannual. */
export type BasicsCadence = 1 | 3 | 6

export type BasicsItem = {
  /** Stock number. Stable forever; COGS table keys off it. */
  sn: string
  /** Nomenclature, noun-first, military register. */
  nomenclature: string
  qty: number
  /** Unit of issue. */
  ui: 'EA' | 'PR' | 'PK' | 'BX' | 'TB' | 'BT'
  cadence: BasicsCadence
  /** Offset month (0-based) of first issue within the cadence cycle. */
  phase: number
  /** Ledger section. */
  section: 'WEAR' | 'HYGIENE' | 'PROTECT' | 'SUSTAIN' | 'FIELD'
}

export const BASICS_PRICE_USD = 100
export const BASICS_COGS_CEILING_USD = 40
export const BASICS_MARGIN_FLOOR = 0.6

export const BASICS_DOCTRINE: string[] = [
  'LOT issues the basics. You stop shopping for them.',
  'One box. Every month. Same manifest. No choices to make.',
  'Items are stocked, not sold. You are carried on strength.',
  'Quality is fixed. Cadence is fixed. Price is fixed.',
  'Stand down at any time. AI Usership is retained.',
]

export const BASICS_TERMS: Array<[string, string]> = [
  ['PRICE', 'USD 100 / MONTH, ADDITIVE TO USERSHIP'],
  ['LOAD', '23 LINE ITEMS, ISSUED ON CADENCE'],
  ['ISSUE', 'MONTHLY, ONE BOX, US DOMESTIC'],
  ['TERM', 'NONE. STAND DOWN ANY MONTH'],
  ['RETAIN', 'AI USERSHIP CONTINUES ON STAND DOWN'],
]

/** CAD codes used in the ledger column. */
export const BASICS_CADENCE_LABEL: Record<BasicsCadence, string> = {
  1: 'MO',
  3: 'QTR',
  6: 'SEMI',
}

export const BASICS_MANIFEST: BasicsItem[] = [
  // WEAR
  { sn: 'LOT-B01', nomenclature: 'SOCKS, CREW, COTTON, BLACK',        qty: 2, ui: 'PR', cadence: 1, phase: 0, section: 'WEAR' },
  { sn: 'LOT-B02', nomenclature: 'BRIEFS, COTTON, BLACK',             qty: 3, ui: 'EA', cadence: 3, phase: 0, section: 'WEAR' },
  { sn: 'LOT-B03', nomenclature: 'SHIRT, T, COTTON, WHITE',           qty: 1, ui: 'EA', cadence: 3, phase: 1, section: 'WEAR' },
  // HYGIENE
  { sn: 'LOT-B04', nomenclature: 'TOOTHBRUSH, MANUAL, SOFT',          qty: 1, ui: 'EA', cadence: 3, phase: 2, section: 'HYGIENE' },
  { sn: 'LOT-B05', nomenclature: 'TOOTHPASTE, FLUORIDE, 100ML',       qty: 1, ui: 'TB', cadence: 1, phase: 0, section: 'HYGIENE' },
  { sn: 'LOT-B06', nomenclature: 'FLOSS, DENTAL, WAXED, 50M',         qty: 1, ui: 'EA', cadence: 3, phase: 1, section: 'HYGIENE' },
  { sn: 'LOT-B07', nomenclature: 'SOAP, BAR, UNSCENTED',              qty: 2, ui: 'EA', cadence: 1, phase: 0, section: 'HYGIENE' },
  { sn: 'LOT-B08', nomenclature: 'SHAMPOO, UNSCENTED, 250ML',         qty: 1, ui: 'BT', cadence: 1, phase: 0, section: 'HYGIENE' },
  { sn: 'LOT-B09', nomenclature: 'DEODORANT, STICK, UNSCENTED',       qty: 1, ui: 'EA', cadence: 1, phase: 0, section: 'HYGIENE' },
  { sn: 'LOT-B10', nomenclature: 'RAZOR, CARTRIDGE, 5-BLADE',         qty: 2, ui: 'EA', cadence: 1, phase: 0, section: 'HYGIENE' },
  { sn: 'LOT-B11', nomenclature: 'TISSUE, FACIAL, POCKET',            qty: 1, ui: 'PK', cadence: 1, phase: 0, section: 'HYGIENE' },
  // PROTECT
  { sn: 'LOT-B12', nomenclature: 'SUNSCREEN, SPF 30, 100ML',          qty: 1, ui: 'TB', cadence: 3, phase: 2, section: 'PROTECT' },
  { sn: 'LOT-B13', nomenclature: 'BALM, LIP, SPF 15',                 qty: 1, ui: 'EA', cadence: 3, phase: 0, section: 'PROTECT' },
  { sn: 'LOT-B14', nomenclature: 'CREAM, HAND, 75ML',                 qty: 1, ui: 'TB', cadence: 3, phase: 2, section: 'PROTECT' },
  { sn: 'LOT-B15', nomenclature: 'BANDAGE, ADHESIVE, ASSORTED, 20',   qty: 1, ui: 'BX', cadence: 3, phase: 2, section: 'PROTECT' },
  { sn: 'LOT-B16', nomenclature: 'EARPLUGS, FOAM, 5 PR',              qty: 1, ui: 'PK', cadence: 3, phase: 1, section: 'PROTECT' },
  // SUSTAIN
  { sn: 'LOT-B17', nomenclature: 'COFFEE, GROUND, MEDIUM, 340G',      qty: 1, ui: 'BX', cadence: 1, phase: 0, section: 'SUSTAIN' },
  { sn: 'LOT-B18', nomenclature: 'TEA, BLACK, BAGGED, 25',            qty: 1, ui: 'BX', cadence: 1, phase: 0, section: 'SUSTAIN' },
  { sn: 'LOT-B19', nomenclature: 'ELECTROLYTE, TABLET, 10',           qty: 1, ui: 'TB', cadence: 1, phase: 0, section: 'SUSTAIN' },
  { sn: 'LOT-B20', nomenclature: 'MULTIVITAMIN, DAILY, 30',           qty: 1, ui: 'BT', cadence: 1, phase: 0, section: 'SUSTAIN' },
  // FIELD
  { sn: 'LOT-B21', nomenclature: 'BATTERY, AA, ALKALINE, 4',          qty: 1, ui: 'PK', cadence: 3, phase: 1, section: 'FIELD' },
  { sn: 'LOT-B22', nomenclature: 'CLIPPER, NAIL, STEEL',              qty: 1, ui: 'EA', cadence: 6, phase: 4, section: 'FIELD' },
  { sn: 'LOT-B23', nomenclature: 'CARD, MANIFEST, PRINTED',           qty: 1, ui: 'EA', cadence: 1, phase: 0, section: 'FIELD' },
]

/** True when the item issues in 0-based issue month `n`. */
export const issuesInMonth = (item: BasicsItem, n: number): boolean =>
  n >= item.phase && (n - item.phase) % item.cadence === 0

/** The load for 0-based issue month `n` (month 0 = first box). */
export const loadForMonth = (n: number): BasicsItem[] =>
  BASICS_MANIFEST.filter((item) => issuesInMonth(item, n))
