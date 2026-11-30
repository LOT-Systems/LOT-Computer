/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// LOT-FM-001 — BASICS tab (member view).
// M1 ledger · M2 UPGRADE + roster + STAND DOWN · M3 issue log + manifest card.

import * as React from 'react'
import { useQueryClient } from 'react-query'
import {
  BASIC_MANIFEST,
  BASIC_PRICE_USD,
  BASIC_SIZES,
  BASIC_STATE_LABEL,
  BasicIssue,
  BasicRoster,
  BasicState,
  BasicView,
  addMonths,
} from '#shared/basics'
import { useBasic, useBasicRoster, useBasicStandDown, useBasicUpgrade } from '#client/queries'
import { Doctrine, ManifestLedger, PriceLine, Section, StatusLine } from './Ledger'

const PIPELINE: BasicState[] = ['USERSHIP', 'PENDING', 'ON_STRENGTH', 'STEADY_STATE']

export const Basics = () => {
  const qc = useQueryClient()
  const { data, isLoading, error } = useBasic()
  const onDone = {
    onSuccess: (v: BasicView) => {
      qc.setQueryData(['/api/basics'], v)
    },
  }
  const upgrade = useBasicUpgrade(onDone)
  const roster = useBasicRoster(onDone)
  const standDown = useBasicStandDown(onDone)
  const err = upgrade.error || roster.error || standDown.error
  const errMsg = (err as any)?.response?.data?.message || (err ? 'REQUEST FAILED' : null)

  const state: BasicState = data?.state ?? 'USERSHIP'
  const next = data?.nextIssue

  return (
    <div className="lot-basic">
      <StatusLine
        left={`BASIC · ${BASIC_STATE_LABEL[state]}`}
        right={next ? `NEXT ISSUE #${next.no} · ${next.month} · ${next.status}` : undefined}
      />
      <header className="lb-head">
        <h1>BASICS</h1>
        <p>THE PHYSICAL ISSUE OF THE LOT® SYSTEM.</p>
      </header>

      <Section title="STRENGTH">
        <div className="lb-pipe">
          {PIPELINE.map((s) => (
            <span key={s} className={s === state ? 'lb-inv' : undefined}>
              {BASIC_STATE_LABEL[s]}
            </span>
          ))}
        </div>
        {isLoading && <p>READING ROSTER…</p>}
        {error && <p>ROSTER UNAVAILABLE. LEDGER BELOW IS CURRENT.</p>}
        {errMsg && <p className="lb-inv lb-pad">{String(errMsg).toUpperCase()}</p>}

        {data && state === 'USERSHIP' && (
          <div className="lb-actions">
            {data.eligible ? (
              <button className="lb-btn" disabled={upgrade.isLoading} onClick={() => upgrade.mutate()}>
                UPGRADE · USD {BASIC_PRICE_USD}/MO
              </button>
            ) : (
              <p>UPGRADE REQUIRES USERSHIP. THE LEDGER IS OPEN TO ALL.</p>
            )}
          </div>
        )}
        {state === 'PENDING' && (
          <RosterForm busy={roster.isLoading} onSubmit={(r) => roster.mutate(r)} />
        )}
        {data && (state === 'ON_STRENGTH' || state === 'STEADY_STATE') && (
          <OnStrength view={data} />
        )}
        {data && state !== 'USERSHIP' && (
          <StandDown busy={standDown.isLoading} onConfirm={() => standDown.mutate()} />
        )}
      </Section>

      {data && data.issues.length > 0 && <IssueLog issues={data.issues} />}

      <PriceLine />
      <Doctrine />
      <ManifestLedger />
      {next && data?.roster && <ManifestCard issue={next} roster={data.roster} />}
    </div>
  )
}

const OnStrength = ({ view }: { view: BasicView }) => {
  const r = view.roster
  return (
    <div className="lb-kv">
      <div><span>ROSTER</span><span>{r ? `${r.name} · ${r.city}, ${r.region} ${r.postal}` : '—'}</span></div>
      <div><span>SIZING</span><span>{r ? `TOP ${r.top} · BOTTOM ${r.bottom} · SOCK ${r.sock}` : '—'}</span></div>
      <div><span>BILLING</span><span>{view.billing === 'ACTIVE' ? `USD ${BASIC_PRICE_USD}/MO ACTIVE` : 'AWAITING PROVISION'}</span></div>
      {view.nextIssue && (
        <div className="lb-actions">
          <button className="lb-btn" onClick={() => window.print()}>PRINT MANIFEST CARD</button>
        </div>
      )}
    </div>
  )
}

