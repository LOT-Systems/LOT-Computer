/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { Block, Button } from '#client/components/ui'
import { getOpenedName } from '#client/utils/demoMonths'
import { JOURNEY, JOURNEY_MONTHS, JourneyChapter, SEASON_SEALS } from '#shared/utils/journey'
import { JourneyChapterText } from './JourneyYear'

type Props = {
  month: number
  /** Chapters sealed by this month, oldest first. */
  chapters: JourneyChapter[]
  onChange: (month: number) => void
}

/** Walks the demo account through its year, from a bare first day to the finished system. */
export const DemoMonthWalk: React.FC<Props> = ({ month, chapters, onChange }) => {
  const chapter = chapters.find((c) => c.month === month)
  const content = JOURNEY[month - 1]

  return (
    <div>
      <Block label={content ? `Month ${month}:` : 'Day 1:'} blockView>
        {/* Buttons come first, so they hold still while the year moves under them. */}
        <div className="flex gap-8 mb-16">
          <Button disabled={month === 0} onClick={() => onChange(0)}>
            Day 1
          </Button>
          <Button disabled={month === 0} onClick={() => onChange(month - 1)}>
            Earlier
          </Button>
          <Button disabled={month === JOURNEY_MONTHS} onClick={() => onChange(month + 1)}>
            Later
          </Button>
        </div>
        {content ? (
          <div>
            <div>
              {content.title}
              {SEASON_SEALS[month] && ` ${SEASON_SEALS[month]}`}
            </div>
            <div>{content.affirmation}</div>
            <div className="opacity-60">Opened: {getOpenedName(month)}.</div>
          </div>
        ) : (
          <div>
            <div>The system knows a name, a city and the hour.</div>
            <div className="opacity-60">Twelve months are ahead.</div>
          </div>
        )}
      </Block>
      {chapter && (
        <Block label="Memory:" blockView className="mt-16">
          <JourneyChapterText chapter={chapter} first={chapters[0]} />
        </Block>
      )}
    </div>
  )
}
