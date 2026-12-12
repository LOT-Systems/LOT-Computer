/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 — BASIC (RATION) MODULE
 *
 * Public half of the ration doctrine. Everything in this file ships to the
 * client bundle and to /api/public/basics. It carries NOMENCLATURE and
 * CADENCE only. Unit cost (COGS) lives server-side in
 * src/server/utils/basics-cogs.ts and never leaves the server.
 *
 * Issue, do not sell. The ledger is the marketing.
 */

export const BASICS_DOCTRINE_REF = 'LOT-FM-001'
export const BASICS_MODULE = 'BASIC'

/** Monthly subscription price, USD. Additive to Usership (AI). */
export const BASICS_PRICE_USD = 100

/** Hard ceiling on landed cost per issue, USD. Never breached. */
export const BASICS_LANDED_CEILING_USD = 40

/** Minimum gross margin, fraction. 1 - ceiling / price. */
export const BASICS_MIN_MARGIN = 0.6

export const BASICS_DOCTRINE: readonly string[] = [
  'LOT issues. LOT does not sell.',
  'One box. One cadence. Twenty-three items. No catalogue, no cart, no choice paralysis.',
  'The member is placed ON STRENGTH and issued the same load as every other member.',
  'Items replace on a fixed cadence: monthly, every second month, every third month, once a year.',
  'What is issued is published here. Nothing sits between this ledger and the box.',
  'Stand down at any time. The ration stops. Usership (AI) continues.',
]

export type BasicsClass = 'I' | 'II' | 'III' | 'IV' | 'V'

export const BASICS_CLASS_NAMES: Record<BasicsClass, string> = {
  I: 'HYGIENE',
  II: 'GARMENT',
  III: 'HOUSEHOLD',
  IV: 'PROVISION',
  V: 'FIELD',
}

/**
 * Cadence: issued every `every` months, first issued at month-of-strength
 * `offset` (0-based). every=12 means once per year.
 */
export type BasicsCadence = { every: 1 | 2 | 3 | 6 | 12; offset: number }

export type BasicsItem = {
  /** Line number on the manifest, 01–23. */
  no: string
  /** Stock code, LOT-internal. */
  code: string
  cls: BasicsClass
  nomenclature: string
  /** Unit of issue as printed on the manifest. */
  ui: string
  cadence: BasicsCadence
}

