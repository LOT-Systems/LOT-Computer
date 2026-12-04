/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT-FM-001 · BASIC (RATION) · COGS — SERVER ONLY. WITHHELD FROM PUBLIC.
 *
 * Unit costs are planning ESTIMATES (wholesale, case-lot) pending supplier
 * quotes (Month 3). Every figure marked `quoted: false` must be replaced by
 * a confirmed quote before first dispatch.
 */

import {
  BASICS_MANIFEST,
  BASICS_PRICE_USD,
  BASICS_COGS_CEILING_USD,
  BASICS_MARGIN_FLOOR,
  loadForMonth,
} from '#shared/constants/basics'

export type UnitCost = { usd: number; quoted: boolean }

export const BASICS_UNIT_COST: Record<string, UnitCost> = {
  'LOT-B01': { usd: 1.6, quoted: false },
  'LOT-B02': { usd: 2.5, quoted: false },
  'LOT-B03': { usd: 3.5, quoted: false },
  'LOT-B04': { usd: 0.6, quoted: false },
  'LOT-B05': { usd: 1.4, quoted: false },
  'LOT-B06': { usd: 0.8, quoted: false },
  'LOT-B07': { usd: 0.9, quoted: false },
  'LOT-B08': { usd: 2.2, quoted: false },
  'LOT-B09': { usd: 1.8, quoted: false },
  'LOT-B10': { usd: 0.7, quoted: false },
  'LOT-B11': { usd: 0.9, quoted: false },
  'LOT-B12': { usd: 2.4, quoted: false },
  'LOT-B13': { usd: 0.6, quoted: false },
  'LOT-B14': { usd: 1.5, quoted: false },
  'LOT-B15': { usd: 0.9, quoted: false },
  'LOT-B16': { usd: 0.7, quoted: false },
  'LOT-B17': { usd: 4.2, quoted: false },
  'LOT-B18': { usd: 1.2, quoted: false },
  'LOT-B19': { usd: 1.8, quoted: false },
  'LOT-B20': { usd: 1.6, quoted: false },
  'LOT-B21': { usd: 2.0, quoted: false },
  'LOT-B22': { usd: 0.8, quoted: false },
  'LOT-B23': { usd: 0.15, quoted: false },
}

/** Per-box overhead: corrugate + void fill + pick/pack labour. */
export const BASICS_PACK_USD = 1.2
/** Domestic ground freight, ≤ 5 lb zone-blended estimate. */
export const BASICS_FREIGHT_USD = 7.5
/** Card processing on USD 100 (2.9% + 0.30). Opex — reported, not landed. */
export const BASICS_PAYMENT_USD = 3.2

const round2 = (n: number) => Math.round(n * 100) / 100

export const landedForMonth = (n: number): number => {
  const goods = loadForMonth(n).reduce((sum, item) => {
    const c = BASICS_UNIT_COST[item.sn]
    if (!c) throw new Error(`COGS missing for ${item.sn}`)
    return sum + c.usd * item.qty
  }, 0)
  return round2(goods + BASICS_PACK_USD + BASICS_FREIGHT_USD)
}

export type EnvelopeReport = {
  months: number[]
  peak: number
  mean: number
  ceiling: number
  marginAtPeak: number
  marginAtMean: number
  /** Net of payment processing, at peak. */
  netAtPeak: number
  quoted: number
  total: number
  withinEnvelope: boolean
}

/**
 * Landed = goods + pack + freight. Gross margin = (price - landed) / price.
 * Evaluate the envelope over a full 12-month cycle in steady state. */
export const envelope = (): EnvelopeReport => {
  const months = Array.from({ length: 12 }, (_, i) => landedForMonth(i + 6))
  const peak = Math.max(...months)
  const mean = round2(months.reduce((a, b) => a + b, 0) / months.length)
  const margin = (cost: number) => round2((BASICS_PRICE_USD - cost) / BASICS_PRICE_USD)
  const quoted = BASICS_MANIFEST.filter((i) => BASICS_UNIT_COST[i.sn]?.quoted).length
  return {
    months,
    peak,
    mean,
    ceiling: BASICS_COGS_CEILING_USD,
    marginAtPeak: margin(peak),
    marginAtMean: margin(mean),
    netAtPeak: round2(BASICS_PRICE_USD - peak - BASICS_PAYMENT_USD),
    quoted,
    total: BASICS_MANIFEST.length,
    withinEnvelope:
      peak <= BASICS_COGS_CEILING_USD && margin(peak) >= BASICS_MARGIN_FLOOR,
  }
}
