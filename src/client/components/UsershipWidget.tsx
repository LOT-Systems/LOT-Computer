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
import { Block, Button } from '#client/components/ui'
import { useUsershipEvolution } from '#client/queries'
import dayjs from '#client/utils/dayjs'
import { UserTag } from '#shared/types'
import {
  countEntries,
  describeCounts,
  getUsershipMonth,
  YEAR_AFFIRMATION,
  type UsershipEvolution,
} from '#shared/utils/usership'
import { ChapterText, UsershipYear } from './UsershipYear'

// Which month's opening this device has already shown.
const seenKey = (userId: string) => `lot_usership_seen_${userId}`

function readSeen(userId: string): number {
  try {
    return Number(localStorage.getItem(seenKey(userId))) || 0
  } catch {
    return 0
  }
}

function writeSeen(userId: string, month: number) {
  try {
    localStorage.setItem(seenKey(userId), String(month))
  } catch { /* the opening shows again next time */ }
}

/** Congratulates once when a month opens, then stays as a quiet record of the year. */
export function UsershipWidget() {
  const user = useStore(me)
  const isUsership = !!user?.tags.some(
    (tag) => tag.toLowerCase() === UserTag.Usership.toLowerCase()
  )
  const { data } = useUsershipEvolution({ enabled: isUsership })

  if (!user || !isUsership || !data) return null
  return <UsershipView key={`${user.id}:${data.current}`} userId={user.id} data={data} />
}

function UsershipView({ userId, data }: { userId: string; data: UsershipEvolution }) {
  const [isOpening, setIsOpening] = React.useState(() => readSeen(userId) < data.current)
  const [view, setView] = React.useState<'month' | 'year'>('month')

  const def = getUsershipMonth(data.current)
  const latest = data.chapters[data.chapters.length - 1]
  const yearJustClosed = data.completed > 0 && data.completed % 12 === 0

  if (isOpening) {
    return (
      <Block label={yearJustClosed ? `Year ${data.completed / 12}:` : `Month ${data.current}:`} blockView>
        <div className="mb-16">{yearJustClosed ? YEAR_AFFIRMATION : def.affirmation}</div>
        {latest && (
          <div className="mb-16">
            <ChapterText chapter={latest} />
          </div>
        )}
        <Button
          onClick={() => {
            writeSeen(userId, data.current)
            setIsOpening(false)
          }}
        >
          {latest ? `Open ${def.title}` : 'Begin'}
        </Button>
      </Block>
    )
  }

  if (view === 'year') {
    return (
      <Block label="Chapters:" blockView onLabelClick={() => setView('month')}>
        <UsershipYear {...data} />
      </Block>
    )
  }

  const next = getUsershipMonth(data.current + 1)
  return (
    <Block
      label="Usership:"
      blockView
      onLabelClick={latest ? () => setView('year') : undefined}
    >
      <div className="mb-8">Months unlocked: {data.unlocked}/12</div>
      <div className="mb-8">
        {def.seal} {def.title}. {def.focus}
      </div>
      <div className="opacity-60">
        {countEntries(data.counts) > 0 && <div>So far: {describeCounts(data.counts)}.</div>}
        <div>
          {data.current % 12 === 0 ? 'The year closes' : `${next.title} opens`}{' '}
          {dayjs(data.nextMonthAt).format('D MMMM')}.
        </div>
      </div>
    </Block>
  )
}
