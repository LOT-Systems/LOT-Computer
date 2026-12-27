/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { cn } from '#client/utils'
import type { UsershipYear } from '#shared/utils/usershipYear'

/** Twelve marks, one per month. Complete months open their chapter. */
export const UsershipYearView: React.FC<{ year: UsershipYear }> = ({ year }) => {
  const completed = year.months.filter((x) => x.state === 'complete')
  // null = the year story, shown first once the year is complete
  const [selected, setSelected] = React.useState<number | null>(
    year.isComplete ? null : completed[completed.length - 1]?.number ?? null
  )
  const month = completed.find((x) => x.number === selected)

  return (
    <div>
      <div className="flex flex-wrap -ml-4 mb-8">
        {year.months.map((x) => (
          <button
            key={x.number}
            type="button"
            disabled={x.state !== 'complete'}
            aria-label={`Month ${x.number}, ${x.name}, ${x.state}`}
            aria-pressed={x.number === selected}
            onClick={() =>
              setSelected(x.number === selected && year.isComplete ? null : x.number)
            }
            className={cn(
              'px-4 rounded',
              x.state === 'complete' && 'cursor-pointer grid-fill-hover',
              x.state === 'ahead' && 'opacity-30',
              x.number === selected && 'underline'
            )}
          >
            {x.mark}
          </button>
        ))}
      </div>
      {month ? (
        <div>
          <div className="mb-4">
            {month.number}. {month.name}
          </div>
          <div>{month.chapter}</div>
        </div>
      ) : (
        <div>{year.yearStory ?? 'Your first chapter arrives when this month closes.'}</div>
      )}
    </div>
  )
}
