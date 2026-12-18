/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 · BASIC (RATION) · 23-ITEM LOAD
 *
 * PUBLIC manifest. Nomenclature + quantity + cadence ONLY.
 * COGS is WITHHELD — it lives server-side in src/server/basics/cogs.ts and
 * must never be imported into client code.
 */

export type Cadence = 'MONTHLY' | 'BIMONTHLY' | 'QUARTERLY' | 'SEMIANNUAL'

/** Issue interval in months for each cadence. */
export const CADENCE_INTERVAL: Record<Cadence, number> = {
  MONTHLY: 1,
  BIMONTHLY: 2,
  QUARTERLY: 3,
  SEMIANNUAL: 6,
}

export type RationGroup = 'ORAL' | 'BODY' | 'PAPER' | 'QUARTERS' | 'GARMENT' | 'AID' | 'SUPPLY'

export interface RationItem {
  /** Line number, 01–23. Stable. Never renumber. */
  line: string
  /** Stock number. LOT-<group>-<line>. Stable. */
  nsn: string
  /** Military nomenclature: NOUN, MODIFIER, SPEC. */
  nomenclature: string
  group: RationGroup
  /** Units issued per issue event. */
  qty: number
  /** Unit of issue. */
  ui: 'EA' | 'PK' | 'PR' | 'RL' | 'BX'
  cadence: Cadence
  /**
   * Issue offset in months (0-based) within the cadence interval. Staggers
   * heavy items across months so every single box stays under the landed
   * ceiling — not just the average. Consumed by the Month 3 load engine.
   */
  offset: number
}

export const RATION_PRICE_USD = 100
export const RATION_PLAN_CODE = 'BASIC'

export const DOCTRINE = [
  'LOT issues. LOT does not sell.',
  'One ration. One cadence. One price.',
  'Twenty-three items keep a person in working order.',
  'The ledger below is the whole offer. Nothing is hidden behind it.',
] as const

