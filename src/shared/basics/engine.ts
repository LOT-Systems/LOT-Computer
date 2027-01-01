/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * LOT-FM-001 / BASIC RATION MODULE
 * SECTION 3 — UPGRADE STATE MACHINE + ROSTER + ISSUE LOG (pure, no I/O)
 *
 * USERSHIP/AI -> PENDING -> ON STRENGTH -> STEADY STATE
 * STAND DOWN (from any ration state) -> USERSHIP/AI. Drops ration, retains AI.
 * §6.4: a paid issue still ships. STAND DOWN then cancels billing at once and completes on that dispatch.
 */
import { RATION_MANIFEST, issueLoad } from './manifest'

const RATION_LINES = new Set(RATION_MANIFEST.map((i) => i.line))

export type RationState =
  | 'NONE' // no Usership: BASIC unavailable
  | 'USERSHIP' // AI plan only
  | 'PENDING' // upgrade requested, roster incomplete
  | 'ON_STRENGTH' // roster complete, billing live, first issue not yet dispatched
  | 'STEADY_STATE' // at least one issue dispatched

export type RationEvent =
  | 'UPGRADE'
  | 'ROSTER_COMPLETE'
  | 'ISSUE_DISPATCHED'
  | 'STAND_DOWN'

export const STATE_LABEL: Record<RationState, string> = {
  NONE: 'NONE',
  USERSHIP: 'USERSHIP / AI',
  PENDING: 'PENDING',
  ON_STRENGTH: 'ON STRENGTH',
  STEADY_STATE: 'STEADY STATE',
}

const TRANSITIONS: Record<RationState, Partial<Record<RationEvent, RationState>>> = {
  NONE: {},
  USERSHIP: { UPGRADE: 'PENDING' },
  PENDING: { ROSTER_COMPLETE: 'ON_STRENGTH', STAND_DOWN: 'USERSHIP' },
  ON_STRENGTH: { ISSUE_DISPATCHED: 'STEADY_STATE', STAND_DOWN: 'USERSHIP' },
  STEADY_STATE: { ISSUE_DISPATCHED: 'STEADY_STATE', STAND_DOWN: 'USERSHIP' },
}

/** Returns the next state, or null when the event is not legal from `from`. */
export const transition = (
  from: RationState,
  event: RationEvent
): RationState | null => TRANSITIONS[from][event] ?? null

// ─── billing ──────────────────────────────────────────────────────────────────
// Additive: BASIC is billed on top of the AI plan, never instead of it.
// Money is integer cents. Margin floor 60%, landed ceiling USD 40.00.
export const BASIC_PRICE_CENTS = 10000
export const COGS_CEILING_CENTS = 4000
export const MARGIN_FLOOR = 0.6

export const marginOf = (priceCents: number, landedCents: number): number =>
  priceCents > 0 ? (priceCents - landedCents) / priceCents : 0

/** True when a landed cost respects both the ceiling and the margin floor. */
export const withinEnvelope = (landedCents: number): boolean =>
  landedCents <= COGS_CEILING_CENTS &&
  marginOf(BASIC_PRICE_CENTS, landedCents) >= MARGIN_FLOOR

export type BillingStatus = 'NONE' | 'LEDGERED' | 'CANCELLED'

export type Billing = {
  amountCents: number
  interval: 'MONTH'
  status: BillingStatus
  /** No payment processor is connected yet. LEDGERED = obligation recorded, nothing charged. */
  processor: 'NOT_CONNECTED' | 'CONNECTED'
  since: string | null
}

// ─── roster ───────────────────────────────────────────────────────────────────
export type Shipping = {
  name: string
  line1: string
  line2: string
  city: string
  region: string
  postal: string
  country: 'US'
}

// LOT-FM-001 §6.2: PENDING collects shipping, SIZING, cadence start.
// Keyed by the garment it sizes; SIZED_LINES maps register lines to a key.
export const SIZE_OPTIONS = {
  tee: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  brief: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  sock: ['S', 'M', 'L', 'XL'],
} as const

export type SizeKey = keyof typeof SIZE_OPTIONS
export type Sizing = Record<SizeKey, string>
export const SIZE_KEYS = Object.keys(SIZE_OPTIONS) as SizeKey[]
export const SIZED_LINES: Record<string, SizeKey> = { '001': 'sock', '002': 'brief', '003': 'tee' }

