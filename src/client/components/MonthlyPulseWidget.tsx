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
import { useUsershipYear } from '#client/queries'
import { Block, Button } from '#client/components/ui'
import { UserTag } from '#shared/types'
import { MONTHS_IN_YEAR } from '#shared/utils/usershipYear'
import { UsershipYearView } from './UsershipYearView'

const storageKey = (userId: string) => `lot_pulse_${userId}`

// The year itself lives on the server. Only "already greeted" is per device.
function getGreetedMonth(userId: string): number {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) || '{}').dismissedMonth ?? 0
  } catch {
    return 0
  }
}

function saveGreetedMonth(userId: string, month: number) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify({ dismissedMonth: month }))
  } catch {}
}

/**
 * Months — the Usership year.
 * A new month greets once with the chapter of the month just closed, then
 * settles into one line. The label opens the full year.
 */
export const MonthlyPulseWidget: React.FC = () => {
  const user = useStore(me)
  const isUsership = !!user?.tags.some(
    (t) => t.toLowerCase() === UserTag.Usership.toLowerCase()
  )
  const { data: year } = useUsershipYear({ enabled: isUsership })
  const [isYearOpen, setIsYearOpen] = React.useState(false)
  const [, rerender] = React.useReducer((x: number) => x + 1, 0)

  if (!user || !isUsership || !year) return null

  // 1–12 while the year runs, 13 once it is complete
  const position = year.isComplete ? MONTHS_IN_YEAR + 1 : year.unlocked
  const isGreeting = getGreetedMonth(user.id) !== position
  const current = year.months[year.unlocked - 1]
  const closed = year.isComplete ? null : year.months[year.unlocked - 2]
  const progress = `${year.unlocked}/${MONTHS_IN_YEAR}`

  if (isGreeting) {
    return (
      <Block label={year.isComplete ? 'One year:' : `Month ${current.number}:`} blockView>
        {year.isComplete ? (
          <div className="mb-16">{year.yearStory}</div>
        ) : (
          <>
            {closed && (
              <div className="mb-16">
                <div className="mb-4">
                  {closed.mark} {closed.name} is complete.
                </div>
                <div>{closed.chapter}</div>
              </div>
            )}
            <div className="mb-16">
              <div>
                {current.name} opens. {current.affirmation}
              </div>
              <div>{current.practice}</div>
            </div>
          </>
        )}
        <div className="mb-16 opacity-60">Months unlocked: {progress}</div>
        <Button
          onClick={() => {
            saveGreetedMonth(user.id, position)
            rerender()
          }}
        >
          Continue
        </Button>
      </Block>
    )
  }

  return (
    <Block
      label={isYearOpen ? 'Year:' : 'Months unlocked:'}
      blockView
      onLabelClick={() => setIsYearOpen(!isYearOpen)}
    >
      {isYearOpen ? (
        <UsershipYearView year={year} />
      ) : (
        <div>
          {progress}
          {!year.isComplete && ` • ${current.name}. ${current.practice}`}
        </div>
      )}
    </Block>
  )
}
