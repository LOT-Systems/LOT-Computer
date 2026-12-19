/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 REV A — CIVILIAN RATION SUBSCRIPTION
 * MODULE: BASIC (RATION)
 *
 * Single source of truth for the 23-item ration load, issue cadence, monthly
 * load table and economic envelope. Consumed by:
 *   - client  : Basics tab (OPEN TAB ledger)
 *   - server  : GET /api/public/basics (COGS withheld)
 *   - scripts : scripts/ration-check.ts (ceiling verification)
 *
 * Internal fields (estCogs) MUST NOT leave the server on public surfaces.
 * Use getPublicLedger() for anything a stranger can read.
 */

export type RationClass = 'CONSUMABLE' | 'DURABLE' | 'BRAND'

export type RationItem = {
  /** 3-digit issue code, e.g. "001" */
  code: string
  nomenclature: string
  class: RationClass
  /** Months of the 12-month cycle (1–12) in which the item issues */
  months: number[]
  /** Cadence as printed in LOT-FM-001 §2.1 */
  cadence: string
  /** Estimated bulk-landed goods cost, USD. INTERNAL. */
  estCogs: number
}

export const RATION_DOC = {
  id: 'LOT-FM-001',
  rev: 'A',
  date: '2026-05-28',
  class: 'UNRESTRICTED // OPEN TAB',
} as const

export const RATION_ENVELOPE = {
  tier: 'BASIC (RATION)',
  priceUsdMonthly: 100,
  targetMarginFloor: 0.6,
  cogsCeilingUsd: 40,
  goodsBudgetUsd: 15,
  fulfillmentUsd: 7,
  packagingUsd: 3,
} as const

const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
const ODD = [1, 3, 5, 7, 9, 11]
const EVEN = [2, 4, 6, 8, 10, 12]

export const RATION_ITEMS: RationItem[] = [
  { code: '001', nomenclature: 'SOCK, COTTON, CREW, 2 PAIR', class: 'CONSUMABLE', months: ALL, cadence: 'MONTHLY', estCogs: 3.0 },
  { code: '002', nomenclature: 'BRIEF, COTTON', class: 'CONSUMABLE', months: ODD, cadence: 'MO 1,3,5,7,9,11', estCogs: 3.5 },
  { code: '003', nomenclature: 'SHIRT, TEE, COTTON, BLACK', class: 'DURABLE', months: [2, 6, 10], cadence: 'MO 2,6,10', estCogs: 5.0 },
  { code: '004', nomenclature: 'BRUSH, TOOTH', class: 'DURABLE', months: [1, 4, 7, 10], cadence: 'MO 1,4,7,10', estCogs: 0.4 },
  { code: '005', nomenclature: 'PASTE, TOOTH, TUBE', class: 'CONSUMABLE', months: ODD, cadence: 'MO 1,3,5,7,9,11', estCogs: 1.2 },
  { code: '006', nomenclature: 'FLOSS, DENTAL', class: 'CONSUMABLE', months: [2, 5, 8, 11], cadence: 'MO 2,5,8,11', estCogs: 0.5 },
  { code: '007', nomenclature: 'SOAP, BAR', class: 'CONSUMABLE', months: ALL, cadence: 'MONTHLY', estCogs: 0.7 },
  { code: '008', nomenclature: 'DEODORANT, STICK', class: 'CONSUMABLE', months: ODD, cadence: 'MO 1,3,5,7,9,11', estCogs: 1.8 },
  { code: '009', nomenclature: 'PAD, COTTON, PACK', class: 'CONSUMABLE', months: EVEN, cadence: 'MO 2,4,6,8,10,12', estCogs: 0.9 },
  { code: '010', nomenclature: 'SWAB, COTTON, BOX', class: 'CONSUMABLE', months: [3, 9], cadence: 'MO 3,9', estCogs: 0.8 },
  { code: '011', nomenclature: 'BLADE, RAZOR, HEAD, 4-PACK', class: 'CONSUMABLE', months: [2, 5, 8, 11], cadence: 'MO 2,5,8,11', estCogs: 2.5 },
  { code: '012', nomenclature: 'HANDLE, RAZOR', class: 'DURABLE', months: [1], cadence: 'MO 1 ONLY', estCogs: 1.5 },
  { code: '013', nomenclature: 'SOAP, SHAVE', class: 'CONSUMABLE', months: [4, 10], cadence: 'MO 4,10', estCogs: 1.8 },
  { code: '014', nomenclature: 'BAR, SHAMPOO', class: 'CONSUMABLE', months: [2, 6, 10], cadence: 'MO 2,6,10', estCogs: 1.5 },
  { code: '015', nomenclature: 'CLIPPER, NAIL', class: 'DURABLE', months: [3], cadence: 'MO 3 ONLY', estCogs: 0.9 },
  { code: '016', nomenclature: 'HANDKERCHIEF, COTTON, BLACK', class: 'DURABLE', months: [4, 8, 12], cadence: 'MO 4,8,12', estCogs: 1.2 },
  { code: '017', nomenclature: 'BALM, LIP', class: 'CONSUMABLE', months: [1, 7], cadence: 'MO 1,7', estCogs: 0.7 },
  { code: '018', nomenclature: 'CREAM, HAND/FACE, TUBE', class: 'CONSUMABLE', months: [5, 11], cadence: 'MO 5,11', estCogs: 1.8 },
  { code: '019', nomenclature: 'STICK, SUN, SPF', class: 'CONSUMABLE', months: [6], cadence: 'MO 6 (SEASONAL)', estCogs: 2.5 },
  { code: '020', nomenclature: 'TOWEL, COTTON/MICROFIBER', class: 'DURABLE', months: [7], cadence: 'MO 7 ONLY', estCogs: 4.0 },
  { code: '021', nomenclature: 'CAP, COTTON / BEANIE', class: 'DURABLE', months: [9], cadence: 'MO 9 (SEASONAL)', estCogs: 3.5 },
  { code: '022', nomenclature: 'BAG, COTTON, REUSABLE', class: 'DURABLE', months: [1, 12], cadence: 'MO 1,12', estCogs: 2.5 },
  { code: '023', nomenclature: 'CARD, MANIFEST, PRINTED', class: 'BRAND', months: ALL, cadence: 'MONTHLY', estCogs: 0.3 },
]