export type Roster = {
  shipping: Shipping
  /** Absent only on rosters stored before sizing intake existed. */
  sizing?: Sizing
  /** Operators on strength at this address. Ration is per operator. */
  operators: 1
  /** Ledger lines left out of this operator's box (allergen). Set by S-2 on request. Never alters price. */
  holds: string[]
  /** First issue date, YYYY-MM-DD, always the 1st of a month. */
  cadenceStart: string
}

// USPS-served states, territories and military mail codes.
const US_REGIONS = new Set(
  ('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND ' +
    'OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI AA AE AP').split(' ')
)

/** Latest first issue: this many months out. */
export const CADENCE_HORIZON_MONTHS = 12

export type RosterInput = {
  shipping?: Partial<Shipping>
  sizing?: Partial<Record<SizeKey, unknown>>
  holds?: unknown
  cadenceStart?: unknown
}

export const validateRoster = (
  input: RosterInput,
  now: Date = new Date()
): { ok: true; roster: Roster } | { ok: false; errors: string[] } => {
  const errors: string[] = []
  const s = input.shipping ?? {}
  const clean = (v: unknown, max = 120) =>
    // One line of plain text: a line break or control character would forge lines on the printed card.
    typeof v === 'string' ? v.replace(/[\s\p{C}]+/gu, ' ').trim().slice(0, max) : ''
  const shipping: Shipping = {
    name: clean(s.name),
    line1: clean(s.line1),
    line2: clean(s.line2),
    city: clean(s.city),
    region: clean(s.region, 2).toUpperCase(),
    postal: clean(s.postal, 10),
    country: 'US',
  }
  if (!shipping.name) errors.push('NAME REQUIRED')
  if (!shipping.line1) errors.push('ADDRESS LINE 1 REQUIRED')
  if (!shipping.city) errors.push('CITY REQUIRED')
  if (!US_REGIONS.has(shipping.region)) errors.push('REGION: 2-LETTER US CODE')
  if (!/^\d{5}(-\d{4})?$/.test(shipping.postal)) errors.push('POSTAL: US ZIP')

  const sizing = {} as Sizing
  for (const k of SIZE_KEYS) {
    const v = clean(input.sizing?.[k], 4).toUpperCase()
    if ((SIZE_OPTIONS[k] as readonly string[]).includes(v)) sizing[k] = v
    else errors.push(`SIZE ${k.toUpperCase()}: ${SIZE_OPTIONS[k].join(' ')}`)
  }

  const holds = Array.isArray(input.holds)
    ? Array.from(
        new Set(
          input.holds.filter(
            (h): h is string => typeof h === 'string' && RATION_LINES.has(h)
          )
        )
      ).sort()
    : []

  const start = typeof input.cadenceStart === 'string' ? input.cadenceStart : ''
  const m = /^\d{4}-(0[1-9]|1[0-2])-01$/.test(start)
  const firstOfNextMonth = nextFirstOfMonth(now)
  if (!m) errors.push('FIRST ISSUE: 1ST OF A MONTH, YYYY-MM-01')
  else if (start < firstOfNextMonth) errors.push(`FIRST ISSUE: NO EARLIER THAN ${firstOfNextMonth}`)
  else {
    let last = firstOfNextMonth
    for (let i = 1; i < CADENCE_HORIZON_MONTHS; i++) last = addMonth(last)
    if (start > last) errors.push(`FIRST ISSUE: NO LATER THAN ${last}`)
  }

  if (errors.length) return { ok: false, errors }
  return {
    ok: true,
    roster: { shipping, sizing, operators: 1, holds, cadenceStart: start },
  }
}

/** First day of the month after `now`, UTC, as YYYY-MM-DD. */
export const nextFirstOfMonth = (now: Date): string => {
  const y = now.getUTCFullYear()
  const mo = now.getUTCMonth() + 1
  const ny = mo === 12 ? y + 1 : y
  const nm = mo === 12 ? 1 : mo + 1
  return `${ny}-${String(nm).padStart(2, '0')}-01`
}

// ─── issue log ────────────────────────────────────────────────────────────────
export type IssueLogEntry = {
  ts: string
  event: RationEvent | 'ROSTER_UPDATED' | 'HOLDS_UPDATED' | 'PAYMENT_CONFIRMED' | 'PAYMENT_VOIDED' | 'TRACKING_CORRECTED'
  from: RationState
  to: RationState
  note?: string
}

export const ISSUE_LOG_MAX = 200

