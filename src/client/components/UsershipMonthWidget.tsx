/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import { useQueryClient } from 'react-query'
import { me } from '#client/stores'
import { Block, Button } from '#client/components/ui'
import { cn } from '#client/utils'
import { useCreateLog, useUsershipYear } from '#client/queries'
import {
  USERSHIP_MONTHS,
  USERSHIP_YEAR_MONTHS,
  UsershipYear,
  countWords,
  getNextStep,
  renderYearTrack,
} from '#shared/constants/usership-year'

type View = 'month' | 'story' | 'year'

const NEXT_VIEW: Record<View, View> = { month: 'story', story: 'year', year: 'month' }

/**
 * Usership Month: the twelve-month year, one month at a time.
 * Pattern: Month → Story → Year
 * A newly opened month greets the person first, with last month's story.
 */
export const UsershipMonthWidget: React.FC = () => {
  const user = useStore(me)
  const isUsership = !!user?.tags.some((t) => t.toLowerCase() === 'usership')
  const { data } = useUsershipYear({ enabled: isUsership })
  if (!isUsership || !data) return null
  return <UsershipMonth data={data} />
}

export const UsershipMonth: React.FC<{ data: UsershipYear }> = ({ data }) => {
  const [view, setView] = React.useState<View>('month')
  const [storyMonth, setStoryMonth] = React.useState<number | null>(null)
  const [isShown, setIsShown] = React.useState(false)
  const queryClient = useQueryClient()

  const { currentMonth, chapters, daysToNext } = data
  const month = USERSHIP_MONTHS[currentMonth - 1]
  const chapter = chapters[currentMonth - 1]
  const stories = chapters.filter((c) => c.story)
  const isNewMonth = data.openedMonth < currentMonth

  // The opening is a Log entry, so it is remembered on every device
  const { mutate: createLog, isLoading: isOpening } = useCreateLog({
    onSuccess: () => {
      queryClient.setQueryData<UsershipYear>('/api/usership/year', (year) => ({
        ...(year || data),
        openedMonth: currentMonth,
      }))
      queryClient.invalidateQueries('/api/logs')
    },
  })

  React.useEffect(() => {
    const id = setTimeout(() => setIsShown(true), 100)
    return () => clearTimeout(id)
  }, [])

  const fade = cn(
    'opacity-0 transition-opacity duration-[1400ms]',
    isShown && 'opacity-100'
  )

  if (isNewMonth) {
    const last = currentMonth > 1 ? chapters[currentMonth - 2] : null
    return (
      <Block label={`Month ${currentMonth}:`} blockView className={fade}>
        <div className="mb-16">
          {month.name} {month.badge}
          <div>{month.affirmation}</div>
        </div>
        {last?.story && (
          <div className="mb-16">
            <div className="opacity-60">Your story of {USERSHIP_MONTHS[last.month - 1].name}:</div>
            <div>{last.story}</div>
          </div>
        )}
        <div className="mb-16 opacity-60">Opens: {month.opens}.</div>
        <Button
          disabled={isOpening}
          onClick={() =>
            createLog({
              text: `Month ${currentMonth} opened: ${month.name}. ${month.affirmation}`,
              event: 'usership_month_opened',
              metadata: { month: currentMonth },
            })
          }
        >
          Open month {currentMonth}
        </Button>
      </Block>
    )
  }

  const label = view === 'month' ? `Month ${currentMonth}:` : view === 'story' ? 'Story:' : 'Year:'
  const cycleView = () => {
    setStoryMonth(null)
    setView(NEXT_VIEW[view])
  }

  const storyIndex = storyMonth
    ? stories.findIndex((c) => c.month === storyMonth)
    : stories.length - 1
  const story = stories[storyIndex]

  return (
    <Block label={label} blockView onLabelClick={cycleView} className={fade}>
      {view === 'month' && (
        <div>
          <div>
            {month.name} {month.badge}
          </div>
          <div className="mb-16">{month.practice}</div>
          <div>
            Months unlocked: {currentMonth}/{USERSHIP_YEAR_MONTHS}
          </div>
          <div className="mb-16">{renderYearTrack(chapters.map((c) => c.depth))}</div>
          <div className="opacity-60">
            {data.yearComplete
              ? 'The year is complete. Every story is kept.'
              : getNextStep(chapter.counts)}
            {daysToNext !== null &&
              ` Month ${currentMonth + 1} in ${daysToNext} ${daysToNext === 1 ? 'day' : 'days'}.`}
          </div>
        </div>
      )}

      {view === 'story' && !story && (
        <div>
          Your first story arrives in {daysToNext} {daysToNext === 1 ? 'day' : 'days'}.
        </div>
      )}
      {view === 'story' && story && (
        <div>
          <div>
            {USERSHIP_MONTHS[story.month - 1].name} {USERSHIP_MONTHS[story.month - 1].badge}
          </div>
          <div className="mb-16">{story.story}</div>
          <div className="opacity-60">
            Month {story.month}. {story.entries} {story.entries === 1 ? 'entry' : 'entries'},
            compressed to {countWords(story.story!)} words.
          </div>
          {stories.length > 1 && (
            <div className="flex gap-8 mt-16">
              <Button
                disabled={storyIndex === 0}
                onClick={() => setStoryMonth(stories[storyIndex - 1].month)}
              >
                Earlier
              </Button>
              <Button
                disabled={storyIndex === stories.length - 1}
                onClick={() => setStoryMonth(stories[storyIndex + 1].month)}
              >
                Later
              </Button>
            </div>
          )}
        </div>
      )}

      {view === 'year' && (
        <div>
          {USERSHIP_MONTHS.map((m) => {
            const unlocked = chapters[m.month - 1]
            return (
              <div key={m.month} className={cn('flex gap-8', !unlocked && 'opacity-40')}>
                <span className="w-24">{m.month}</span>
                <span className="w-[120px]">{unlocked ? m.name : '·'}</span>
                <span>{unlocked ? m.badge : ''}</span>
              </div>
            )
          })}
        </div>
      )}
    </Block>
  )
}
