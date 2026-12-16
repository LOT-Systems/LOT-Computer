/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// LOT-FM-001 — BASIC (RATION) — OPEN TAB
// Month 1 increment: read-only ledger, doctrine, price line, status line.
// House style: monospace bold, white ground / black ink, inversion-only
// hierarchy, 2px rules, square corners, fixed character grid. No icons.

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { UserTag } from '#shared/types'
import {
  BASICS_FM,
  BASICS_PRICE_USD,
  CADENCE_INTERVAL,
  DOCTRINE,
  RATION_LOAD,
  STATE_LABEL,
  loadForIssue,
  type BasicsOpenTab,
  type RationState,
} from '#shared/basics'

const FALLBACK: BasicsOpenTab = {
  fm: BASICS_FM,
  priceUsd: BASICS_PRICE_USD,
  doctrine: DOCTRINE,
  load: RATION_LOAD,
  envelope: 'WITHIN',
  issuedAt: new Date().toISOString(),
}

const yyyymmdd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '')
const pad2 = (n: number) => String(n).padStart(2, '0')

function useOpenTab(): { tab: BasicsOpenTab; live: boolean } {
  const [tab, setTab] = React.useState<BasicsOpenTab>(FALLBACK)
  const [live, setLive] = React.useState(false)
  React.useEffect(() => {
    let cancelled = false
    fetch('/api/public/basics')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((data: BasicsOpenTab) => {
        if (cancelled || !Array.isArray(data?.load)) return
        setTab(data)
        setLive(true)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])
  return { tab, live }
}

const Rule: React.FC<{ title: string; right?: React.ReactNode }> = ({ title, right }) => (
  <div className="lb-head">
    <span>{title}</span>
    {right !== undefined && <span>{right}</span>}
  </div>
)

const StatusLine: React.FC<{ state: RationState; live: boolean }> = ({ state, live }) => {
  const [now, setNow] = React.useState(() => new Date())
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="lb-status" role="status">
      <span>{BASICS_FM}</span>
      <span>BASIC</span>
      <span>STATUS {STATE_LABEL[state]}</span>
      <span>NEXT ISSUE ----</span>
      <span>LINK {live ? 'UP' : 'LOCAL'}</span>
      <span className="lb-status-end">{yyyymmdd(now)}</span>
    </div>
  )
}

const Ledger: React.FC<{ load: BasicsOpenTab['load'] }> = ({ load }) => (
  <div className="lb-box">
    <Rule title="MANIFEST / RATION LOAD" right={`${pad2(load.length)} LINES`} />
    <div className="lb-scroll">
      <table className="lb-table">
        <thead>
          <tr>
            <th className="lb-c-seq">SEQ</th>
            <th>NOMENCLATURE</th>
            <th className="lb-c-num">QTY</th>
            <th className="lb-c-unit">UNIT</th>
            <th className="lb-c-cad">CADENCE</th>
          </tr>
        </thead>
        <tbody>
          {load.map((item) => (
            <tr key={item.seq}>
              <td className="lb-c-seq">{item.seq}</td>
              <td>{item.nomenclature}</td>
              <td className="lb-c-num">{item.qty}</td>
              <td className="lb-c-unit">{item.unit}</td>
              <td className="lb-c-cad">{item.cadence}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <div className="lb-foot">COGS WITHHELD. NOMENCLATURE AND CADENCE ARE THE WHOLE OFFER.</div>
  </div>
)

const CYCLE = Math.max(...Object.values(CADENCE_INTERVAL))

const CycleGrid: React.FC = () => {
  const issues = React.useMemo(
    () => Array.from({ length: CYCLE }, (_, i) => ({ no: i + 1, lines: loadForIssue(i + 1).length })),
    []
  )
  const max = Math.max(...issues.map((i) => i.lines))
  return (
    <div className="lb-box">
      <Rule title="LOAD BY ISSUE / 12-ISSUE CYCLE" right="LINES" />
      <div className="lb-cycle">
        {issues.map((i) => (
          <div key={i.no} className={i.lines === max ? 'lb-cell lb-inv' : 'lb-cell'}>
            <div>{pad2(i.no)}</div>
            <div>{pad2(i.lines)}</div>
          </div>
        ))}
      </div>
      <div className="lb-foot">MONTHLY LINES EVERY ISSUE. QUARTERLY 01/04/07/10. SEMI-ANNUAL 01/07.</div>
    </div>
  )
}

export const Basics: React.FC<{ isPublic?: boolean }> = ({ isPublic = false }) => {
  const me = useStore(stores.me)
  const { tab, live } = useOpenTab()

  const state: RationState = React.useMemo(() => {
    const tags = (me?.tags ?? []).map((t: string) => t.toLowerCase())
    return tags.includes(UserTag.Usership.toLowerCase()) ? 'USERSHIP' : 'CIVILIAN'
  }, [me])

  React.useEffect(() => {
    if (isPublic) document.title = 'LOT — BASIC'
  }, [isPublic])

  return (
    <div className="lb-root">
      <StatusLine state={state} live={live} />

      <div className="lb-box">
        <Rule title={`DOCTRINE / ${tab.fm}`} />
        {tab.doctrine.map((line, i) => (
          <div key={i} className="lb-line">
            <span className="lb-c-seq">{pad2(i + 1)}</span>
            <span>{line}</span>
          </div>
        ))}
      </div>

      <div className="lb-price">
        <span>BASIC RATION</span>
        <span>USD {tab.priceUsd} / MO</span>
      </div>

      <Ledger load={tab.load} />
      <CycleGrid />

      <div className="lb-box">
        <Rule title="UPGRADE" right="CLOSED" />
        <div className="lb-line">
          <span>
            {state === 'CIVILIAN'
              ? 'USERSHIP REQUIRED. THE RATION IS ADDITIVE TO THE AI PLAN.'
              : 'ROSTER INTAKE NOT YET OPEN. STAND BY.'}
          </span>
        </div>
      </div>

      <div className="lb-foot lb-foot-bare">
        ENVELOPE {tab.envelope} / ISSUED {yyyymmdd(new Date(tab.issuedAt))}
        {isPublic && (
          <>
            {' / '}
            <a href="/">LOT</a>
          </>
        )}
      </div>
    </div>
  )
}