export type Dispatch = {
  /** Ration issue number, 1-based from cadence start */
  issue: number
  /** Scheduled issue date (YYYY-MM-DD) this dispatch satisfied */
  due: string
  ts: string
  tracking: string
  /** Payment S-2 confirmed for this issue. Absent on dispatches recorded before the payment check. */
  payment?: string
}

/** Payment references compare without regard to case or spacing. */
export const normalizePayment = (v: unknown): string =>
  typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').toUpperCase().slice(0, 64) : ''

/** One line of plain text, 40 characters. Anything that is not text is no tracking number. */
export const normalizeTracking = (v: unknown): string =>
  typeof v === 'string' ? v.replace(/[\s\p{C}]+/gu, ' ').trim().slice(0, 40) : ''

export const DISPATCH_MAX = 36

export type BasicRecord = {
  state: RationState
  roster: Roster | null
  billing: Billing
  issueLog: IssueLogEntry[]
  /** Next scheduled issue date, or null when not on strength. Advanced by each dispatch. */
  nextIssue: string | null
  /** Issues dispatched since the current roster went ON STRENGTH. NEXT ISSUE number = issuesDispatched + 1. */
  issuesDispatched: number
  dispatches: Dispatch[]
  /** ONLY lines (012, 015, 020) already issued to this operator. Survives STAND DOWN. */
  onceIssued: string[]
  /** Payment references already spent on an issue. Survives STAND DOWN: one payment, one box. */
  paymentsUsed: string[]
  /** Payment confirmed for the NEXT ISSUE and not yet shipped. Also held in paymentsUsed. */
  paid: string | null
  /** Standing down with a paid issue outstanding: that issue ships, then OFF STRENGTH. */
  finalIssue: boolean
  /** Roster revision. Printed on the card; a box packed from an older revision is not dispatched. */
  rosterRev: number
}

/** Fill fields missing from records stored before M3. */
export const normalizeRecord = (r: Partial<BasicRecord> | null | undefined, fallback: RationState): BasicRecord => ({
  ...emptyRecord(fallback),
  ...(r ?? {}),
  // Off strength the tier is the Usership tag, not what was stored: the AI plan can lapse or return.
  state: !r?.state || r.state === 'USERSHIP' || r.state === 'NONE' ? fallback : r.state,
  issuesDispatched: r?.issuesDispatched ?? 0,
  dispatches: r?.dispatches ?? [],
  // Records stored before this field: derive from the issues already dispatched.
  onceIssued: r?.onceIssued ?? onceLinesThrough(r?.issuesDispatched ?? 0),
  paymentsUsed: r?.paymentsUsed ?? [],
  paid: r?.paid ?? null,
  finalIssue: r?.finalIssue ?? false,
  rosterRev: r?.rosterRev ?? (r?.roster ? 1 : 0),
})

const onceLinesThrough = (issues: number): string[] =>
  RATION_MANIFEST.filter((i) => i.once && i.months[0] <= issues).map((i) => i.line)

/** Add one calendar month to a YYYY-MM-01 date. */
export const addMonth = (ymd: string): string => {
  const [y, m] = ymd.split('-').map(Number)
  return m === 12 ? `${y + 1}-01-01` : `${y}-${String(m + 1).padStart(2, '0')}-01`
}

export const emptyRecord = (state: RationState): BasicRecord => ({
  state,
  roster: null,
  billing: {
    amountCents: 0,
    interval: 'MONTH',
    status: 'NONE',
    processor: 'NOT_CONNECTED',
    since: null,
  },
  issueLog: [],
  nextIssue: null,
  issuesDispatched: 0,
  dispatches: [],
  onceIssued: [],
  paymentsUsed: [],
  paid: null,
  finalIssue: false,
  rosterRev: 0,
})

/** Baseline state implied by the user's tags when no record exists yet. */
export const baselineState = (hasUsership: boolean): RationState =>
  hasUsership ? 'USERSHIP' : 'NONE'

export type ApplyResult =
  | { ok: true; record: BasicRecord }
  | { ok: false; error: string }

const cancelled = (b: Billing): Billing => ({ ...b, amountCents: 0, status: 'CANCELLED' })

/** Ration dropped, address deleted. */
const offStrength = (r: BasicRecord): BasicRecord => ({
  ...r, state: 'USERSHIP', roster: null, nextIssue: null, finalIssue: false, billing: cancelled(r.billing),
})

