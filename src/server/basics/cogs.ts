/**
 * LOT SYSTEMS CORPORATION
 * LOT-FM-001 / BASIC — COGS (SERVER ONLY, WITHHELD FROM PUBLIC LEDGER)
 *
 * STATUS: ESTIMATE. Unit costs are the LOT-FM-001 REV A §2.1 conservative
 * bulk-landed estimates, not supplier quotes. Replace each with a quoted value and flip COGS_STATUS to
 * 'QUOTED' only when all 23 lines are quoted. The envelope gate runs on these.
 * Never import this file from src/client or src/shared.
 */
import { RATION_MANIFEST, issueLoad, SCHEDULE_HORIZON } from '#shared/basics/manifest'
import { BASIC_PRICE_CENTS, COGS_CEILING_CENTS, MARGIN_FLOOR } from '#shared/basics/engine'
import { QUOTES, liveQuote, type Quote } from '#server/basics/quotes'

export type CogsStatus = 'ESTIMATE' | 'QUOTED'

/** QUOTED only when every one of the 23 lines holds a live supplier quote. */
export const cogsStatus = (now: Date = new Date(), quotes: Record<string, Quote> = QUOTES): CogsStatus =>
  RATION_MANIFEST.every((i) => liveQuote(i.line, now, quotes)) ? 'QUOTED' : 'ESTIMATE'
export const COGS_STATUS: CogsStatus = cogsStatus()

/** Lines still running on an estimate (no live quote). */
export const unquotedLines = (now: Date = new Date(), quotes: Record<string, Quote> = QUOTES): string[] =>
  RATION_MANIFEST.filter((i) => !liveQuote(i.line, now, quotes)).map((i) => i.line)

/** LOT-FM-001 REV A §2.1 EST COGS, USD cents (bulk-landed goods at the dock). Estimates until quoted. */
export const UNIT_COGS_CENTS: Record<string, number> = {
  '001': 300, '002': 350, '003': 500, '004': 40, '005': 120, '006': 50, '007': 70, '008': 180,
  '009': 90, '010': 80, '011': 250, '012': 150, '013': 180, '014': 150, '015': 90, '016': 120,
  '017': 70, '018': 180, '019': 250, '020': 400, '021': 350, '022': 250, '023': 30,
}

/** §1.2 FULFILLMENT ~USD 7.00 / SHIPMENT. */
export const FULFILLMENT_CENTS = 700
/** §1.2 PACKAGING ~USD 3.00 / SHIPMENT. */
export const PACKAGING_CENTS = 300
/** Fulfillment + packaging per issue (landed = goods + this). */
export const PACK_FREIGHT_CENTS = FULFILLMENT_CENTS + PACKAGING_CENTS
/** Payment processing assumption: 2.9% + 30c on USD 100. Counted against the envelope. */
export const PROCESSING_CENTS = Math.round(BASIC_PRICE_CENTS * 0.029) + 30

export type IssueCost = {
  issue: number
  lines: number
  goodsCents: number
  landedCents: number
  /** landed + processing: the figure the 60% floor is tested on */
  allInCents: number
  margin: number
}

export const issueCost = (
  issue: number,
  now: Date = new Date(),
  quotes: Record<string, Quote> = QUOTES
): IssueCost => {
  const load = issueLoad(issue)
  const unit = (line: string) => liveQuote(line, now, quotes)?.unitCents ?? UNIT_COGS_CENTS[line]
  const goodsCents = load.reduce((s, i) => s + unit(i.line), 0)
  const landedCents = goodsCents + PACK_FREIGHT_CENTS
  const allInCents = landedCents + PROCESSING_CENTS
  return {
    issue,
    lines: load.length,
    goodsCents,
    landedCents,
    allInCents,
    margin: (BASIC_PRICE_CENTS - allInCents) / BASIC_PRICE_CENTS,
  }
}

export type Envelope = {
  ok: boolean
  status: CogsStatus
  rows: IssueCost[]
  worst: IssueCost
  meanMargin: number
  /** First reason the gate failed, if any */
  breach?: string
}

export const envelope = (now: Date = new Date(), quotes: Record<string, Quote> = QUOTES): Envelope => {
  const rows = Array.from({ length: SCHEDULE_HORIZON }, (_, k) => issueCost(k + 1, now, quotes))
  const worst = rows.reduce((a, b) => (b.allInCents > a.allInCents ? b : a))
  const meanMargin = rows.reduce((s, r) => s + r.margin, 0) / rows.length
  const missing = RATION_MANIFEST.filter((i) => UNIT_COGS_CENTS[i.line] === undefined)
  let breach: string | undefined
  if (missing.length) breach = `NO COGS FOR LINE ${missing.map((m) => m.line).join(',')}`
  else if (worst.landedCents > COGS_CEILING_CENTS)
    breach = `ISSUE ${worst.issue} LANDED ${(worst.landedCents / 100).toFixed(2)} > CEILING`
  else if (worst.margin < MARGIN_FLOOR)
    breach = `ISSUE ${worst.issue} MARGIN ${(worst.margin * 100).toFixed(1)}% < FLOOR`
  return { ok: !breach, status: cogsStatus(now, quotes), rows, worst, meanMargin, breach }
}
