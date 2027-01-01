/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import {
  PracticeCounts,
  USERSHIP_FOLDS,
  USERSHIP_MONTHS,
  USERSHIP_YEAR_MONTHS,
  UsershipChapter,
  UsershipFold,
  UsershipYear,
  YEAR_AFFIRMATION,
  monthRange,
  renderYearTrack,
} from '#shared/constants/usership-year'

/**
 * The Year Book: the compressed year as an object. One self-contained page
 * that gains a sheet when a month closes, and prints on A5.
 *
 * It holds only stories, never raw entries, so a printed copy left on a table
 * shows what the Month widget shows and nothing more.
 */

export type YearBookInput = {
  name: string
  year: UsershipYear
  /** Omitted for the demo, whose months have no calendar dates */
  start?: Date
  timeZone?: string | null
  /** CSP nonces of the response that carries the page */
  nonce: { script: string; style: string }
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}
export const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ESCAPES[c])

const STYLE = `
@page { size: A5; margin: 16mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font: 16px/1.5 Arial, Helvetica, sans-serif; color: #333; background: #fff; }
main { max-width: 480px; margin: 0 auto; padding: 0 24px; }
section { min-height: 100vh; padding: 64px 0; display: flex; flex-direction: column; }
section + section { border-top: 1px solid #ddd; }
h1, h2 { font-size: inherit; font-weight: inherit; }
p { margin-top: 24px; }
.quiet { color: #707070; }
.foot { margin-top: auto; padding-top: 48px; }
button { font: inherit; color: inherit; background: none; border: 1px solid #333;
  border-radius: 4px; padding: 6px 18px; min-height: 42px; margin-top: 24px; cursor: pointer; }
@media print {
  body { font-size: 11pt; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  main { max-width: none; padding: 0; }
  section { min-height: 0; height: 176mm; padding: 0; break-after: page; break-inside: avoid; }
  section:last-child { break-after: auto; }
  section + section { border: 0; }
  button { display: none; }
}`

const DATE = new Intl.DateTimeFormat('en-US', {
  month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
})

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

function describePractice(c: PracticeCounts): string {
  const parts = [
    c.journal && plural(c.journal, 'journal entry', 'journal entries'),
    c.checkIns && plural(c.checkIns, 'check-in'),
    c.care && plural(c.care, 'self-care practice'),
    c.memories && plural(c.memories, 'Memory answer'),
  ].filter(Boolean)
  return parts.length ? `${parts.join(', ')}.` : 'A quiet month.'
}

/** Months whose page is written: completed ones only. */
export const writtenChapters = (year: UsershipYear): UsershipChapter[] =>
  year.chapters.filter((c) => c.story)

export function renderYearBook({ name, year, start, timeZone, nonce }: YearBookInput): string {
  const e = escapeHtml
  const written = writtenChapters(year)
  const yearFold = year.folds.find((f) => f.id === 'year')
  const dates = (first: number, last: number) => {
    if (!start) return ''
    const from = DATE.format(monthRange(start, first - 1, timeZone).first)
    const to = DATE.format(monthRange(start, last - 1, timeZone).last)
    return `<div class="quiet">${from} to ${to}</div>`
  }

  const cover = `<section>
<h1>${e(name)}</h1>
<div>Year One</div>
${written.length ? dates(1, written.length) : ''}
<p>${renderYearTrack(written.map((c) => c.depth))}</p>
<div>Pages written: ${written.length}/${USERSHIP_YEAR_MONTHS}</div>
<div><button id="print" type="button">Print or save as PDF</button></div>
<div class="foot quiet">LOT®</div>
</section>`

  const foldPage = (fold: UsershipFold, title: string, note: string) => `<section>
<h2>${e(title)}</h2>
<div class="quiet">${e(note)}</div>
<p>${e(fold.story)}</p>
</section>`

  const monthPage = (c: UsershipChapter) => {
    const month = USERSHIP_MONTHS[c.month - 1]
    return `<section>
<h2>${c.month}. ${e(month.name)} ${month.badge}</h2>
${dates(c.month, c.month)}
<p class="quiet">${e(month.affirmation)}</p>
<p>${e(c.story!)}</p>
<div class="foot quiet">${describePractice(c.counts)}</div>
</section>`
  }

  // Read from the top down: the year, then each season, then its months
  const pages = [cover]
  if (yearFold) pages.push(foldPage(yearFold, 'Year One', 'Twelve months in one'))
  for (const season of USERSHIP_FOLDS.filter((f) => f.id !== 'year')) {
    const fold = year.folds.find((f) => f.id === season.id)
    const names = USERSHIP_MONTHS.slice(season.from - 1, season.to).map((m) => m.name)
    if (fold) pages.push(foldPage(fold, season.name, names.join(', ')))
    pages.push(
      ...written.filter((c) => c.month >= season.from && c.month <= season.to).map(monthPage)
    )
  }
  const next = written.length + 1
  const closing = year.yearComplete
    ? YEAR_AFFIRMATION
    : `Page ${next} is being written.${
        year.daysToNext === null ? '' : ` It arrives in ${plural(year.daysToNext, 'day')}.`
      }`
  pages.push(`<section><div>${e(closing)}</div><div class="foot quiet">LOT®</div></section>`)

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${e(name)}, Year One</title>
<style nonce="${nonce.style}">${STYLE}</style>
</head>
<body>
<main>
${pages.join('\n')}
</main>
<script nonce="${nonce.script}">document.getElementById('print').onclick = () => window.print()</script>
</body>
</html>`
}