/**
 * Apply an event to a record. Pure: returns a new record or an error.
 * `hasUsership` is re-checked on UPGRADE, roster intake and every dispatch: BASIC is additive, so a
 * lapsed AI plan can neither enter BASIC nor be shipped an issue. Exception: the final paid issue.
 */
export const applyEvent = (
  record: BasicRecord,
  event: RationEvent,
  ctx: { now: Date; hasUsership: boolean; roster?: Roster; note?: string; tracking?: string; payment?: string; rosterRev?: number; issue?: unknown }
): ApplyResult => {
  if ((event === 'UPGRADE' || event === 'ROSTER_COMPLETE') && !ctx.hasUsership)
    return { ok: false, error: 'USERSHIP / AI REQUIRED AS BASE LAYER' }
  if (event === 'ROSTER_COMPLETE' && !ctx.roster)
    return { ok: false, error: 'ROSTER REQUIRED' }
  const given = normalizePayment(ctx.payment)
  const payment = given || record.paid || ''
  const tracking = normalizeTracking(ctx.tracking)
  if (event === 'ISSUE_DISPATCHED') {
    if (!ctx.hasUsership && !record.finalIssue) return { ok: false, error: 'USERSHIP / AI LAPSED: DO NOT SHIP' }
    // Overdue boxes: the next issue can already be due, so a second S-2 screen would book this box twice.
    if (record.nextIssue && 'issue' in ctx && ctx.issue !== record.issuesDispatched + 1)
      return { ok: false, error: `ISSUE CHANGED: NEXT IS ISSUE ${record.issuesDispatched + 1}` }
    if (!record.nextIssue || ctx.now.toISOString().slice(0, 10) < record.nextIssue)
      return { ok: false, error: `NOT DUE: NEXT ISSUE ${record.nextIssue ?? 'NONE'}` }
    if (!tracking) return { ok: false, error: 'TRACKING REQUIRED' }
    if (!payment) return { ok: false, error: 'PAYMENT REF REQUIRED: DO NOT SHIP UNPAID' }
    if (record.paid && payment !== record.paid) return { ok: false, error: `ISSUE ALREADY PAID: ${record.paid}` }
    if (!record.paid && record.paymentsUsed.includes(payment)) return { ok: false, error: 'PAYMENT REF ALREADY USED' }
    if (record.roster && !record.roster.sizing) return { ok: false, error: 'SIZES NOT ON ROSTER: DO NOT PACK' }
    if (ctx.rosterRev !== undefined && ctx.rosterRev !== record.rosterRev)
      return { ok: false, error: `ROSTER CHANGED: REPACK FROM CARD REV ${record.rosterRev}` }
  }
  if (event === 'STAND_DOWN' && record.finalIssue)
    return { ok: false, error: 'ALREADY STANDING DOWN: FINAL ISSUE PAID, SHIPS FIRST' }
  const legal = transition(record.state, event)
  if (!legal)
    return {
      ok: false,
      error: `ILLEGAL: ${event} FROM ${STATE_LABEL[record.state]}`,
    }
  // The final issue completes the stand-down; a paid issue defers it.
  const to: RationState =
    event === 'ISSUE_DISPATCHED' && record.finalIssue ? 'USERSHIP'
    : event === 'STAND_DOWN' && record.paid ? record.state
    : legal
  const ts = ctx.now.toISOString()
  let next: BasicRecord = { ...record, state: to }
  if (event === 'ROSTER_COMPLETE') {
    next = {
      ...next,
      roster: ctx.roster!,
      nextIssue: ctx.roster!.cadenceStart,
      issuesDispatched: 0,
      dispatches: [],
      rosterRev: record.rosterRev + 1,
      billing: {
        amountCents: BASIC_PRICE_CENTS,
        interval: 'MONTH',
        status: 'LEDGERED',
        processor: record.billing.processor,
        since: ts,
      },
    }
  }
  if (event === 'ISSUE_DISPATCHED') {
    const d: Dispatch = {
      issue: record.issuesDispatched + 1,
      due: record.nextIssue!,
      ts,
      tracking,
      payment,
    }
    next = {
      ...next,
      issuesDispatched: d.issue,
      nextIssue: addMonth(record.nextIssue!),
      dispatches: [...record.dispatches, d].slice(-DISPATCH_MAX),
      paymentsUsed: record.paid ? record.paymentsUsed : [...record.paymentsUsed, payment],
      paid: null,
      onceIssued: [
        ...record.onceIssued,
        // A held line was not in the box: it is not spent.
        ...issueLoad(d.issue, record.onceIssued).filter((i) => i.once && !record.roster?.holds.includes(i.line)).map((i) => i.line),
      ],
    }
    if (record.finalIssue) next = offStrength(next)
  }
  if (event === 'STAND_DOWN') next = record.paid ? { ...next, finalIssue: true, billing: cancelled(record.billing) } : offStrength(next)
  const entry: IssueLogEntry = {
    ts,
    event,
    from: record.state,
    to,
    ...(event === 'ISSUE_DISPATCHED'
      ? { note: `ISSUE ${next.issuesDispatched} ${tracking}` }
      : next.finalIssue
      ? { note: `ISSUE ${record.issuesDispatched + 1} PAID, SHIPS FIRST` }
      : ctx.note
      ? { note: ctx.note.slice(0, 120) }
      : {}),
  }
  next.issueLog = [...record.issueLog, entry].slice(-ISSUE_LOG_MAX)
  return { ok: true, record: next }
}

