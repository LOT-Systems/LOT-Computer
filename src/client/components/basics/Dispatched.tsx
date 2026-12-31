/**
 * LOT-FM-001 / S-2 DISPATCHED — admin only. The last boxes sent, newest first.
 * S-2 corrects a tracking number typed wrong, including on a final box whose operator is OFF STRENGTH.
 */

import * as React from 'react'
import type { ShippedRow } from '#shared/basics/engine'
import { Bar } from './Ledger'

const CMD = 'font-ration font-bold uppercase px-16 py-4 border-2 border-acc bg-bac text-acc hover:underline focus-visible:underline disabled:line-through'
const key = (r: ShippedRow) => r.userId + r.ts

export const Dispatched: React.FC<{ version: number; onCorrected?: () => void }> = ({ version, onCorrected }) => {
  const [rows, setRows] = React.useState<ShippedRow[] | null>(null)
  const [failed, setFailed] = React.useState(false)
  /** The one row being corrected, with the number that was on screen when it was opened. */
  const [edit, setEdit] = React.useState<{ row: ShippedRow; value: string } | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [msg, setMsg] = React.useState('')

  const load = React.useCallback(async () => {
    try {
      const res = await fetch('/api/basics/admin/shipped', { credentials: 'same-origin' })
      if (!res.ok) throw new Error(String(res.status))
      setRows(await res.json())
      setFailed(false)
    } catch {
      setRows(null)
      setFailed(true)
    }
  }, [])
  React.useEffect(() => { load() }, [load, version])

  const correct = async () => {
    if (!edit) return
    setBusy(true)
    setMsg('')
    try {
      const { userId, issue, tracking: was } = edit.row
      const res = await fetch('/api/basics/admin/tracking', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, issue, was, tracking: edit.value }),
      })
      const data = await res.json().catch(() => ({}))
      setMsg(res.ok ? 'TRACKING CORRECTED' : String(data.error ?? 'REJECTED'))
      if (res.ok) {
        setEdit(null)
        onCorrected?.()
      }
      await load()
    } catch {
      setMsg('LINK DOWN')
    }
    setBusy(false)
  }

  return (
    <div className="pt-16">
      <Bar>S-2 DISPATCHED ({rows?.length ?? '--'})</Bar>
      {msg && <div className="pt-4 uppercase">{msg}</div>}
      {failed && (
        <div className="pt-4 uppercase">
          DISPATCHED LIST NOT READ. <button className="font-ration font-bold underline uppercase" onClick={load}>RETRY LIST</button>
        </div>
      )}
      {rows?.length === 0 && <div className="pt-4">NO BOXES SENT</div>}
      {rows?.map((r) => {
        const open = edit && key(edit.row) === key(r)
        return (
          <div key={key(r)} className="py-8 border-b-2 border-acc flex flex-col sm:flex-row sm:items-center gap-8">
            <span className="uppercase">{r.userId.slice(0, 8)} / ISSUE {String(r.issue).padStart(2, '0')} / {r.ts.slice(0, 10)}</span>
            {open ? (
              <input
                className="flex-1 min-w-0 bg-bac text-acc border-2 border-acc px-8 py-4 font-ration"
                aria-label="CORRECT TRACKING"
                value={edit.value}
                onChange={(e) => setEdit({ ...edit, value: e.target.value })}
              />
            ) : (
              <span className="flex-1 min-w-0 break-all">{r.tracking}</span>
            )}
            {open && <button className={CMD} disabled={busy} onClick={correct}>SET TRACKING</button>}
            <button className={CMD} disabled={busy} onClick={() => { setMsg(''); setEdit(open ? null : { row: r, value: r.tracking }) }}>
              {open ? 'ABORT' : 'CORRECT'}
            </button>
          </div>
        )
      })}
    </div>
  )
}
