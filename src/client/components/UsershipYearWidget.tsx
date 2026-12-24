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
import { useKeepUsershipMonth, useUsershipYear } from '#client/queries'
import { USERSHIP_MONTHS, USERSHIP_YEAR } from '#shared/constants/usership-year'
import { UserTag, type UsershipChapter, type UsershipYear } from '#shared/types'

/** The year in twelve characters, with its one-line compression. */
export const UsershipLine: React.FC<{ year: UsershipYear }> = ({ year }) => (
  <div>
    <div
      role="img"
      aria-label={`${year.chapters.length} of ${USERSHIP_MONTHS} months written`}
      className="flex gap-x-8"
    >
      {[...year.line].map((mark, i) => (
        <span key={i} aria-hidden="true" className="w-8 text-center">
          {mark}
        </span>
      ))}
    </div>
    {year.compressed && <div className="mt-8">{year.compressed}</div>}
  </div>
)

/** Closed months, newest first. Tap a month to read its chapter. */
export const UsershipChapters: React.FC<{ chapters: UsershipChapter[] }> = ({
  chapters,
}) => {
  const [open, setOpen] = React.useState<number | null>(
    chapters[chapters.length - 1]?.number ?? null
  )
  return (
    <div className="flex flex-col">
      {[...chapters].reverse().map((chapter) => {
        const isOpen = open === chapter.number
        return (
          <div key={chapter.number}>
            <button
              type="button"
              aria-expanded={isOpen}
              className="-ml-4 px-4 rounded cursor-pointer grid-fill-hover text-left"
              onClick={() => setOpen(isOpen ? null : chapter.number)}
            >
              {chapter.number}. {chapter.name} {chapter.badge}
            </button>
            {isOpen && (
              <div className="mt-8 mb-16">
                <div>{chapter.story}</div>
                <div className="mt-8 opacity-60">{chapter.affirmation}</div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

type View = 'months' | 'chapters' | 'year'

const NEXT_VIEW: Record<View, View> = {
  months: 'chapters',
  chapters: 'year',
  year: 'months',
}

const LABEL: Record<View, string> = {
  months: 'Months unlocked:',
  chapters: 'Chapters:',
  year: 'Year:',
}

const FADE_MS = 1400

/**
 * Usership Year — the paid year, one chapter a month.
 * A newly closed month is delivered first and waits until it is kept.
 * Label cycles: Months unlocked → Chapters → Year
 */
const UsershipYearInner: React.FC = () => {
  const queryClient = useQueryClient()
  const { data: year } = useUsershipYear()
  const { mutate: keep, isLoading: isKeeping, isError } = useKeepUsershipMonth()
  const [view, setView] = React.useState<View>('months')
  const [isFading, setIsFading] = React.useState(false)
  const timer = React.useRef<ReturnType<typeof setTimeout>>()

  React.useEffect(() => () => clearTimeout(timer.current), [])

  if (!year) return null

  const latest = year.chapters[year.chapters.length - 1]
  const isDelivering = !!latest && !latest.kept

  const onKeep = () => {
    keep(
      { month: latest.number },
      {
        onSuccess: (next) => {
          setIsFading(true)
          timer.current = setTimeout(() => {
            queryClient.setQueryData(['/api/usership/year'], next)
            queryClient.invalidateQueries(['/api/logs'])
            setIsFading(false)
          }, FADE_MS)
        },
      }
    )
  }

  if (isDelivering) {
    return (
      <Block
        label={`Month ${latest.number}:`}
        blockView
        className={cn(
          'transition-opacity duration-[1400ms]',
          isFading ? 'opacity-0' : 'opacity-100'
        )}
      >
        <div className="mb-8">
          {latest.name} {latest.badge}
        </div>
        <div className="mb-8">{latest.story}</div>
        <div className="mb-16 opacity-60">{latest.affirmation}</div>
        {isError && <div className="mb-16">Not saved. Try again.</div>}
        <Button onClick={onKeep} disabled={isKeeping || isFading}>
          Keep
        </Button>
      </Block>
    )
  }

  const month = USERSHIP_YEAR[year.current - 1]

  return (
    <Block
      label={LABEL[view]}
      blockView
      // Nothing to cycle through until the first month has closed
      onLabelClick={latest ? () => setView(NEXT_VIEW[view]) : undefined}
    >
      {view === 'months' && (
        <div>
          <div>
            {year.unlocked}/{USERSHIP_MONTHS}
          </div>
          <div className="mt-8">
            {year.complete
              ? `${month.name}. ${month.affirmation}`
              : `${month.name}. ${month.opening}`}
          </div>
          <div className="mt-8 opacity-60">
            Day {year.day}
            {year.daysToNext !== null &&
              (year.current < USERSHIP_MONTHS
                ? `. Month ${year.current + 1} opens in ${year.daysToNext} ${year.daysToNext === 1 ? 'day' : 'days'}.`
                : `. The year closes in ${year.daysToNext} ${year.daysToNext === 1 ? 'day' : 'days'}.`)}
          </div>
        </div>
      )}
      {view === 'chapters' && <UsershipChapters chapters={year.chapters} />}
      {view === 'year' && <UsershipLine year={year} />}
    </Block>
  )
}

export const UsershipYearWidget: React.FC = () => {
  const user = useStore(me)
  const isUsership = user?.tags.some(
    (tag) => tag.toLowerCase() === UserTag.Usership.toLowerCase()
  )
  return isUsership ? <UsershipYearInner /> : null
}