const logged = (r: BasicRecord, event: IssueLogEntry['event'], from: RationState, now: Date, note: string): BasicRecord => ({
  ...r, issueLog: [...r.issueLog, { ts: now.toISOString(), event, from, to: r.state, note }].slice(-ISSUE_LOG_MAX),
})

/** `issue` is the issue S-2 has on screen: a payment is never booked against a different box. */
const paymentTarget = (record: BasicRecord, issue: unknown): string | null =>
  !record.nextIssue ? 'NOT ON STRENGTH: NO ISSUE TO PAY'
  : issue !== record.issuesDispatched + 1 ? `ISSUE CHANGED: NEXT IS ISSUE ${record.issuesDispatched + 1}`
  : null

/** S-2 confirms payment for the next issue ahead of dispatch. From here the box is owed. */
export const confirmPayment = (record: BasicRecord, ref: unknown, issue: unknown, now: Date): ApplyResult => {
  const error = paymentTarget(record, issue)
  if (error) return { ok: false, error }
  const payment = normalizePayment(ref)
  if (!payment) return { ok: false, error: 'PAYMENT REF REQUIRED' }
  if (record.paid) return { ok: false, error: `ISSUE ALREADY PAID: ${record.paid}` }
  if (record.paymentsUsed.includes(payment)) return { ok: false, error: 'PAYMENT REF ALREADY USED' }
  return {
    ok: true,
    record: logged({ ...record, paid: payment, paymentsUsed: [...record.paymentsUsed, payment] },
      'PAYMENT_CONFIRMED', record.state, now, `ISSUE ${record.issuesDispatched + 1}`),
  }
}

/** S-2 voids an unshipped payment (typed wrong, or refunded). Completes a stand-down that was waiting on it. */
export const voidPayment = (record: BasicRecord, issue: unknown, now: Date): ApplyResult => {
  const error = paymentTarget(record, issue)
  if (error) return { ok: false, error }
  if (!record.paid) return { ok: false, error: 'NO PAYMENT TO VOID' }
  const open = { ...record, paid: null, paymentsUsed: record.paymentsUsed.filter((p) => p !== record.paid) }
  return {
    ok: true,
    record: logged(record.finalIssue ? offStrength(open) : open, 'PAYMENT_VOIDED', record.state, now, `ISSUE ${record.issuesDispatched + 1}`),
  }
}

/**
 * S-2 corrects the tracking number of a box already sent. Works OFF STRENGTH too: the final box is
 * the one whose operator has left the queue. `was` is the number on S-2's screen, so a second screen,
 * or a rejoin that restarts issue numbers, cannot overwrite a number it never saw.
 */
export const correctTracking = (record: BasicRecord, issue: unknown, was: unknown, tracking: unknown, now: Date): ApplyResult => {
  const sent = record.dispatches.find((d) => d.issue === issue)
  if (!sent) return { ok: false, error: 'NO SUCH DISPATCH' }
  if (was !== sent.tracking) return { ok: false, error: `TRACKING CHANGED: NOW ${sent.tracking}` }
  const fixed = normalizeTracking(tracking)
  if (!fixed) return { ok: false, error: 'TRACKING REQUIRED' }
  if (fixed === sent.tracking) return { ok: false, error: 'NO CHANGE' }
  return {
    ok: true,
    record: logged({ ...record, dispatches: record.dispatches.map((d) => (d === sent ? { ...d, tracking: fixed } : d)) },
      'TRACKING_CORRECTED', record.state, now, `ISSUE ${sent.issue} ${fixed}`),
  }
}

