/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import React from 'react'
import { Block } from '#client/components/ui'
import { useCollectiveStats } from '#client/queries'
import { ProgressBars } from '#client/utils/progressBars'

export function CollectiveConsciousness() {
  const { data: stats, isLoading, error } = useCollectiveStats()

  if (isLoading || error || !stats) {
    return null
  }

  return (
    <Block label="Collective State:" blockView className="min-h-[200px]">
      <div>
        {/* Dimensional metrics with text-based bars */}
        <div className="flex flex-col gap-8 mb-16">
          <div className="flex flex-wrap items-center gap-x-8">
            <span className="min-w-[80px] opacity-30">Energy</span>
            <ProgressBars percentage={stats.energyLevel} barCount={10} />
            <span className="tabular-nums">{stats.energyLevel}%</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-8">
            <span className="min-w-[80px] opacity-30">Clarity</span>
            <ProgressBars percentage={stats.clarityIndex} barCount={10} />
            <span className="tabular-nums">{stats.clarityIndex}%</span>
          </div>

          <div className="flex flex-wrap items-center gap-x-8">
            <span className="min-w-[80px] opacity-30">Alignment</span>
            <ProgressBars percentage={stats.alignmentScore} barCount={10} />
            <span className="tabular-nums">{stats.alignmentScore}%</span>
          </div>
        </div>

        {/* Active users in flow */}
        <div className="flex justify-between items-baseline mb-8">
          <span className="opacity-30">Users in flow</span>
          <span className="tabular-nums">{stats.soulsInFlow.toLocaleString()}</span>
        </div>

        {/* Today's activity */}
        <div className="flex justify-between items-baseline mb-8">
          <span className="opacity-30">Active intentions</span>
          <span className="tabular-nums">{stats.activeIntentions.toLocaleString()}</span>
        </div>
        <div className="flex justify-between items-baseline">
          <span className="opacity-30">Care moments</span>
          <span className="tabular-nums">{stats.careMoments.toLocaleString()}</span>
        </div>
      </div>
    </Block>
  )
}
