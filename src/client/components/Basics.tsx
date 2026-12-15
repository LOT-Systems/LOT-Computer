/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// BASICS — the hardware/physical layer of the LOT® System.
// LOT-FM-001 / CIVILIAN RATION SUBSCRIPTION. MONTH 1: LEDGER & DOCTRINE.
//
// Renders the OPEN TAB (§5): doctrine, 23-item manifest (nomenclature +
// cadence; COGS withheld), price line, terms, load matrix, status line.
// Read-only. UPGRADE control is rendered but held until Month 2 (§5.2).
//
// House style (§4): one font, one weight, one size. White ground, black ink.
// Hierarchy by inversion only. 2px rules. Square corners. No icons.

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { useDocumentTitle } from '#client/utils/hooks'
import { BasicsPlanState } from '#shared/constants/basics'
import { BasicsLedger } from '#client/components/BasicsLedger'

type BasicsProps = {
  /** Standalone public tab (no session). */
  publicMode?: boolean
}

export const Basics = React.memo(function BasicsInner({
  publicMode = false,
}: BasicsProps) {
  useDocumentTitle('Basics')
  const me = useStore(stores.me)
  // Month 1: plan state derives from session only. Month 2 reads roster state.
  const state: BasicsPlanState = publicMode || !me ? 'PUBLIC' : 'USERSHIP'
  return <BasicsLedger state={state} />
})