export type ShippedRow = { userId: string; issue: number; ts: string; tracking: string }

/** Boxes on the S-2 DISPATCHED list. */
export const SHIPPED_SHOWN = 50

/** Most recent boxes sent, newest first, across operators ON and OFF STRENGTH. */
export const shippedRows = (list: { userId: string; record: BasicRecord }[]): ShippedRow[] =>
  list
    .flatMap(({ userId, record }) => record.dispatches.map(({ issue, ts, tracking }) => ({ userId, issue, ts, tracking })))
    .sort((a, b) => b.ts.localeCompare(a.ts))
    .slice(0, SHIPPED_SHOWN)

/**
 * AMEND ROSTER: change shipping or sizing while ON STRENGTH. State, billing, cadence,
 * holds and issue count are untouched. The log names what changed, never the address.
 */
export const amendRoster = (
  record: BasicRecord,
  input: RosterInput,
  now: Date
): { ok: true; record: BasicRecord } | { ok: false; errors: string[] } => {
  const old = record.roster
  if (!old || (record.state !== 'ON_STRENGTH' && record.state !== 'STEADY_STATE'))
    return { ok: false, errors: ['NOT ON STRENGTH: NO ROSTER TO AMEND'] }
  // Cadence is fixed at intake; validate everything else against a legal placeholder date.
  const v = validateRoster({ shipping: input.shipping, sizing: input.sizing, cadenceStart: nextFirstOfMonth(now) }, now)
  if (!v.ok) return v
  const { shipping, sizing } = v.roster
  const keys = Object.keys(shipping) as (keyof Shipping)[]
  const changed = [
    ...(keys.some((k) => shipping[k] !== old.shipping[k]) ? ['SHIPPING'] : []),
    ...SIZE_KEYS.filter((k) => sizing![k] !== old.sizing?.[k]).map(
      (k) => `${k.toUpperCase()} ${old.sizing?.[k] ?? '--'} TO ${sizing![k]}`
    ),
  ]
  if (!changed.length) return { ok: false, errors: ['NO CHANGE'] }
  const entry: IssueLogEntry = {
    ts: now.toISOString(), event: 'ROSTER_UPDATED', from: record.state, to: record.state, note: changed.join(', '),
  }
  return {
    ok: true,
    record: {
      ...record,
      roster: { ...old, shipping, sizing },
      rosterRev: record.rosterRev + 1,
      issueLog: [...record.issueLog, entry].slice(-ISSUE_LOG_MAX),
    },
  }
}

/**
 * S-2 sets the full list of held lines ("005 008", or empty to clear). An unknown line is refused,
 * never dropped: a mistyped allergen hold must not look recorded. Bumps the roster revision, so a
 * box packed from the older card is refused at dispatch.
 */
export const setHolds = (record: BasicRecord, input: unknown, rosterRev: unknown, now: Date): ApplyResult => {
  if (!record.roster || !record.nextIssue) return { ok: false, error: 'NOT ON STRENGTH: NO ROSTER TO HOLD' }
  // Two S-2 screens: the second must not wipe a hold it never saw.
  if (rosterRev !== record.rosterRev) return { ok: false, error: `ROSTER CHANGED: NOW REV ${record.rosterRev}` }
  if (typeof input !== 'string') return { ok: false, error: 'HOLDS: LINE NUMBERS REQUIRED' }
  const lines = input.split(/[\s,]+/).filter(Boolean)
  const bad = lines.filter((l) => !RATION_LINES.has(l))
  if (bad.length) return { ok: false, error: `NOT A LINE NO.: ${bad.join(' ').slice(0, 40)}. USE 001-023` }
  const holds = Array.from(new Set(lines)).sort()
  if (holds.join() === record.roster.holds.join()) return { ok: false, error: 'NO CHANGE' }
  return {
    ok: true,
    record: logged({ ...record, roster: { ...record.roster, holds }, rosterRev: record.rosterRev + 1 },
      'HOLDS_UPDATED', record.state, now, holds.join(' ') || 'NONE'),
  }
}

/** Total monthly obligation: AI plan (if any) plus BASIC (if live). Integer cents. */
export const monthlyTotalCents = (
  record: BasicRecord,
  aiPlanCents: number
): number => aiPlanCents + record.billing.amountCents
