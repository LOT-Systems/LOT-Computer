/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { me } from '#client/stores'
import { UserTag } from '#shared/types'
import { BASICS_STATE_LABEL } from '#shared/basics'
import { Basics } from './Basics'

/** In-app Basics tab. Month 1: state is derived from tags (read-only). */
export const BasicsTab: React.FC = () => {
  const user = useStore(me)
  const stateLabel = React.useMemo(() => {
    if (!user) return '—'
    const isUsership = user.tags.some(
      (t) => t.toLowerCase() === UserTag.Usership.toLowerCase()
    )
    return isUsership ? BASICS_STATE_LABEL.USERSHIP : 'UNASSIGNED'
  }, [user])
  return <Basics stateLabel={stateLabel} />
}
