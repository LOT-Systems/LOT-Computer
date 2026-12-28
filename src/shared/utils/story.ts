/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log story command — grammar shared by the client (when to fire) and the
 * server (what window to compress). Pure: no DOM, no database.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIOD_DAYS: Record<StoryPeriod, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

const PERIOD_ALIASES = new Map<string, StoryPeriod>([
  ['day', 'day'], ['today', 'day'], ['daily', 'day'],
  ['week', 'week'], ['weekly', 'week'],
  ['month', 'month'], ['monthly', 'month'],
  ['year', 'year'], ['yearly', 'year'], ['annual', 'year'],
])

export function normalizeStoryPeriod(value: unknown): StoryPeriod {
  return PERIOD_ALIASES.get(String(value).toLowerCase()) ?? DEFAULT_STORY_PERIOD
}

/**
 * The period requested by a `/story [period]` command (or 📖), or null when
 * the text holds no such command. An unknown word after the command is journal
 * text, not an error: the default period applies.
 */
export function parseStoryCommand(text: string): StoryPeriod | null {
  const match = text.match(/(?:^|\s)(?:\/story(?![a-z0-9_])|📖)[^\S\n]*([a-z]*)/i)
  return match ? normalizeStoryPeriod(match[1]) : null
}

/** The question in a `/qi <question>` command, or null when there is none yet. */
export function parseQiCommand(text: string): string | null {
  const query = text.match(/(?:^|\s)\/qi[^\S\n]+(.+)/i)?.[1].trim()
  return query && query.length >= 2 ? query : null
}

const LEGACY_STORY_FALLBACK =
  'The system holds your data quietly. When the engine returns, your story will be here.'

/**
 * Reduces a note to the operator's own words. Slash commands are removed, and
 * so is machine output that earlier versions appended to the note itself
 * (📖 stories, 🕯️ scripture) and the Recipe widget's suggestions, which are
 * saved as notes. Without this the engine would read its own prose
 * back as if the operator had written it.
 */
export function stripMachineText(text: string, knownStories: string[] = []): string {
  if (/^(breakfast|lunch|dinner|snack|recipe) idea:/i.test(text)) return ''
  let out = text
  for (const story of [...knownStories, LEGACY_STORY_FALLBACK]) {
    if (story) out = out.split(`📖 ${story}`).join('')
  }
  return out
    .replace(/^📖 [\s\S]*$/m, '') // unknown story: length is unknowable, drop the rest
    .replace(/^🕯️? .*$/gmu, '')
    .replace(/(^|\s)\/story(?![a-z0-9_])(?:[^\S\n]+(?:day|today|daily|week|weekly|month|monthly|year|yearly|annual)\b)?/gi, '$1')
    .replace(/(^|\s)\/qi(?![a-z0-9_]).*/gi, '$1')
    .replace(/(^|\s)\/[a-z][a-z-]*(?=\s|$)/gi, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
