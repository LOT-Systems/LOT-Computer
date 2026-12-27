/**
 * LOT-FM-001 / OPEN TAB ledger pieces — shared by the in-app Basics tab and the
 * public (logged-out) /open-tab page. One source: src/shared/basics/manifest.ts.
 * No layer between public and manifest. COGS never enters the client.
 */

import * as React from 'react'
import {
  RATION_MANIFEST,
  DOCTRINE_LINES,
  PRICE_LINE,
  MANUAL_REF,
  RATION_COUNT,
  SCHEDULE_HORIZON,
  RATION_CLASSES,
  TERMS_LINES,
  cadenceLabel,
  issueLoad,
} from '#shared/basics/manifest'

const COLS = '3ch 1fr auto 16ch'

// Inversion bar: the only hierarchy device.
export const Bar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="bg-acc text-bac font-ration text-[12px] uppercase px-8 py-4">{children}</div>
)

// §4.3 STATUS LINE: ON STRENGTH | NEXT ISSUE: DD-MM | TIER
export const StatusLine: React.FC<{ status: string; nextIssue?: string | null; tier: string }> = ({
  status,
  nextIssue,
  tier,
}) => (
  <div role="status" className="bg-acc text-bac font-ration text-[12px] uppercase px-8 py-4">
    {status} | NEXT ISSUE: {nextIssue ? `${nextIssue.slice(8, 10)}-${nextIssue.slice(5, 7)}` : '--'} | TIER: {tier}
  </div>
)

export const LedgerHead: React.FC<{ title?: string }> = ({ title = 'BASICS' }) => (
  <div className="flex justify-between items-baseline pb-4 border-b-2 border-acc">
    <span className="uppercase font-bold">{title}</span>
    <span>{MANUAL_REF}</span>
  </div>
)

export const Doctrine: React.FC = () => (
  <div className="flex flex-col gap-y-4">
    {DOCTRINE_LINES.map((l) => (
      <p key={l}>{l}</p>
    ))}
    <p className="font-bold">{PRICE_LINE}</p>
    <div className="pt-4 border-t-2 border-acc uppercase">TERMS</div>
    {TERMS_LINES.map((l) => (
      <p key={l}>{l}</p>
    ))}
  </div>
)

export const ManifestLedger: React.FC = () => (
  <div>
    <Bar>RATION MANIFEST — {RATION_COUNT} LINES</Bar>
    <div className="grid gap-x-8 py-4 border-b-2 border-acc uppercase" style={{ gridTemplateColumns: COLS }}>
      <span>NO.</span>
      <span>NOMENCLATURE</span>
      <span className="text-right">SPEC</span>
      <span className="text-right">CADENCE</span>
    </div>
    {RATION_CLASSES.map((cat) => {
      const rows = RATION_MANIFEST.filter((i) => i.cls === cat)
      return (
        <div key={cat} className="pt-8">
          <div className="uppercase font-bold">{cat} ({rows.length})</div>
          {rows.map((i) => (
            <div
              key={i.line}
              className="grid gap-x-8 py-4 border-b-2 border-acc"
              style={{ gridTemplateColumns: COLS }}
            >
              <span className="tabular-nums">{i.line}</span>
              <span className="uppercase">{i.nomenclature}</span>
              <span className="text-right whitespace-nowrap">{i.spec}</span>
              <span className="text-right">{cadenceLabel(i)}</span>
            </div>
          ))}
        </div>
      )
    })}
  </div>
)

export const IssueSchedule: React.FC = () => (
  <div>
    <Bar>ISSUE SCHEDULE — {SCHEDULE_HORIZON} MO</Bar>
    {Array.from({ length: SCHEDULE_HORIZON }, (_, k) => k + 1).map((n) => (
      <div key={n} className="grid gap-x-8 py-4 border-b-2 border-acc" style={{ gridTemplateColumns: '48px 1fr' }}>
        <span className="tabular-nums">{String(n).padStart(2, '0')}</span>
        <span>{issueLoad(n).length} / {RATION_COUNT} LINES</span>
      </div>
    ))}
  </div>
)
