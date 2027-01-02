/**
 * LOT SYSTEMS CORPORATION
 * LOT-FM-001 / BASIC RATION MODULE — UPGRADE control + roster intake + STAND DOWN
 * House style: inversion-only hierarchy, 2px rules, square corners, mono grid.
 */

import * as React from 'react'
import { cn } from '#client/utils'
import {
  SIZE_KEYS,
  SIZE_OPTIONS,
  STATE_LABEL,
  nextFirstOfMonth,
  type BasicRecord,
  type Sizing,
} from '#shared/basics/engine'

const Cmd: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { solid?: boolean }
> = ({ solid, className, ...p }) => (
  <button
    {...p}
    className={cn(
      'font-ration font-bold text-[12px] uppercase px-16 py-8 border-2 border-acc',
      solid ? 'bg-acc text-bac' : 'bg-bac text-acc',
      'hover:underline focus-visible:underline disabled:opacity-100 disabled:line-through disabled:cursor-not-allowed',
      className
    )}
  />
)

const Field: React.FC<{
  label: string
  value: string
  onChange: (v: string) => void
  w?: string
}> = ({ label, value, onChange, w }) => (
  <label className={cn('flex flex-col gap-y-4', w)}>
    <span className="font-ration text-[11px] uppercase">{label}</span>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="font-ration font-bold text-[12px] uppercase bg-bac text-acc border-2 border-acc px-8 py-4 rounded-none outline-none focus:bg-acc focus:text-bac"
    />
  </label>
)

const money = (c: number) => `USD ${(c / 100).toFixed(2)}`