export const RATION_LOAD: readonly RationItem[] = [
  { line: '01', nsn: 'LOT-ORL-01', nomenclature: 'TOOTHBRUSH, MANUAL, SOFT',          group: 'ORAL',     qty: 1, ui: 'EA', cadence: 'QUARTERLY',  offset: 0 },
  { line: '02', nsn: 'LOT-ORL-02', nomenclature: 'TOOTHPASTE, FLUORIDE, 100ML',       group: 'ORAL',     qty: 1, ui: 'EA', cadence: 'MONTHLY',    offset: 0 },
  { line: '03', nsn: 'LOT-ORL-03', nomenclature: 'FLOSS, DENTAL, WAXED, 50M',         group: 'ORAL',     qty: 1, ui: 'EA', cadence: 'QUARTERLY',  offset: 1 },
  { line: '04', nsn: 'LOT-BDY-04', nomenclature: 'SOAP, BAR, UNSCENTED, 120G',        group: 'BODY',     qty: 2, ui: 'EA', cadence: 'MONTHLY',    offset: 0 },
  { line: '05', nsn: 'LOT-BDY-05', nomenclature: 'SHAMPOO, CONCENTRATE, 250ML',       group: 'BODY',     qty: 1, ui: 'EA', cadence: 'BIMONTHLY',  offset: 0 },
  { line: '06', nsn: 'LOT-BDY-06', nomenclature: 'DEODORANT, STICK, UNSCENTED',       group: 'BODY',     qty: 1, ui: 'EA', cadence: 'BIMONTHLY',  offset: 1 },
  { line: '07', nsn: 'LOT-BDY-07', nomenclature: 'RAZOR, CARTRIDGE, 4-COUNT',         group: 'BODY',     qty: 1, ui: 'PK', cadence: 'QUARTERLY',  offset: 2 },
  { line: '08', nsn: 'LOT-PPR-08', nomenclature: 'TISSUE, TOILET, 2-PLY, 6-ROLL',     group: 'PAPER',    qty: 1, ui: 'PK', cadence: 'MONTHLY',    offset: 0 },
  { line: '09', nsn: 'LOT-PPR-09', nomenclature: 'TISSUE, FACIAL, 80-SHEET',          group: 'PAPER',    qty: 1, ui: 'BX', cadence: 'MONTHLY',    offset: 0 },
  { line: '10', nsn: 'LOT-PPR-10', nomenclature: 'TOWEL, PAPER, 2-ROLL',              group: 'PAPER',    qty: 1, ui: 'PK', cadence: 'MONTHLY',    offset: 0 },
  { line: '11', nsn: 'LOT-QTR-11', nomenclature: 'WIPES, SURFACE, 40-COUNT',          group: 'QUARTERS', qty: 1, ui: 'PK', cadence: 'MONTHLY',    offset: 0 },
  { line: '12', nsn: 'LOT-QTR-12', nomenclature: 'DETERGENT, LAUNDRY, SHEET, 30-CT',  group: 'QUARTERS', qty: 1, ui: 'PK', cadence: 'MONTHLY',    offset: 0 },
  { line: '13', nsn: 'LOT-QTR-13', nomenclature: 'SPONGE, CELLULOSE, 3-COUNT',        group: 'QUARTERS', qty: 1, ui: 'PK', cadence: 'MONTHLY',    offset: 0 },
  { line: '14', nsn: 'LOT-QTR-14', nomenclature: 'BAG, REFUSE, 13GAL, 20-COUNT',      group: 'QUARTERS', qty: 1, ui: 'PK', cadence: 'MONTHLY',    offset: 0 },
  { line: '15', nsn: 'LOT-GAR-15', nomenclature: 'UNDERWEAR, COTTON, BLACK',          group: 'GARMENT',  qty: 2, ui: 'EA', cadence: 'QUARTERLY',  offset: 0 },
  { line: '16', nsn: 'LOT-GAR-16', nomenclature: 'SOCKS, CREW, COTTON, BLACK',        group: 'GARMENT',  qty: 3, ui: 'PR', cadence: 'QUARTERLY',  offset: 1 },
  { line: '17', nsn: 'LOT-GAR-17', nomenclature: 'SHIRT, T, CREW, WHITE',             group: 'GARMENT',  qty: 1, ui: 'EA', cadence: 'QUARTERLY',  offset: 2 },
  { line: '18', nsn: 'LOT-AID-18', nomenclature: 'BANDAGE, ADHESIVE, 30-COUNT',       group: 'AID',      qty: 1, ui: 'BX', cadence: 'SEMIANNUAL', offset: 1 },
  { line: '19', nsn: 'LOT-AID-19', nomenclature: 'ANALGESIC, ACETAMINOPHEN, 50-CT',   group: 'AID',      qty: 1, ui: 'BX', cadence: 'SEMIANNUAL', offset: 4 },
  { line: '20', nsn: 'LOT-AID-20', nomenclature: 'BALM, LIP, STICK',                  group: 'AID',      qty: 1, ui: 'EA', cadence: 'QUARTERLY',  offset: 1 },
  { line: '21', nsn: 'LOT-AID-21', nomenclature: 'SUNSCREEN, SPF30, 100ML',           group: 'AID',      qty: 1, ui: 'EA', cadence: 'QUARTERLY',  offset: 2 },
  { line: '22', nsn: 'LOT-SUP-22', nomenclature: 'BATTERY, AA, ALKALINE, 8-COUNT',    group: 'SUPPLY',   qty: 1, ui: 'PK', cadence: 'SEMIANNUAL', offset: 3 },
  { line: '23', nsn: 'LOT-SUP-23', nomenclature: 'CARD, MANIFEST, PRINTED',           group: 'SUPPLY',   qty: 1, ui: 'EA', cadence: 'MONTHLY',    offset: 0 },
] as const

/** True when `item` is due in issue month `m` (0-based from first issue). */
export function isDue(item: RationItem, m: number): boolean {
  const interval = CADENCE_INTERVAL[item.cadence]
  return m % interval === item.offset % interval
}

/** Items issued in month `m` (0-based from first issue). */
export function loadForMonth(m: number): RationItem[] {
  return RATION_LOAD.filter((i) => isDue(i, m))
}
