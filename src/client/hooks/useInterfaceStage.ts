/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */
import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { $layoutDensity } from '#client/stores/evolution'
import { useUsershipYear } from '#client/queries'
import { LAYOUT_DENSITIES, LayoutDensity } from '#client/utils/interfaceEvolution'
import dayjs from '#client/utils/dayjs'
import { UserTag } from '#shared/types'
import {
  MONTHS_IN_YEAR,
  UsershipModule,
  getInterfaceStage,
  isModuleOpen,
} from '#shared/constants/usership-year'

const getStageDensity = (stage: number): LayoutDensity =>
  LAYOUT_DENSITIES[
    stage <= 2 ? 'breathable' :
    stage <= 4 ? 'comfortable' :
    stage <= 7 ? 'compact' :
    stage <= 10 ? 'dense' : 'instrument'
  ]

/** Admins can look at any month of the interface: /?usership_month=1 */
function getPreviewStage(): number | null {
  const value = Number(new URLSearchParams(window.location.search).get('usership_month'))
  return value >= 1 && value <= MONTHS_IN_YEAR ? Math.floor(value) : null
}

/**
 * How much of the System tab is open.
 *
 * Only memberships that carry a start stamp are staged. Everyone who joined
 * before the Usership Year existed, and R&D, keeps the complete interface.
 */
export function useInterfaceStage() {
  const me = useStore(stores.me)
  const earnedDensity = useStore($layoutDensity)
  const startedAt: string | undefined = (me as any)?.metadata?.usershipStartedAt
  const has = (tag: UserTag) =>
    !!me?.tags.some((t) => t.toLowerCase() === tag.toLowerCase())

  const isStaged = !!startedAt && has(UserTag.Usership) && !has(UserTag.RND)
  const { data } = useUsershipYear({ enabled: isStaged })
  const preview = me?.isAdmin ? getPreviewStage() : null

  let stage: number | null = preview
  if (stage === null && isStaged) {
    // The calendar is known at once; a stage earned by practice arrives with data.
    const completed = Math.max(0, dayjs().diff(dayjs(startedAt), 'month'))
    stage = data?.stage ?? getInterfaceStage(
      Math.floor(completed / MONTHS_IN_YEAR) + 1,
      (completed % MONTHS_IN_YEAR) + 1
    )
  }

  const density = stage === null ? earnedDensity : getStageDensity(stage)
  const isOpen = (module: UsershipModule) => stage === null || isModuleOpen(module, stage)
  return { density, isOpen }
}