export const BASICS_MANIFEST: readonly BasicsItem[] = [
  // CLASS I — HYGIENE
  { no: '01', code: 'B1-0101', cls: 'I', nomenclature: 'TOOTHPASTE, FLUORIDE, 75ML', ui: '1 TU', cadence: { every: 1, offset: 0 } },
  { no: '02', code: 'B1-0102', cls: 'I', nomenclature: 'TOOTHBRUSH, MANUAL, SOFT', ui: '1 EA', cadence: { every: 3, offset: 0 } },
  { no: '03', code: 'B1-0103', cls: 'I', nomenclature: 'FLOSS, WAXED, 50M', ui: '1 EA', cadence: { every: 3, offset: 1 } },
  { no: '04', code: 'B1-0104', cls: 'I', nomenclature: 'SOAP, BAR, UNSCENTED, 110G', ui: '1 BR', cadence: { every: 1, offset: 0 } },
  { no: '05', code: 'B1-0105', cls: 'I', nomenclature: 'SHAMPOO, SOLID BAR, 70G', ui: '1 BR', cadence: { every: 2, offset: 0 } },
  { no: '06', code: 'B1-0106', cls: 'I', nomenclature: 'DEODORANT, ALUMINUM-FREE', ui: '1 EA', cadence: { every: 2, offset: 1 } },
  { no: '07', code: 'B1-0107', cls: 'I', nomenclature: 'RAZOR, DISPOSABLE, 3-BLADE', ui: '2 EA', cadence: { every: 2, offset: 0 } },
  { no: '08', code: 'B1-0108', cls: 'I', nomenclature: 'BALM, LIP, UNSCENTED', ui: '1 EA', cadence: { every: 3, offset: 2 } },
  { no: '09', code: 'B1-0109', cls: 'I', nomenclature: 'SUNSCREEN, SPF 30, 50ML', ui: '1 TU', cadence: { every: 6, offset: 4 } },
  { no: '10', code: 'B1-0110', cls: 'I', nomenclature: 'CLIPPER, NAIL, STEEL', ui: '1 EA', cadence: { every: 12, offset: 0 } },
  // CLASS II — GARMENT
  { no: '11', code: 'B2-0201', cls: 'II', nomenclature: 'UNDERWEAR, COTTON, BLACK', ui: '2 PR', cadence: { every: 3, offset: 1 } },
  { no: '12', code: 'B2-0202', cls: 'II', nomenclature: 'SOCKS, CREW, COTTON, BLACK', ui: '3 PR', cadence: { every: 3, offset: 2 } },
  { no: '13', code: 'B2-0203', cls: 'II', nomenclature: 'T-SHIRT, HEAVYWEIGHT, WHITE', ui: '1 EA', cadence: { every: 6, offset: 3 } },
  // CLASS III — HOUSEHOLD
  { no: '14', code: 'B3-0301', cls: 'III', nomenclature: 'TISSUE, POCKET, 10-PACK', ui: '1 PK', cadence: { every: 1, offset: 0 } },
  { no: '15', code: 'B3-0302', cls: 'III', nomenclature: 'SPONGE, DISH, CELLULOSE', ui: '2 EA', cadence: { every: 2, offset: 1 } },
  { no: '16', code: 'B3-0303', cls: 'III', nomenclature: 'DETERGENT, LAUNDRY, SHEET', ui: '30 SH', cadence: { every: 2, offset: 1 } },
  { no: '17', code: 'B3-0304', cls: 'III', nomenclature: 'BAG, TRASH, 13GAL', ui: '20 EA', cadence: { every: 3, offset: 0 } },
  // CLASS IV — PROVISION
  { no: '18', code: 'B4-0401', cls: 'IV', nomenclature: 'OATS, ROLLED, 1KG', ui: '1 BG', cadence: { every: 1, offset: 0 } },
  { no: '19', code: 'B4-0402', cls: 'IV', nomenclature: 'TEA, BLACK, 20 BAG', ui: '1 BX', cadence: { every: 1, offset: 0 } },
  { no: '20', code: 'B4-0403', cls: 'IV', nomenclature: 'ELECTROLYTE, SACHET, UNFLAVORED', ui: '10 EA', cadence: { every: 1, offset: 0 } },
  { no: '21', code: 'B4-0404', cls: 'IV', nomenclature: 'NUTS, MIXED, UNSALTED, 300G', ui: '1 BG', cadence: { every: 1, offset: 0 } },
  // CLASS V — FIELD
  { no: '22', code: 'B5-0501', cls: 'V', nomenclature: 'BATTERY, AA, ALKALINE', ui: '4 EA', cadence: { every: 3, offset: 2 } },
  { no: '23', code: 'B5-0502', cls: 'V', nomenclature: 'CARD, MANIFEST, PRINTED', ui: '1 EA', cadence: { every: 1, offset: 0 } },
]

export const formatCadence = (c: BasicsCadence): string => {
  switch (c.every) {
    case 1:
      return 'MONTHLY'
    case 2:
      return 'EVERY 2 MO'
    case 3:
      return 'EVERY 3 MO'
    case 6:
      return 'EVERY 6 MO'
    case 12:
      return 'ANNUAL'
  }
}

/** True when the item is in the load for month-of-strength `m` (0-based). */
export const isIssuedInMonth = (item: BasicsItem, m: number): boolean =>
  m >= item.cadence.offset && (m - item.cadence.offset) % item.cadence.every === 0

/** The load for month-of-strength `m` (0-based). */
export const loadForMonth = (m: number): BasicsItem[] =>
  BASICS_MANIFEST.filter((item) => isIssuedInMonth(item, m))

/**
 * Upgrade path states (LOT-FM-001 §4). Month 1 renders them; Month 2 wires
 * the transitions.
 */
export type BasicsStrength = 'USERSHIP_AI' | 'PENDING' | 'ON_STRENGTH' | 'STEADY_STATE' | 'STOOD_DOWN'

export const BASICS_STRENGTH_LABEL: Record<BasicsStrength, string> = {
  USERSHIP_AI: 'USERSHIP/AI',
  PENDING: 'PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'STEADY STATE',
  STOOD_DOWN: 'STOOD DOWN',
}

/** Public ledger payload. No cost fields — by construction. */
export type BasicsPublicLedger = {
  ref: string
  module: string
  priceUsd: number
  doctrine: readonly string[]
  items: Array<Pick<BasicsItem, 'no' | 'code' | 'cls' | 'nomenclature' | 'ui'> & { cadence: string }>
}

export const getBasicsPublicLedger = (): BasicsPublicLedger => ({
  ref: BASICS_DOCTRINE_REF,
  module: BASICS_MODULE,
  priceUsd: BASICS_PRICE_USD,
  doctrine: BASICS_DOCTRINE,
  items: BASICS_MANIFEST.map(({ no, code, cls, nomenclature, ui, cadence }) => ({
    no,
    code,
    cls,
    nomenclature,
    ui,
    cadence: formatCadence(cadence),
  })),
})
