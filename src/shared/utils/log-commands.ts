/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log command registry — the single source of truth for every slash
 * command the Log understands. Detection, the /system screen and the
 * server-side text cleanup all read this list, so a command cannot
 * exist without being documented or be documented without existing.
 *
 * Pure module: no DOM, no stores, no database.
 */

export type LogTrigger =
  | 'toggle-synth'
  | 'ai-scan'
  | 'silent-mode'
  | 'breathe'
  | 'force-fast'
  | 'radio-toggle'
  | 'night-mode'
  | 'prayer-mode'
  | 'freeze-widgets'
  | 'qos-report'
  | 'assembly-check'
  | 'phys-report'
  | 'qi-rfi'
  | 'system-help'
  | 'story-mode'
  | 'how-checkin'

export interface LogCommand {
  trigger: LogTrigger
  keywords: string[] // lower-case, no slash; the first one is shown in /system
  emojis: string[]
  argument?: string // shown in /system; the command waits for typing to settle
  help: string
}

export const LOG_COMMANDS: LogCommand[] = [
  { trigger: 'system-help',    keywords: ['system', 'commands'],         emojis: [],     help: 'All commands (this screen)' },
  { trigger: 'story-mode',     keywords: ['story'],                      emojis: ['📖'], argument: '[day|week|month|year]', help: 'Your compressed story' },
  { trigger: 'qi-rfi',         keywords: ['qi'],                         emojis: [],     argument: '[question]', help: 'Ask the Quantum Intelligence engine' },
  { trigger: 'prayer-mode',    keywords: ['prayer', 'candle'],           emojis: ['🕯️', '🕯'], help: 'Contextual scripture' },
  { trigger: 'how-checkin',    keywords: ['how'],                        emojis: [],     help: 'Open LOT AI check-in (System tab)' },
  { trigger: 'ai-scan',        keywords: ['scan', 'ai'],                 emojis: [],     help: 'System status overview' },
  { trigger: 'assembly-check', keywords: ['assembly', 'assemble'],       emojis: [],     help: 'Self-assembly module status' },
  { trigger: 'phys-report',    keywords: ['phys', 'cohort-report'],      emojis: [],     help: 'Physiological cohort report' },
  { trigger: 'qos-report',     keywords: ['qos', 'os-report'],           emojis: [],     help: 'Quantum OS state analysis' },
  { trigger: 'force-fast',     keywords: ['fast'],                       emojis: [],     help: 'Orthodox fasting calendar' },
  { trigger: 'breathe',        keywords: ['breathe', 'breath'],          emojis: [],     help: '4-2-6 breathing exercise' },
  { trigger: 'freeze-widgets', keywords: ['freeze', 'pause'],            emojis: ['🧊'], help: 'Pause and reflect protocol' },
  { trigger: 'silent-mode',    keywords: ['silent', 'quiet', 'sil', 'silence-check'], emojis: [], help: 'Signal silence check' },
  { trigger: 'toggle-synth',   keywords: ['synth', 'keyboard'],          emojis: ['🎹'], help: 'Toggle keyboard sound' },
  { trigger: 'radio-toggle',   keywords: ['radio'],                      emojis: ['🎧'], help: 'Toggle radio' },
  { trigger: 'night-mode',     keywords: ['night'],                      emojis: ['🌙'], help: 'Dark mode' },
]

// "/word" as a whole token: "/scandalous" and "a/scan" are not commands.
const START = '(^|\\s)\\/'
const END = '(?=$|[^a-z0-9_-])'

const ALL_KEYWORDS = LOG_COMMANDS.flatMap((c) => c.keywords).join('|')

export function detectTriggers(text: string): LogTrigger[] {
  if (!text) return []
  return LOG_COMMANDS.filter(
    (c) =>
      c.emojis.some((e) => text.includes(e)) ||
      new RegExp(`${START}(?:${c.keywords.join('|')})${END}`, 'i').test(text)
  ).map((c) => c.trigger)
}

/**
 * Triggers in `text` that were not in `previousText`. Commands that take
 * an argument are excluded: at the keystroke that completes "/story" the
 * argument does not exist yet. See readStoryCommand / readQiQuery.
 */
export function detectNewTriggers(text: string, previousText: string): LogTrigger[] {
  const prior = new Set(detectTriggers(previousText))
  const waits = new Set(LOG_COMMANDS.filter((c) => c.argument).map((c) => c.trigger))
  return detectTriggers(text).filter((t) => !prior.has(t) && !waits.has(t))
}

// ── /story ──────────────────────────────────────────────────────────

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'
export const STORY_PERIODS: StoryPeriod[] = ['day', 'week', 'month', 'year']

export function isStoryPeriod(value: unknown): value is StoryPeriod {
  return STORY_PERIODS.includes(value as StoryPeriod)
}

export interface StoryCommand {
  count: number // how many /story commands the text holds
  period: StoryPeriod | null // of the last one; null lets the server choose
  pending: boolean // the user is midway through typing a period
}

export function readStoryCommand(text: string): StoryCommand | null {
  const matches = Array.from(
    text.matchAll(new RegExp(`${START}story${END}(?:[ \\t]+([a-z]+)${END})?`, 'gi'))
  )
  if (!matches.length) {
    return text.includes('📖') ? { count: 0, period: null, pending: false } : null
  }
  const last = matches[matches.length - 1]
  const word = (last[2] || '').toLowerCase()
  const atEnd = (last.index || 0) + last[0].length === text.length
  return {
    count: matches.length,
    period: isStoryPeriod(word) ? word : null,
    pending:
      atEnd &&
      !!word &&
      !isStoryPeriod(word) &&
      STORY_PERIODS.some((p) => p.startsWith(word)),
  }
}

/** True when `next` asks for a story `previous` did not. Deleting a command never does. */
export function isNewStoryCommand(
  previous: StoryCommand | null,
  next: StoryCommand | null
): boolean {
  if (!next || next.pending) return false
  if (!previous) return true
  if (next.count !== previous.count) return next.count > previous.count
  return next.count > 0 && next.period !== null && next.period !== previous.period
}

// ── /qi ─────────────────────────────────────────────────────────────

export function readQiQuery(text: string): string | null {
  const query = text.match(/(?:^|\s)\/qi[ \t]+([^\n]+)/i)?.[1].trim()
  return query && query.length >= 2 ? query : null
}

// ── Text cleanup ────────────────────────────────────────────────────

/** Removes command tokens, leaving only what the user wrote. */
export function stripCommands(text: string): string {
  return text
    .replace(new RegExp(`${START}story[ \\t]+(?:${STORY_PERIODS.join('|')})${END}`, 'gi'), '$1')
    .replace(new RegExp(`${START}(?:${ALL_KEYWORDS})${END}`, 'gi'), '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** "/system" on its own is an instruction, not a journal entry. */
export function isCommandOnly(text: string): boolean {
  return !!text.trim() && !stripCommands(text)
}
