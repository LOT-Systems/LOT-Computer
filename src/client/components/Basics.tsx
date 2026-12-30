/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 *
 * LOT-FM-001 / BASIC RATION MODULE — the Basics tab.
 * House style: mono, ground/ink only, inversion-only hierarchy, 2px rules,
 * square corners, no icons. The ledger is the marketing.
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { cn } from '#client/utils'
import { UserTag } from '#shared/types'
import { baselineState, type RationState } from '#shared/basics/engine'
import { useBasic } from './basics/useBasic'
import { Enroll } from './basics/Enroll'
import { AdminQueue } from './basics/AdminQueue'
import { Bar, Doctrine, IssueSchedule, LedgerHead, ManifestLedger, StatusLine } from './basics/Ledger'

const STATUS: Record<RationState, string> = {
  NONE: 'NOT ON STRENGTH',
  USERSHIP: 'NOT ON STRENGTH',
  PENDING: 'PENDING — ROSTER INTAKE REQUIRED',
  ON_STRENGTH: 'ON STRENGTH — FIRST ISSUE PENDING',
  STEADY_STATE: 'ON STRENGTH — STEADY STATE',
}

export const Basics: React.FC = () => {
  const me = useStore(stores.me)
  const isMirrorOn = useStore(stores.isMirrorOn)
  const hasUsership = !!me?.tags?.some(
    (t) => t.toLowerCase() === UserTag.Usership.toLowerCase()
  )
  const { basic, card, busy, errors, act, refresh, version, failed } = useBasic(!!me)
  // Until the server record loads, fall back to the tag-derived baseline.
  const state = basic?.state ?? baselineState(hasUsership)
  const onStrength = state === 'ON_STRENGTH' || state === 'STEADY_STATE'
  // BASIC is additive to the AI plan: S-2 cannot dispatch while Usership is lapsed.
  const final = !!basic?.finalIssue
  const lapsed = onStrength && !hasUsership && !final

  return (
    <div
      className={cn(
        'flex flex-col font-ration font-bold text-[12px] phone:text-[13px] text-acc gap-y-16',
        isMirrorOn && 'text-white'
      )}
    >
      <LedgerHead />
      <StatusLine
        status={failed && !basic ? 'RECORD NOT READ' : final ? 'STANDING DOWN — FINAL ISSUE SHIPS' : lapsed ? 'ISSUE HELD — USERSHIP / AI LAPSED' : state === 'PENDING' && !hasUsership ? 'PENDING — USERSHIP / AI LAPSED' : STATUS[state]}
        nextIssue={basic?.nextIssue}
        tier={failed && !basic ? '--' : lapsed ? 'BASIC (HELD)' : onStrength ? 'USERSHIP / AI + BASIC' : state === 'NONE' || !hasUsership ? 'NONE' : 'USERSHIP / AI'}
      />
      {failed && (
        <div className="uppercase">
          RECORD NOT READ. {basic ? 'LAST GOOD COPY SHOWN. ' : ''}<button className="font-ration font-bold underline uppercase" onClick={refresh}>RETRY RECORD</button>
        </div>
      )}
      <Doctrine />

      {basic?.nextIssue && (
        <div>
          <Bar>{final ? 'FINAL' : 'NEXT'} ISSUE {String(basic.issuesDispatched + 1).padStart(2, '0')} — {basic.nextIssue}</Bar>
          <pre className="font-ration pt-8 overflow-x-auto leading-[1.5rem]">{card}</pre>
          {basic.dispatches.length > 0 && (
            <div className="pt-8">
              <div className="uppercase font-bold">ISSUE LOG ({basic.dispatches.length})</div>
              {basic.dispatches.map((d) => (
                <div key={d.issue} className="grid gap-x-8 py-4 border-b-2 border-acc" style={{ gridTemplateColumns: '48px 96px 1fr' }}>
                  <span className="tabular-nums">{String(d.issue).padStart(2, '0')}</span>
                  <span>{d.ts.slice(0, 10)}</span>
                  <span className="text-right">{d.tracking}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {me && basic && (
        <div>
          <Bar>UPGRADE / ROSTER</Bar>
          <div className="pt-8">
            <Enroll basic={basic} busy={busy} errors={errors} act={act} />
          </div>
        </div>
      )}

      <ManifestLedger />
      <IssueSchedule />
      <a href="/open-tab" className="underline uppercase">OPEN TAB — PUBLIC LEDGER</a>
      {me?.isAdmin && <AdminQueue version={version} onDispatched={refresh} />}
    </div>
  )
}
