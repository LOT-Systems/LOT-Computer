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
import { useUsershipYear } from '#client/queries'
import { Block, Button } from '#client/components/ui'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import {
  FULL_PRACTICE,
  MONTHS_IN_YEAR,
  TENDER_AFFIRMATION,
  YEAR_AFFIRMATION,
  UsershipYear,
  getUsershipMonth,
} from '#shared/constants/usership-year'
import { Chapter, UsershipChapters } from './UsershipChapters'

type View = 'unlocked' | 'chapters' | 'practice'

const LABEL: Record<View, string> = {
  unlocked: 'Months unlocked:',
  chapters: 'Chapters:',
  practice: 'Practice:',
}

const seenKey = (userId: string) => `usership_month_seen_${userId}`

function getAffirmation({ year, month, chapters }: UsershipYear): string {
  if (chapters[chapters.length - 1]?.heavy) return TENDER_AFFIRMATION
  if (month === 1 && year > 1) return YEAR_AFFIRMATION
  return getUsershipMonth(month).affirmation
}

export const UsershipYearWidget: React.FC = () => {
  const me = useStore(stores.me)
  const isUsership = !!me?.tags.some((t) => t.toLowerCase() === 'usership')
  const { data } = useUsershipYear({ enabled: isUsership })
  if (!isUsership || !me || !data) return null
  return <UsershipYearView userId={me.id} data={data} isStaged={!!(me as any).metadata?.usershipStartedAt} />
}

const UsershipYearView: React.FC<{
  userId: string
  data: UsershipYear
  isStaged: boolean
}> = ({ userId, data, isStaged }) => {
  const { year, month, chapters, practice } = data
  const current = getUsershipMonth(month)
  const monthId = `${year}-${month}`

  const [view, setView] = React.useState<View>('unlocked')
  const [seen, setSeen] = React.useState(() => localStorage.getItem(seenKey(userId)))

  const markSeen = () => {
    localStorage.setItem(seenKey(userId), monthId)
    setSeen(monthId)
  }

  // A new month opens once, with last month's chapter, and waits to be closed.
  if (seen !== monthId) {
    const last = chapters[chapters.length - 1]
    const isNewYear = month === 1 && year > 1
    return (
      <Block label={isNewYear ? `Year ${year}:` : `Month ${month}:`} blockView>
        <div>{getAffirmation(data)}</div>
        {isStaged && year === 1 && (
          <div className="opacity-40 mt-8">Now open: {current.opens}.</div>
        )}
        {last && (
          <div className="mt-16">
            <Chapter chapter={last} chapters={chapters} />
          </div>
        )}
        <Button className="mt-16" onClick={markSeen}>
          Begin {isNewYear ? `year ${year}` : current.name}
        </Button>
      </Block>
    )
  }

  const views: View[] = chapters.length
    ? ['unlocked', 'chapters', 'practice']
    : ['unlocked', 'practice']
  const cycleView = () => setView((v) => views[(views.indexOf(v) + 1) % views.length])

  return (
    <Block label={LABEL[view]} blockView onLabelClick={cycleView}>
      {view === 'unlocked' && (
        <div>
          <div>
            {month}/{MONTHS_IN_YEAR}, {current.name}
            {year > 1 && `. Year ${year}`}
          </div>
          <div className="opacity-40">
            Next month opens {dayjs(data.nextMonthAt).format('MMMM D')}
          </div>
        </div>
      )}
      {view === 'chapters' && <UsershipChapters chapters={chapters} />}
      {view === 'practice' && (
        <div>
          <PracticeRow name="Days" value={practice.activeDays} full={FULL_PRACTICE.days} />
          <PracticeRow
            name="Thoughts"
            value={practice.journal + practice.answers}
            full={FULL_PRACTICE.thoughts}
          />
          <PracticeRow name="Check-ins" value={practice.checkIns} full={FULL_PRACTICE.checkIns} />
          <PracticeRow name="Self-care" value={practice.selfCare} full={FULL_PRACTICE.selfCare} />
        </div>
      )}
    </Block>
  )
}

const BAR = 12

const PracticeRow: React.FC<{ name: string; value: number; full: number }> = ({
  name,
  value,
  full,
}) => {
  const filled = Math.min(BAR, Math.round((value / full) * BAR))
  return (
    <div className="flex gap-x-8 tabular-nums">
      <span className="w-[88px]">{name}</span>
      <span aria-hidden="true" className="flex items-center gap-x-2">
        {Array.from({ length: BAR }, (_, i) => (
          <span key={i} className={cn('w-4 h-8 bg-acc', i >= filled && 'opacity-20')} />
        ))}
      </span>
      <span>{value}</span>
    </div>
  )
}
