/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// BASICS — OPEN TAB (LOT-FM-001 §5). Standalone public entry: no session,
// no app shell. The ledger IS the marketing. No layer between.

import * as React from 'react'
import { render } from '#client/utils/render'
import { BasicsLedger } from '#client/components/BasicsLedger'

const PublicTab = () => {
  React.useEffect(() => {
    document.title = 'LOT — BASICS / OPEN TAB'
    document.body.style.background = '#ffffff'
  }, [])
  return (
    <div className="min-h-[100dvh] p-16 phone:p-32 tablet:p-48 desktop:p-64">
      <BasicsLedger state="PUBLIC" />
    </div>
  )
}

render(<PublicTab />)
