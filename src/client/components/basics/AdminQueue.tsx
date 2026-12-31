/**
 * LOT-FM-001 / S-2 DISPATCH QUEUE — admin only. Lists operators ON STRENGTH,
 * shows the NEXT ISSUE card, confirms or voids its payment, sets held lines, records tracking, advances NEXT ISSUE.
 */

import * as React from 'react'
import { Bar } from './Ledger'
import { printCards } from './printCards'
import { Dispatched } from './Dispatched'

type Row = { userId: string; issue: number; rosterRev: number; nextIssue: string | null; due: boolean; lapsed: boolean; unsized: boolean; paid: string | null; finalIssue: boolean; holds: string[]; card: string | null }

/** Why this box must stay on the shelf, or null. */
const holdReason = (r: Row): string | null =>
  r.lapsed ? 'USERSHIP LAPSED, DO NOT SHIP' : r.unsized ? 'SIZES NOT ON ROSTER, DO NOT PACK' : null

const CMD = 'font-ration font-bold uppercase px-16 py-4 border-2 border-acc hover:underline focus-visible:underline disabled:line-through'

type Props = {
  /** Operator-side state version; queue re-reads when it changes. */
  version?: number
  /** Called after a dispatch or payment lands, so the operator view can re-read. */
  onDispatched?: () => void
}