const StandDown = ({ busy, onConfirm }: { busy: boolean; onConfirm: () => void }) => {
  const [arm, setArm] = React.useState(false)
  return (
    <div className="lb-actions">
      {arm ? (
        <>
          <span>DROP THE RATION. AI PLAN RETAINED. CONFIRM?</span>
          <button className="lb-btn lb-btn-inv" disabled={busy} onClick={onConfirm}>STAND DOWN</button>
          <button className="lb-btn" onClick={() => setArm(false)}>HOLD</button>
        </>
      ) : (
        <button className="lb-btn" onClick={() => setArm(true)}>STAND DOWN</button>
      )}
    </div>
  )
}

function thisMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const RosterForm = ({ busy, onSubmit }: { busy: boolean; onSubmit: (r: Partial<BasicRoster>) => void }) => {
  const start = addMonths(thisMonth(), 1)
  const [f, setF] = React.useState<Partial<BasicRoster>>({ country: 'US', cadenceStart: start })
  const set = (k: keyof BasicRoster) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }))
  const field = (k: keyof BasicRoster, label: string, opts: { req?: boolean; max?: number } = {}) => (
    <label className="lb-field">
      <span>{label}</span>
      <input value={(f[k] as string) || ''} onChange={set(k)} required={opts.req !== false} maxLength={opts.max ?? 120} />
    </label>
  )
  const size = (k: 'top' | 'bottom' | 'sock', label: string) => (
    <label className="lb-field">
      <span>{label}</span>
      <select value={f[k] || ''} onChange={set(k)} required>
        <option value="">—</option>
        {BASIC_SIZES[k].map((s) => <option key={s} value={s}>{s}</option>)}
      </select>
    </label>
  )
  return (
    <form
      className="lb-form"
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(f)
      }}
    >
      <p>ROSTER INTAKE. CONUS ONLY.</p>
      {field('name', 'NAME')}
      {field('line1', 'ADDRESS')}
      {field('line2', 'LINE 2', { req: false })}
      {field('city', 'CITY')}
      {field('region', 'STATE', { max: 2 })}
      {field('postal', 'ZIP', { max: 10 })}
      {size('top', 'TOP')}
      {size('bottom', 'BOTTOM')}
      {size('sock', 'SOCK')}
      <label className="lb-field">
        <span>FIRST ISSUE</span>
        <select value={f.cadenceStart} onChange={set('cadenceStart')}>
          {[0, 1, 2].map((n) => {
            const m = addMonths(start, n)
            return <option key={m} value={m}>{m}</option>
          })}
        </select>
      </label>
      <div className="lb-actions">
        <button className="lb-btn lb-btn-inv" type="submit" disabled={busy}>CONFIRM · GO ON STRENGTH</button>
      </div>
    </form>
  )
}

const IssueLog = ({ issues }: { issues: BasicIssue[] }) => (
  <Section title="ISSUE LOG">
    <table className="lb-ledger">
      <thead>
        <tr><th>NO</th><th>MONTH</th><th className="lb-r">LINES</th><th>STATUS</th><th className="lb-hide-sm">TRACKING</th></tr>
      </thead>
      <tbody>
        {[...issues].reverse().map((i) => (
          <tr key={`${i.no}-${i.updatedAt}`}>
            <td>{String(i.no).padStart(3, '0')}</td>
            <td>{i.month}</td>
            <td className="lb-r">{i.nsn.length}</td>
            <td>{i.status}</td>
            <td className="lb-hide-sm">{i.tracking || '—'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </Section>
)

// Printed manifest card — visible only in print.
const ManifestCard = ({ issue, roster }: { issue: BasicIssue; roster: BasicRoster }) => {
  const lines = BASIC_MANIFEST.filter((it) => issue.nsn.includes(it.nsn))
  const sized = (s?: string) =>
    s === 'TOP' ? roster.top : s === 'BOTTOM' ? roster.bottom : s === 'SOCK' ? roster.sock : ''
  return (
    <div className="lb-card" aria-hidden="true">
      <div className="lb-status"><span>LOT® · BASIC RATION</span><span>ISSUE #{issue.no} · {issue.month}</span></div>
      <p>ISSUED TO: {roster.name.toUpperCase()}</p>
      <table className="lb-ledger">
        <tbody>
          {lines.map((it) => (
            <tr key={it.nsn}>
              <td>{it.nsn.slice(4)}</td>
              <td className="lb-nom">{it.nomenclature}{it.sized ? ` · ${sized(it.sized)}` : ''}</td>
              <td className="lb-r">{it.qty}</td>
              <td>{it.ui}</td>
              <td>[ ]</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{lines.length} LINES. CHECK EACH. REPORT SHORTAGE IN LOG.</p>
    </div>
  )
}
