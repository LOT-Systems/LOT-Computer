/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { cn } from '#client/utils'
import {
  describeCompression,
  getUsershipMonth,
  USERSHIP_YEAR,
  type UsershipChapter,
  type UsershipEvolution,
} from '#shared/utils/usership'

export function ChapterText({ chapter }: { chapter: UsershipChapter }) {
  return (
    <div>
      <div className="mb-8">
        Month {chapter.month}. {chapter.title}
        {chapter.span === 3 && `, closing ${chapter.act}`}
      </div>
      <div className="mb-8">{chapter.text}</div>
      {chapter.entries > 0 && chapter.source !== 'record' && (
        <div className="opacity-60">
          {describeCompression(chapter.entries, chapter.span, chapter.text)}
        </div>
      )}
    </div>
  )
}

/**
 * "Months unlocked: 3/12", a row of twelve seals, and the chapter behind the
 * selected seal. Used by the Usership widget and the demo profile.
 */
export function UsershipYear({
  completed,
  unlocked,
  chapters,
}: Pick<UsershipEvolution, 'completed' | 'unlocked' | 'chapters'>) {
  const latest = chapters[chapters.length - 1]
  const [selected, setSelected] = React.useState(latest?.month)
  const chapter = chapters.find((c) => c.month === selected) || latest

  // Year one shows months 1-12. Later the row rolls: the last twelve finished months.
  const first = Math.max(1, completed - 11)

  return (
    <div>
      <div className="mb-8">Months unlocked: {unlocked}/12</div>
      <div className="flex flex-wrap -ml-8 mb-16">
        {USERSHIP_YEAR.map((_, i) => {
          const month = first + i
          const def = getUsershipMonth(month)
          const hasChapter = month <= completed
          const isOpen = hasChapter || month === completed + 1
          return (
            <button
              key={month}
              type="button"
              disabled={!hasChapter}
              aria-pressed={hasChapter ? month === chapter?.month : undefined}
              aria-label={
                hasChapter ? `Month ${month}, ${def.title}. Read chapter`
                : isOpen ? `Month ${month}, ${def.title}. In progress`
                : `Month ${month}. Not open yet`
              }
              className={cn(
                'w-32 h-32 text-center rounded transition-opacity',
                hasChapter && 'cursor-pointer grid-fill-hover',
                !isOpen ? 'opacity-30'
                : hasChapter && month !== chapter?.month ? 'opacity-60'
                : 'opacity-100'
              )}
              onClick={() => setSelected(month)}
            >
              {isOpen ? def.seal : '–'}
            </button>
          )
        })}
      </div>
      {chapter && <ChapterText chapter={chapter} />}
    </div>
  )
}