export const AdminQueue: React.FC<Props> = ({ version = 0, onDispatched }) => {
  const [rows, setRows] = React.useState<Row[] | null>(null)
  const [track, setTrack] = React.useState<Record<string, string>>({})
  const [paid, setPaid] = React.useState<Record<string, string>>({})
  /** Typed hold lists. Absent = show what is on the roster. */
  const [held, setHeld] = React.useState<Record<string, string>>({})
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [msg, setMsg] = React.useState('')
  const [sent, setSent] = React.useState(0)

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/basics/admin/queue', { credentials: 'same-origin' })
      if (!res.ok) throw new Error(String(res.status))
      setRows(await res.json())
      setFailed(false)
    } catch {
      // Never show a failed read as an empty queue: boxes would go unshipped.
      setRows(null)
      setFailed(true)
    }
  }, [])
  React.useEffect(() => { load() }, [load, version])

  const post = async (path: string, userId: string, payload: object, done: string) => {
    setBusy(true)
    setMsg('')
    try {
      const res = await fetch(`/api/basics/admin/${path}`, {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...payload }),
      })
      const data = await res.json().catch(() => ({}))
      setMsg(res.ok ? done : String(data.error ?? 'REJECTED'))
      // Re-read on rejection too: ROSTER CHANGED means the card on screen is out of date.
      await load()
      if (res.ok) {
        if (path === 'holds') setHeld(({ [userId]: _done, ...rest }) => rest)
        else setPaid((p) => ({ ...p, [userId]: '' }))
        // Next month's box needs its own tracking.
        if (path === 'dispatch') {
          setTrack((t) => ({ ...t, [userId]: '' }))
          setSent((n) => n + 1)
        }
        onDispatched?.()
      }
    } catch {
      setMsg('LINK DOWN')
    }
    setBusy(false)
  }

  const confirmPaid = ({ userId, issue }: Row) => {
    const payment = (paid[userId] || '').trim()
    if (!payment) return setMsg('PAYMENT REF REQUIRED')
    return post('payment', userId, { issue, payment }, 'PAYMENT CONFIRMED')
  }

  const dispatch = async ({ userId, issue, rosterRev, paid: onRecord }: Row) => {
    if (held[userId] !== undefined) return setMsg('HOLDS TYPED, NOT SET: PRESS SET HOLDS')
    const tracking = (track[userId] || '').trim()
    if (!tracking) return setMsg('TRACKING REQUIRED')
    const payment = (paid[userId] || '').trim()
    if (!payment && !onRecord) return setMsg('PAYMENT REF REQUIRED: DO NOT SHIP UNPAID')
    return post('dispatch', userId, { issue, tracking, payment: onRecord ?? payment, rosterRev }, 'DISPATCHED')
  }

  const print = async (list: Row[]) => {
    setMsg('')
    try { await printCards(list.map((r) => r.card!)) } catch { setMsg('PRINT FAILED') }
  }
  const packable = (rows ?? []).filter((r) => r.due && r.card && !holdReason(r))

  return (
    <div>
      <Bar>S-2 DISPATCH QUEUE ({rows?.length ?? '--'})</Bar>
      {msg && <div className="pt-4 uppercase font-bold">{msg}</div>}
      {failed && (
        <div className="pt-4 uppercase font-bold">
          QUEUE NOT READ. OPERATORS MAY BE DUE. <button className="font-ration font-bold underline uppercase" onClick={() => { load(); setSent((n) => n + 1) }}>RETRY QUEUE</button>
        </div>
      )}
      {rows?.length === 0 && <div className="pt-4">NO OPERATORS ON STRENGTH</div>}
      {packable.length > 0 && (
        <button className={`${CMD} mt-8 bg-bac text-acc`} onClick={() => print(packable)}>
          PRINT DUE CARDS ({packable.length})
        </button>
      )}
      {rows?.map((r) => (
        <div key={r.userId} className="pt-8 border-b-2 border-acc pb-8">
          <div className="flex justify-between uppercase">
            <span>{r.userId.slice(0, 8)} / ISSUE {String(r.issue).padStart(2, '0')}</span>
            <span className={r.due ? 'font-bold' : ''}>{r.nextIssue}{holdReason(r) ? ` — ${holdReason(r)}` : r.due ? ' — DUE' : ''}{r.finalIssue ? ' — FINAL ISSUE' : ''}</span>
          </div>
          <pre className="font-ration overflow-x-auto leading-[1.5rem]">{r.card}</pre>
          <div className="flex flex-col sm:flex-row gap-8 pt-4">
            <input
              className="flex-1 min-w-0 bg-bac text-acc border-2 border-acc px-8 py-4 font-ration uppercase"
              placeholder="TRACKING"
              value={track[r.userId] || ''}
              onChange={(e) => setTrack({ ...track, [r.userId]: e.target.value })}
            />
            {r.paid ? (
              <span className="flex-1 min-w-0 px-8 py-4 border-2 border-acc uppercase break-all">PAID {r.paid}</span>
            ) : (
              <input
                className="flex-1 min-w-0 bg-bac text-acc border-2 border-acc px-8 py-4 font-ration uppercase"
                placeholder="PAYMENT REF"
                value={paid[r.userId] || ''}
                onChange={(e) => setPaid({ ...paid, [r.userId]: e.target.value })}
              />
            )}
            <button
              className={`${CMD} bg-bac text-acc`}
              disabled={busy}
              onClick={() => (r.paid ? post('payment', r.userId, { issue: r.issue, void: true }, 'PAYMENT VOIDED') : confirmPaid(r))}
            >
              {r.paid ? 'VOID PAYMENT' : 'CONFIRM PAYMENT'}
            </button>
            <button
              className={`${CMD} bg-bac text-acc`}
              disabled={!r.card || !!holdReason(r)}
              onClick={() => print([r])}
            >
              PRINT CARD
            </button>
            <button
              className={`${CMD} bg-acc text-bac`}
              disabled={busy || !!holdReason(r)}
              onClick={() => dispatch(r)}
            >
              DISPATCH
            </button>
          </div>
          <div className="flex flex-col sm:flex-row gap-8 pt-8">
            <input
              className="flex-1 min-w-0 bg-bac text-acc border-2 border-acc px-8 py-4 font-ration uppercase"
              aria-label="HOLD LINES"
              placeholder="HOLD LINES, E.G. 005 008"
              value={held[r.userId] ?? r.holds.join(' ')}
              onChange={(e) => setHeld({ ...held, [r.userId]: e.target.value })}
            />
            <button
              className={`${CMD} bg-bac text-acc`}
              disabled={busy || held[r.userId] === undefined}
              onClick={() => post('holds', r.userId, { holds: held[r.userId], rosterRev: r.rosterRev }, 'HOLDS SET. REPACK FROM NEW CARD')}
            >
              SET HOLDS
            </button>
          </div>
        </div>
      ))}
      <Dispatched version={version + sent} onCorrected={onDispatched} />
    </div>
  )
}
