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
  BadgeDepth,
  UsershipChapter,
  getFirstLine,
  getUsershipMonth,
} from '#shared/constants/usership-year'

const SCOPE_LABEL = { month: 'One month', season: 'Three months', year: 'Twelve months' }

const BADGE_FILL: Record<BadgeDepth, string | undefined> = {
  held: undefined,
  practised: 'linear-gradient(to right, currentColor 50%, transparent 50%)',
  full: 'linear-gradient(currentColor, currentColor)',
}

/** One badge per completed month: empty, half or filled, by practice. */
export const MonthBadges: React.FC<{
  chapters: UsershipChapter[]
  selected?: number
  onSelect: (position: number) => void
}> = ({ chapters, selected, onSelect }) => (
  <div className="flex flex-wrap -ml-4 -mt-4">
    {chapters.map((c, i) => (
      <button
        key={c.index}
        type="button"
        aria-label={`Month ${c.month}, ${getUsershipMonth(c.month).name}, ${c.depth}`}
        aria-pressed={i === selected}
        onClick={() => onSelect(i)}
        className={cn(
          'px-4 py-8 rounded cursor-pointer grid-fill-hover',
          i !== selected && 'opacity-40'
        )}
      >
        <span
          className="block w-8 h-8 box-content border border-current rounded-full"
          style={{ backgroundImage: BADGE_FILL[c.depth] }}
        />
      </button>
    ))}
  </div>
)

/** One compressed month: name, paragraph, and what it was made from. */
export const Chapter: React.FC<{
  chapter: UsershipChapter
  chapters: UsershipChapter[]
}> = ({ chapter, chapters }) => {
  const { source, scope, month } = chapter
  const firstLine = getFirstLine(chapter, chapters)
  return (
    <div>
      <div className="mb-8">
        {month}. {getUsershipMonth(month).name}
      </div>
      <div>{chapter.story}</div>
      {firstLine && <div className="opacity-60 mt-8">In month 1: {firstLine}</div>}
      {source.entries > 0 && (
        <div className="opacity-40 mt-8">
          {SCOPE_LABEL[scope]}, {source.entries} entries, {source.words.toLocaleString()} words, one
          paragraph.
        </div>
      )}
    </div>
  )
}

/** The whole year, one paragraph at a time. Opens on the latest chapter. */
export const UsershipChapters: React.FC<{ chapters: UsershipChapter[] }> = ({ chapters }) => {
  const [selected, setSelected] = React.useState(chapters.length - 1)
  const position = Math.min(selected, chapters.length - 1)
  const chapter = chapters[position]
  if (!chapter) return null
  return (
    <div>
      <MonthBadges chapters={chapters} selected={position} onSelect={setSelected} />
      <div className="mt-4">
        <Chapter chapter={chapter} chapters={chapters} />
      </div>
    </div>
  )
}
