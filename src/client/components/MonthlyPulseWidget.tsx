/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useQueryClient } from 'react-query'
import { Block, Button } from '#client/components/ui'
import { JOURNEY_QUERY, useJourney, useReadJourneyChapter } from '#client/queries'
import { cn } from '#client/utils'
import {
  JOURNEY,
  JOURNEY_MONTHS,
  JourneyResponse,
  QUIET_AFFIRMATION,
  SEASON_SEALS,
  getJourneyBar,
} from '#shared/utils/journey'
import { JourneyChapterText, JourneyYear } from './JourneyYear'

type Step = 'month' | 'memory'

/**
 * The Usership year on the System tab.
 *
 * New month:  affirmation -> the month's Memory paragraph -> Keep.
 * All other days: one line, "Months unlocked: 3/12".
 */
export const MonthlyPulseWidget: React.FC = () => {
  const queryClient = useQueryClient()
  const { data } = useJourney()
  const { mutate: readChapter } = useReadJourneyChapter()

  const [step, setStep] = React.useState<Step>('month')
  const [isShown, setIsShown] = React.useState(false)
  const [isFading, setIsFading] = React.useState(false)

  const latest = data?.chapters[data.chapters.length - 1]
  const unreadMonth = latest && !latest.readAt ? latest.month : null

  React.useEffect(() => {
    if (!unreadMonth) return
    setStep('month')
    setIsFading(false)
    const timer = setTimeout(() => setIsShown(true), 100)
    return () => clearTimeout(timer)
  }, [unreadMonth])

  const fadeTimer = React.useRef<ReturnType<typeof setTimeout>>()
  React.useEffect(() => () => clearTimeout(fadeTimer.current), [])

  const onKeep = React.useCallback(() => {
    if (!unreadMonth || isFading) return
    readChapter({ month: unreadMonth })
    setIsFading(true)
    fadeTimer.current = setTimeout(() => {
      const readAt = new Date().toISOString()
      queryClient.setQueryData<JourneyResponse | undefined>([JOURNEY_QUERY], (old) =>
        old && {
          ...old,
          chapters: old.chapters.map((c) => (c.month === unreadMonth ? { ...c, readAt } : c)),
        }
      )
    }, 1400)
  }, [unreadMonth, isFading, readChapter, queryClient])

  if (!data?.hasUsership) return null

  if (!latest || !unreadMonth) {
    return (
      <JourneyYear
        monthsUnlocked={data.monthsUnlocked}
        chapters={data.chapters}
        current={data.current}
      />
    )
  }

  const { title, affirmation } = JOURNEY[unreadMonth - 1]
  const seal = SEASON_SEALS[unreadMonth]

  return (
    <div
      className={cn(
        'transition-opacity duration-[1400ms]',
        isShown && !isFading ? 'opacity-100' : 'opacity-0'
      )}
    >
      <Block
        label={step === 'month' ? `Month ${unreadMonth}:` : 'Memory:'}
        blockView
        onLabelClick={() => setStep(step === 'month' ? 'memory' : 'month')}
      >
        {step === 'month' ? (
          <div>
            <div>
              {title}
              {seal && ` ${seal}`}
            </div>
            <div className="mb-16">
              {latest.fill === 'quiet' ? QUIET_AFFIRMATION : affirmation}
            </div>
            <div className="mb-16 opacity-60">
              Months unlocked: {unreadMonth}/{JOURNEY_MONTHS}{' '}
              <span className="whitespace-nowrap" aria-hidden="true">{getJourneyBar(unreadMonth)}</span>
            </div>
            <Button onClick={() => setStep('memory')}>Read</Button>
          </div>
        ) : (
          <div>
            <div className="mb-16">
              <JourneyChapterText chapter={latest} first={data.chapters[0]} />
            </div>
            <Button onClick={onKeep}>Keep</Button>
          </div>
        )}
      </Block>
    </div>
  )
}
