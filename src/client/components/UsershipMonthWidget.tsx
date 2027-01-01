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
  UsershipFold,
  UsershipYear,
  YEAR_AFFIRMATION,
  YEAR_CLOSED_MONTH,
  countWords,
  getFoldSpec,
  getNextStep,
  renderYearTrack,
} from '#shared/constants/usership-year'

type View = 'month' | 'story' | 'season' | 'year'

const NEXT_VIEW: Record<View, View> = {
  month: 'story',
  story: 'season',
  season: 'year',
  year: 'month',
}

/** "Arrival, Rhythm, Pattern. 3 stories, folded to 52 words." */
function describeFold(fold: UsershipFold): string {
  const words = countWords(fold.story)
  if (fold.id === 'year') return `${fold.entries} entries, 12 months, 4 seasons, ${words} words.`
  const { from, to } = getFoldSpec(fold.id)
  const names = USERSHIP_MONTHS.slice(from - 1, to).map((m) => m.name)
  return `${names.join(', ')}. ${names.length} stories, folded to ${words} words.`
}

/** The finished pages as one printable document */
const OpenBook: React.FC<{ className?: string }> = ({ className }) => (
  <Button href="/api/usership/book" target="_blank" className={className}>
    Open the book
  </Button>
)

const Pager: React.FC<{ index: number; count: number; onChange: (index: number) => void }> = ({
  index,
  count,
  onChange,
}) =>
  count > 1 ? (
    <div className="flex gap-8 mt-16">
      <Button disabled={index === 0} onClick={() => onChange(index - 1)}>
        Earlier
      </Button>
      <Button disabled={index === count - 1} onClick={() => onChange(index + 1)}>
        Later
      </Button>
    </div>
  ) : null

/**
 * Usership Month: the twelve-month year, one month at a time.
 * Pattern: Month → Story → Season → Year
 * A newly opened month greets the person first, with last month's story. When
 * a season closes, its three stories arrive folded into one; after month 12
 * the whole year does.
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
  // null follows the latest one
  const [page, setPage] = React.useState<number | null>(null)
  const [isShown, setIsShown] = React.useState(false)
  const queryClient = useQueryClient()

  const { currentMonth, chapters, folds, daysToNext } = data
  const month = USERSHIP_MONTHS[currentMonth - 1]
  const chapter = chapters[currentMonth - 1]
  const stories = chapters.filter((c) => c.story)
  const yearFold = folds.find((f) => f.id === 'year')
  // A finished year is received once, in place of any month left unopened
  const monthToOpen = yearFold ? YEAR_CLOSED_MONTH : currentMonth
  const isNewMonth = data.openedMonth < monthToOpen

  // The opening is a Log entry, so it is remembered on every device
  const { mutate: createLog, isLoading: isOpening } = useCreateLog({
    onSuccess: () => {
      queryClient.setQueryData<UsershipYear>('/api/usership/year', (year) => ({
        ...(year || data),
        openedMonth: monthToOpen,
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

  if (isNewMonth && yearFold) {
    return (
      <Block label="Year One:" blockView className={fade}>
        <div className="mb-16">
          {renderYearTrack(chapters.map((c) => c.depth))}
          <div>{YEAR_AFFIRMATION}</div>
        </div>
        <div className="mb-16">{yearFold.story}</div>
        <div className="mb-16 opacity-60">{describeFold(yearFold)}</div>
        <Button
          disabled={isOpening}
          onClick={() =>
            createLog({
              text: `Year One complete. ${YEAR_AFFIRMATION}`,
              event: 'usership_month_opened',
              metadata: { month: YEAR_CLOSED_MONTH },
            })
          }
        >
          Keep the year
        </Button>
      </Block>
    )
  }

  if (isNewMonth) {
    const last = currentMonth > 1 ? chapters[currentMonth - 2] : null
    const closedSeason = folds.find((f) => getFoldSpec(f.id).to === currentMonth - 1)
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
        {closedSeason && (
          <div className="mb-16">
            <div className="opacity-60">{getFoldSpec(closedSeason.id).name}, three months in one:</div>
            <div>{closedSeason.story}</div>
          </div>
        )}
        {last?.story && (
          <div className="mb-16 opacity-60">
            Page {last.month} of {USERSHIP_YEAR_MONTHS} is in your book.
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

  const labels: Record<View, string> = {
    month: `Month ${currentMonth}:`,
    story: 'Story:',
    season: 'Season:',
    year: 'Year:',
  }
  const cycleView = () => {
    setPage(null)
    // Nothing is folded before month 4
    setView(view === 'story' && !folds.length ? 'year' : NEXT_VIEW[view])
  }

  const storyIndex = page ?? stories.length - 1
  const story = stories[storyIndex]
  const foldIndex = page ?? folds.length - 1
  const fold = folds[foldIndex]

  return (
    <Block label={labels[view]} blockView onLabelClick={cycleView} className={fade}>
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
          <Pager index={storyIndex} count={stories.length} onChange={setPage} />
          <OpenBook className="mt-16" />
        </div>
      )}

      {view === 'season' && fold && (
        <div>
          <div>{getFoldSpec(fold.id).name}</div>
          <div className="mb-16">{fold.story}</div>
          <div className="opacity-60">{describeFold(fold)}</div>
          <Pager index={foldIndex} count={folds.length} onChange={setPage} />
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
          {stories.length > 0 && <OpenBook className="mt-16" />}
        </div>
      )}
    </Block>
  )
}