export const Enroll: React.FC<{
  basic: BasicRecord
  busy: boolean
  errors: string[]
  act: (path: string, body?: unknown) => Promise<boolean>
}> = ({ basic, busy, errors, act }) => {
  const [f, setF] = React.useState({
    name: '', line1: '', line2: '', city: '', region: '', postal: '',
  })
  /** Null until typed: a form left open past month end must not keep offering a date that has passed. */
  const [typedStart, setStart] = React.useState<string | null>(null)
  const start = typedStart ?? nextFirstOfMonth(new Date())
  const [sizing, setSizing] = React.useState<Partial<Sizing>>({})
  const [confirmDown, setConfirmDown] = React.useState(false)
  const [amending, setAmending] = React.useState(false)
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))
  const s = basic.state

  const shipFields = (
    <>
      <Field label="NAME" value={f.name} onChange={set('name')} />
      <Field label="ADDRESS 1" value={f.line1} onChange={set('line1')} />
      <Field label="ADDRESS 2" value={f.line2} onChange={set('line2')} />
      <Field label="CITY" value={f.city} onChange={set('city')} />
      <Field label="STATE (US)" value={f.region} onChange={set('region')} />
      <Field label="ZIP" value={f.postal} onChange={set('postal')} />
    </>
  )
  const sizeRows = (
    <div className="flex flex-col gap-y-8">
      {SIZE_KEYS.map((k) => (
        <div key={k} role="group" aria-label={`SIZE ${k.toUpperCase()}`} className="flex flex-wrap items-center gap-4">
          <span className="w-[96px] uppercase">SIZE {k}</span>
          {SIZE_OPTIONS[k].map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={sizing[k] === v}
              onClick={() => setSizing((z) => ({ ...z, [k]: v }))}
              className={cn(
                'font-ration font-bold text-[12px] w-[44px] py-4 border-2 border-acc text-center hover:underline focus-visible:underline',
                sizing[k] === v ? 'bg-acc text-bac' : 'bg-bac text-acc'
              )}
            >
              {v}
            </button>
          ))}
        </div>
      ))}
    </div>
  )

  const openAmend = () => {
    const sh = basic.roster!.shipping
    setF({ name: sh.name, line1: sh.line1, line2: sh.line2, city: sh.city, region: sh.region, postal: sh.postal })
    setSizing(basic.roster!.sizing ?? {})
    setAmending(true)
  }

  return (
    <div className="flex flex-col gap-y-16 font-ration text-[12px]">
      {s === 'NONE' && (
        <div>BASIC REQUIRES USERSHIP / AI AS BASE LAYER. NO ENROLLMENT.</div>
      )}

      {s === 'USERSHIP' && (
        <div className="flex flex-col gap-y-8">
          <div>ADDITIVE: +{money(10000)} / MO. AI PLAN RETAINED.</div>
          <Cmd solid={busy} disabled={busy} onClick={() => act('/upgrade')}>
            {busy ? 'GOING ON STRENGTH…' : 'UPGRADE → BASIC'}
          </Cmd>
        </div>
      )}

      {s === 'PENDING' && (
        <div className="flex flex-col gap-y-12">
          <div className="bg-acc text-bac px-8 py-4 uppercase">
            ROSTER INTAKE — OPERATOR 1 OF 1
          </div>
          <div className="grid grid-cols-1 phone:grid-cols-2 gap-8">
            {shipFields}
            <Field label="FIRST ISSUE (YYYY-MM-01)" value={start} onChange={setStart} />
          </div>
          {sizeRows}
          <div>1 OPERATOR. HOLDS BY LINE NO. VIA SUPPORT. PRICE UNCHANGED.</div>
          <div className="flex gap-x-8">
            <Cmd
              solid
              disabled={busy}
              onClick={() => act('/roster', { shipping: f, sizing, cadenceStart: start })}
            >
              CONFIRM — ON STRENGTH
            </Cmd>
            <Cmd disabled={busy} onClick={() => act('/stand-down')}>
              STAND DOWN
            </Cmd>
          </div>
        </div>
      )}

      {(s === 'ON_STRENGTH' || s === 'STEADY_STATE') && (
        <div className="flex flex-col gap-y-8">
          <div className="grid gap-x-16" style={{ gridTemplateColumns: '120px 1fr' }}>
            <span>BILLING</span>
            <span className="uppercase">
              {money(basic.billing.amountCents)} / MO — {basic.billing.status}
              {!basic.finalIssue && basic.billing.processor === 'NOT_CONNECTED' && ' — NOT CHARGED, PROCESSOR NOT CONNECTED'}
            </span>
            <span>{basic.finalIssue ? 'FINAL ISSUE' : 'NEXT ISSUE'}</span>
            <span>{basic.nextIssue ?? '—'}{basic.paid ? ' — PAID' : ''}</span>
            <span>SIZING</span>
            <span className="uppercase">
              {basic.roster?.sizing
                ? SIZE_KEYS.map((k) => `${k} ${basic.roster!.sizing![k]}`).join(' / ')
                : 'NOT ON ROSTER'}
            </span>
            <span>HOLDS</span>
            <span>{basic.roster?.holds.length ? `LINES ${basic.roster.holds.join(' ')} — NOT ISSUED` : 'NONE. BY LINE NO. VIA SUPPORT.'}</span>
            <span>SHIP TO</span>
            <span className="uppercase">
              {basic.roster &&
                [
                  basic.roster.shipping.name,
                  basic.roster.shipping.line1,
                  basic.roster.shipping.line2,
                  `${basic.roster.shipping.city} ${basic.roster.shipping.region} ${basic.roster.shipping.postal}`,
                ].filter(Boolean).join(', ')}
            </span>
          </div>
          {amending ? (
            <div className="flex flex-col gap-y-12">
              <div className="bg-acc text-bac px-8 py-4">AMEND ROSTER — APPLIES FROM NEXT ISSUE</div>
              <div className="grid grid-cols-1 phone:grid-cols-2 gap-8">{shipFields}</div>
              {sizeRows}
              <div className="flex gap-x-8">
                <Cmd
                  solid
                  disabled={busy}
                  onClick={() => act('/roster/amend', { shipping: f, sizing }).then((ok) => ok && setAmending(false))}
                >
                  CONFIRM AMENDMENT
                </Cmd>
                <Cmd disabled={busy} onClick={() => setAmending(false)}>
                  ABORT
                </Cmd>
              </div>
            </div>
          ) : !confirmDown ? (
            <div className="flex gap-x-8">
              <Cmd disabled={busy} onClick={openAmend}>
                AMEND ROSTER
              </Cmd>
              {!basic.finalIssue && (
                <Cmd disabled={busy} onClick={() => setConfirmDown(true)}>
                  STAND DOWN
                </Cmd>
              )}
            </div>
          ) : (
            <div className="flex flex-col gap-y-8">
              <div className="bg-acc text-bac px-8 py-4">
                {basic.paid ? `BILLING ENDS NOW. PAID ISSUE ${String(basic.issuesDispatched + 1).padStart(2, '0')} SHIPS ${basic.nextIssue}, THEN ` : ''}OFF STRENGTH. AI PLAN RETAINED. CONFIRM?
              </div>
              <div className="flex gap-x-8">
                <Cmd solid disabled={busy} onClick={() => act('/stand-down').then(() => setConfirmDown(false))}>
                  CONFIRM
                </Cmd>
                <Cmd disabled={busy} onClick={() => setConfirmDown(false)}>
                  ABORT
                </Cmd>
              </div>
            </div>
          )}
        </div>
      )}

      {errors.length > 0 && (
        <div className="border-2 border-acc p-8 uppercase">
          {errors.map((e) => (
            <div key={e}>! {e}</div>
          ))}
        </div>
      )}

      <div>
        <div className="bg-acc text-bac px-8 py-4 uppercase">ISSUE LOG</div>
        {basic.issueLog.length === 0 ? (
          <div className="py-4">NO ENTRIES.</div>
        ) : (
          [...basic.issueLog].reverse().slice(0, 12).map((e, i) => (
            <div key={i} className="py-4 border-b-2 border-acc grid gap-x-8" style={{ gridTemplateColumns: '160px 1fr' }}>
              <span>{e.ts.slice(0, 19).replace('T', ' ')}Z</span>
              <span className="uppercase">{e.event.replace(/_/g, ' ')} {e.from === e.to ? '' : `${STATE_LABEL[e.from]} → ${STATE_LABEL[e.to]}`}{e.note ? ` — ${e.note}` : ''}</span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
