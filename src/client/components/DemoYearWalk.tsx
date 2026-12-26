/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */
import * as React from 'react'
import { Block, Button } from '#client/components/ui'
import { getSectionOpenedIn } from '#client/utils/demoYear'
import { MONTHS_IN_YEAR, getUsershipMonth } from '#shared/constants/usership-year'

/** Steps the demo account through its year, from a bare first day to the full OS. */
export const DemoYearWalk: React.FC<{
  month: number
  onChange: (month: number) => void
}> = ({ month, onChange }) => {
  const opened = getSectionOpenedIn(month)
  return (
    <Block label={month === 0 ? 'Day 1:' : `Month ${month}:`} blockView>
      {/* Buttons come first, so they hold still while the page changes below. */}
      <div className="flex flex-wrap gap-8 mb-16">
        <Button disabled={month === 0} onClick={() => onChange(0)}>
          Day 1
        </Button>
        <Button disabled={month === 0} onClick={() => onChange(month - 1)}>
          Earlier
        </Button>
        <Button disabled={month === MONTHS_IN_YEAR} onClick={() => onChange(month + 1)}>
          Later
        </Button>
      </div>
      {month === 0 ? (
        <div>The system knows a name, a city and the hour.</div>
      ) : (
        <div>{getUsershipMonth(month).affirmation}</div>
      )}
      {opened && <div className="opacity-40 mt-8">Opened: {opened}.</div>}
    </Block>
  )
}