/**
 * Monthly load (LOT-FM-001 §2.3). Authoritative as printed — this is what
 * ships, including the MO 10 backfill (002, 007, 008) and the MO 7/10
 * departures from the §2.1 cadence column. Divergences are reported by
 * getCadenceDivergence() so the quartermaster can reconcile, not silently
 * "fixed" here.
 */
export const RATION_MONTHLY_LOAD: Record<number, string[]> = {
  1: ['001', '002', '004', '005', '007', '008', '012', '017', '022', '023'],
  2: ['001', '003', '006', '007', '009', '011', '014', '016', '023'],
  3: ['001', '002', '005', '007', '008', '010', '015', '023'],
  4: ['001', '003', '004', '007', '009', '013', '016', '023'],
  5: ['001', '002', '005', '006', '007', '008', '011', '018', '023'],
  6: ['001', '003', '007', '009', '014', '019', '023'],
  7: ['001', '002', '004', '005', '007', '008', '017', '020', '023'],
  8: ['001', '003', '006', '007', '009', '011', '016', '023'],
  9: ['001', '002', '005', '007', '008', '010', '021', '023'],
  10: ['001', '003', '004', '005', '013', '014', '023', '002', '007', '008'],
  11: ['001', '002', '005', '006', '007', '008', '011', '018', '023'],
  12: ['001', '007', '009', '016', '022', '023'],
}

export const RATION_DOCTRINE: string[] = [
  'LOT ISSUES. IT DOES NOT SELL.',
  'THE SUBSCRIBER IS ON STRENGTH: CARRIED ON THE ROSTER AND SUPPLIED ACCORDINGLY.',
  'DAILY CONSUMABLES LEAVE YOUR COGNITIVE LOAD. THEY ARRIVE ON A FIXED CADENCE.',
  'YOU CEASE TO DECIDE. THE SYSTEM DECIDES.',
  'MONOCHROME. UNBRANDED AT ITEM LEVEL. LABELED AS EQUIPMENT.',
]

export const RATION_TERMS: Array<{ key: string; value: string }> = [
  { key: 'ISSUE', value: 'ONE BOX PER MONTH. CONTENTS PER MANIFEST.' },
  { key: 'RETURN WHEN SPENT', value: 'SPENT ITEMS ARE REPLACED ON CADENCE. DO NOT REORDER.' },
  { key: 'ON STRENGTH', value: 'ADD-ON TO USERSHIP (AI). AI PLAN PERSISTS BENEATH.' },
  { key: 'STAND DOWN', value: 'ISSUE CEASES AT END OF PAID CYCLE. AI PLAN RETAINED.' },
]

