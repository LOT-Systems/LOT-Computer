/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { Block } from '#client/components/ui'
import { cn } from '#client/utils'
import {
  FILL_SYMBOL,
  JOURNEY,
  JOURNEY_MONTHS,
  JourneyChapter,
  JourneyResponse,
  SEASON_SEALS,
  describeCompression,
  describeStats,
  getJourneyBar,
} from '#shared/utils/journey'

/** One sealed month: the paragraph, then the record it was compressed from. */
export const JourneyChapterText: React.FC<{ chapter: JourneyChapter }> = ({ chapter }) => {
  const compression = describeCompression(chapter)
  return (
    <div>
      <div>{chapter.story}</div>
      <div className="mt-8 opacity-60">
        <div>{describeStats(chapter.stats)}</div>
        {compression && <div>{compression}</div>}
      </div>
    </div>
  )
}

type Props = {
  monthsUnlocked: number
  chapters: JourneyChapter[]
  current?: JourneyResponse['current']
}

/**
 * The year at rest: one line, "Months unlocked: 3/12". It opens into twelve
 * rows, and each sealed row opens into its chapter.
 */
export const JourneyYear: React.FC<Props> = ({ monthsUnlocked, chapters, current }) => {
  const [isOpen, setIsOpen] = React.useState(false)
  const [openMonth, setOpenMonth] = React.useState<number | null>(null)
  const toggle = () => setIsOpen(!isOpen)

  return (
    <div>
      <Block label="Months unlocked:" onLabelClick={toggle} onChildrenClick={toggle}>
        {monthsUnlocked}/{JOURNEY_MONTHS}{' '}
        <span className="whitespace-nowrap" aria-hidden="true">{getJourneyBar(monthsUnlocked)}</span>
      </Block>

      {isOpen &&
        JOURNEY.map(({ month, season, title }) => {
          const chapter = chapters.find((c) => c.month === month)
          const isNewSeason = month % 3 === 1
          const label = isNewSeason ? `${season}:` : ''

          if (chapter) {
            const isChapterOpen = openMonth === month
            return (
              <Block key={month} label={label} blockView className={cn(isNewSeason && 'mt-8')}>
                <button
                  type="button"
                  aria-expanded={isChapterOpen}
                  className="block w-full text-left cursor-pointer"
                  onClick={() => setOpenMonth(isChapterOpen ? null : month)}
                >
                  {FILL_SYMBOL[chapter.fill]} {month}. {title}
                  {SEASON_SEALS[month] && ` ${SEASON_SEALS[month]}`}
                </button>
                {isChapterOpen && (
                  <div className="mt-8 mb-16">
                    <JourneyChapterText chapter={chapter} />
                  </div>
                )}
              </Block>
            )
          }

          return (
            <Block key={month} label={label} blockView className={cn(isNewSeason && 'mt-8')}>
              {current?.month === month ? (
                <div>
                  <div>
                    {FILL_SYMBOL[current.fill]} {month}. {title}, day {current.day} of {current.days}
                  </div>
                  <div className="opacity-60">{describeStats(current.stats)}</div>
                </div>
              ) : (
                <div className="opacity-40">
                  · {month}. {title}
                </div>
              )}
            </Block>
          )
        })}
    </div>
  )
}
