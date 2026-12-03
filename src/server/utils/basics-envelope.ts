/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// ============================================================================
// LOT-FM-001 — BASIC ENVELOPE (SERVER ONLY · COGS WITHHELD FROM PUBLIC)
//
// Unit costs below are PLANNING ESTIMATES (Month 1). They are NOT supplier
// quotes. Month 3 replaces each line with a confirmed quote and flips
// `source` to 'QUOTE'. The ceiling is enforced on the PEAK issue, not the
// average: no single box may land above USD 40.
// ============================================================================

import {
  BASIC_MANIFEST,
  BASIC_PRICE_USD,
  BASIC_COGS_CEILING_USD,
  BASIC_MARGIN_FLOOR_PCT,
  basicLoadForIssue,
} from '#shared/constants/basics'

export type CostSource = 'ESTIMATE' | 'QUOTE'

/** Landed unit cost per SEQ, USD (per unit, multiplied by qty). */
export const BASIC_UNIT_COST: Record<string, { usd: number; source: CostSource }> = {
  '01': { usd: 1.6, source: 'ESTIMATE' },
  '02': { usd: 3.5, source: 'ESTIMATE' },
  '03': { usd: 4.0, source: 'ESTIMATE' },
  '04': { usd: 1.1, source: 'ESTIMATE' },
  '05': { usd: 2.8, source: 'ESTIMATE' },
  '06': { usd: 2.2, source: 'ESTIMATE' },
  '07': { usd: 1.5, source: 'ESTIMATE' },
  '08': { usd: 0.9, source: 'ESTIMATE' },
  '09': { usd: 1.8, source: 'ESTIMATE' },
  '10': { usd: 3.5, source: 'ESTIMATE' },
  '11': { usd: 1.2, source: 'ESTIMATE' },
  '12': { usd: 1.5, source: 'ESTIMATE' },
  '13': { usd: 0.7, source: 'ESTIMATE' },
  '14': { usd: 1.4, source: 'ESTIMATE' },
  '15': { usd: 0.9, source: 'ESTIMATE' },
  '16': { usd: 1.8, source: 'ESTIMATE' },
  '17': { usd: 0.3, source: 'ESTIMATE' },
  '18': { usd: 3.0, source: 'ESTIMATE' },
  '19': { usd: 0.4, source: 'ESTIMATE' },
  '20': { usd: 0.55, source: 'ESTIMATE' },
  '21': { usd: 0.3, source: 'ESTIMATE' },
  '22': { usd: 2.0, source: 'ESTIMATE' },
  '23': { usd: 0.9, source: 'ESTIMATE' },
}

/** Per-box fixed costs, USD. Postage = USPS Ground Advantage, ~1–2 lb, mid-zone. */
export const BASIC_FIXED_COST = {
  box: 0.9,
  manifestCard: 0.25,
  pickPack: 2.0,
  postage: 8.5,
}

const round2 = (n: number) => Math.round(n * 100) / 100

const fixedPerIssue = () =>
  Object.values(BASIC_FIXED_COST).reduce((a, b) => a + b, 0)

export function issueLandedCost(issueNumber: number): number {
  const goods = basicLoadForIssue(issueNumber).reduce((sum, item) => {
    const c = BASIC_UNIT_COST[item.seq]
    if (!c) throw new Error(`BASIC ENVELOPE: NO COST LINE FOR SEQ ${item.seq}`)
    return sum + c.usd * item.qty
  }, 0)
  return round2(goods + fixedPerIssue())
}

export type BasicEnvelopeReport = {
  priceUsd: number
  ceilingUsd: number
  marginFloorPct: number
  issueCosts: number[] // issues 1..12
  peakUsd: number
  averageUsd: number
  peakMarginPct: number
  averageMarginPct: number
  withinCeiling: boolean
  marginHolds: boolean
  estimateLines: number
  quoteLines: number
}

/** Full 12-issue envelope. A 12-issue window covers every cadence (1, 3, 6). */
export function basicEnvelope(): BasicEnvelopeReport {
  const issueCosts = Array.from({ length: 12 }, (_, i) => issueLandedCost(i + 1))
  const peakUsd = Math.max(...issueCosts)
  const averageUsd = round2(issueCosts.reduce((a, b) => a + b, 0) / issueCosts.length)
  const margin = (cost: number) => round2(((BASIC_PRICE_USD - cost) / BASIC_PRICE_USD) * 100)
  const sources = BASIC_MANIFEST.map((i) => BASIC_UNIT_COST[i.seq]?.source)
  return {
    priceUsd: BASIC_PRICE_USD,
    ceilingUsd: BASIC_COGS_CEILING_USD,
    marginFloorPct: BASIC_MARGIN_FLOOR_PCT,
    issueCosts,
    peakUsd,
    averageUsd,
    peakMarginPct: margin(peakUsd),
    averageMarginPct: margin(averageUsd),
    withinCeiling: peakUsd <= BASIC_COGS_CEILING_USD,
    marginHolds: margin(peakUsd) >= BASIC_MARGIN_FLOOR_PCT,
    estimateLines: sources.filter((s) => s === 'ESTIMATE').length,
    quoteLines: sources.filter((s) => s === 'QUOTE').length,
  }
}

/** What the public may see: verdicts and basis, never figures. */
export function basicEnvelopePublic() {
  const e = basicEnvelope()
  return {
    withinCeiling: e.withinCeiling,
    marginHolds: e.marginHolds,
    basis: e.quoteLines === BASIC_MANIFEST.length ? 'SUPPLIER QUOTES' : 'PLANNING ESTIMATES',
  }
}