export const RATION_DIRECTIVE = 'ELIMINATE ONE DISTRACTION.'

const byCode = new Map(RATION_ITEMS.map((i) => [i.code, i]))

export const getRationItem = (code: string): RationItem | undefined => byCode.get(code)

/** Normalize any month index (1-based, may exceed 12) to the 1–12 cycle. */
export const cycleMonth = (n: number): number => ((((n - 1) % 12) + 12) % 12) + 1

export const getMonthlyLoad = (month: number): RationItem[] =>
  (RATION_MONTHLY_LOAD[cycleMonth(month)] || [])
    .map((c) => byCode.get(c))
    .filter((x): x is RationItem => !!x)

export type MonthLoadCheck = {
  month: number
  itemCount: number
  goodsUsd: number
  landedUsd: number
  marginPct: number
  withinCeiling: boolean
  aboveMarginFloor: boolean
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** INTERNAL — never expose on a public surface. */
export const checkMonth = (month: number): MonthLoadCheck => {
  const items = getMonthlyLoad(month)
  const goods = round2(items.reduce((s, i) => s + i.estCogs, 0))
  const landed = round2(goods + RATION_ENVELOPE.fulfillmentUsd + RATION_ENVELOPE.packagingUsd)
  const margin = (RATION_ENVELOPE.priceUsdMonthly - landed) / RATION_ENVELOPE.priceUsdMonthly
  return {
    month: cycleMonth(month),
    itemCount: items.length,
    goodsUsd: goods,
    landedUsd: landed,
    marginPct: round2(margin * 100),
    withinCeiling: landed <= RATION_ENVELOPE.cogsCeilingUsd,
    aboveMarginFloor: margin >= RATION_ENVELOPE.targetMarginFloor,
  }
}

/** INTERNAL — full 12-month envelope verification. */
export const checkEnvelope = () => {
  const months = ALL.map(checkMonth)
  const avgGoods = round2(months.reduce((s, m) => s + m.goodsUsd, 0) / 12)
  const worst = months.reduce((a, b) => (b.landedUsd > a.landedUsd ? b : a))
  return {
    months,
    avgGoodsUsd: avgGoods,
    worstMonth: worst.month,
    worstLandedUsd: worst.landedUsd,
    allWithinCeiling: months.every((m) => m.withinCeiling),
    allAboveMarginFloor: months.every((m) => m.aboveMarginFloor),
  }
}

/** Items whose §2.3 load placement diverges from their §2.1 cadence. */
export const getCadenceDivergence = () => {
  const out: Array<{ code: string; month: number; kind: 'EXTRA' | 'MISSING' }> = []
  for (const m of ALL) {
    const load = new Set(RATION_MONTHLY_LOAD[m])
    for (const item of RATION_ITEMS) {
      const scheduled = item.months.includes(m)
      const loaded = load.has(item.code)
      if (loaded && !scheduled) out.push({ code: item.code, month: m, kind: 'EXTRA' })
      if (scheduled && !loaded) out.push({ code: item.code, month: m, kind: 'MISSING' })
    }
  }
  return out
}

export type PublicLedgerItem = Omit<RationItem, 'estCogs'>

export type PublicLedger = {
  doc: typeof RATION_DOC
  tier: string
  priceUsdMonthly: number
  priceLine: string
  doctrine: string[]
  terms: Array<{ key: string; value: string }>
  directive: string
  manifest: PublicLedgerItem[]
}

/** OPEN TAB payload — nomenclature + cadence. COGS, margin, suppliers WITHHELD. */
export const getPublicLedger = (): PublicLedger => ({
  doc: RATION_DOC,
  tier: RATION_ENVELOPE.tier,
  priceUsdMonthly: RATION_ENVELOPE.priceUsdMonthly,
  priceLine: `BASIC — USD ${RATION_ENVELOPE.priceUsdMonthly.toFixed(2)} / MONTH`,
  doctrine: RATION_DOCTRINE,
  terms: RATION_TERMS,
  directive: RATION_DIRECTIVE,
  manifest: RATION_ITEMS.map(({ estCogs: _withheld, ...rest }) => rest),
})
