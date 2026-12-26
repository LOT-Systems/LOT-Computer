/**
 * LOT-FM-001 / S-2 DISPATCH QUEUE — admin only. Lists operators ON STRENGTH,
 * shows the NEXT ISSUE card, records tracking and the confirmed payment, advances NEXT ISSUE.
 */

import * as React from 'react'
import { Bar } from './Ledger'

type Row = { userId: string; issue: number; rosterRev: number; nextIssue: string | null; due: boolean; lapsed: boolean; card: string | null }

type Props = {
  /** Operator-side state version; queue re-reads when it changes. */
  version?: number
  /** Called after a dispatch lands, so the operator view can re-read. */
  onDispatched?: () => void
}

export const AdminQueue: React.FC<Props> = ({ version = 0, onDispatched }) => {
  const [rows, setRows] = React.useState<Row[] | null>(null)
  const [track, setTrack] = React.useState<Record<string, string>>({})
  const [paid, setPaid] = React.useState<Record<string, string>>({})
  const [busy, setBusy] = React.useState(false)
  const [failed, setFailed] = React.useState(false)
  const [msg, setMsg] = React.useState('')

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

  const dispatch = async ({ userId, rosterRev }: Row) => {
    const tracking = (track[userId] || '').trim()
    if (!tracking) return setMsg('TRACKING REQUIRED')
    const payment = (paid[userId] || '').trim()
    if (!payment) return setMsg('PAYMENT REF REQUIRED: DO NOT SHIP UNPAID')
    setBusy(true)
    setMsg('')
    try {
      const res = await fetch('/api/basics/admin/dispatch', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, tracking, payment, rosterRev }),
      })
      const data = await res.json().catch(() => ({}))
      setMsg(res.ok ? 'DISPATCHED' : String(data.error ?? 'REJECTED'))
      // Re-read on rejection too: ROSTER CHANGED means the card on screen is out of date.
      await load()
      if (res.ok) {
        // Next month's box needs its own tracking and payment.
        setTrack((t) => ({ ...t, [userId]: '' }))
        setPaid((p) => ({ ...p, [userId]: '' }))
        onDispatched?.()
      }
    } catch {
      setMsg('LINK DOWN')
    }
    setBusy(false)
  }

  return (
    <div>
      <Bar>S-2 DISPATCH QUEUE ({rows?.length ?? '--'})</Bar>
      {msg && <div className="pt-4 uppercase font-bold">{msg}</div>}
      {failed && (
        <div className="pt-4 uppercase font-bold">
          QUEUE NOT READ. OPERATORS MAY BE DUE. <button className="font-mono font-bold underline uppercase" onClick={load}>RETRY QUEUE</button>
        </div>
      )}
      {rows?.length === 0 && <div className="pt-4">NO OPERATORS ON STRENGTH</div>}
      {rows?.map((r) => (
        <div key={r.userId} className="pt-8 border-b-2 border-acc pb-8">
          <div className="flex justify-between uppercase">
            <span>{r.userId.slice(0, 8)} / ISSUE {String(r.issue).padStart(2, '0')}</span>
            <span className={r.due ? 'font-bold' : ''}>{r.nextIssue}{r.lapsed ? ' — USERSHIP LAPSED, DO NOT SHIP' : r.due ? ' — DUE' : ''}</span>
          </div>
          <pre className="overflow-x-auto leading-[1.5rem]">{r.card}</pre>
          <div className="flex flex-col sm:flex-row gap-8 pt-4">
            <input
              className="flex-1 min-w-0 bg-bac text-acc border-2 border-acc px-8 py-4 font-mono uppercase"
              placeholder="TRACKING"
              value={track[r.userId] || ''}
              onChange={(e) => setTrack({ ...track, [r.userId]: e.target.value })}
            />
            <input
              className="flex-1 min-w-0 bg-bac text-acc border-2 border-acc px-8 py-4 font-mono uppercase"
              placeholder="PAYMENT REF"
              value={paid[r.userId] || ''}
              onChange={(e) => setPaid({ ...paid, [r.userId]: e.target.value })}
            />
            <button
              className="bg-acc text-bac px-16 py-4 uppercase disabled:opacity-50"
              disabled={busy || r.lapsed}
              onClick={() => dispatch(r)}
            >
              DISPATCH
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
