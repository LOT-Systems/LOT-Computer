/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log command registry — the single source of truth for everything the
 * operator can type into the Log. Detection, the /system directory and the
 * server-side cleanup of journal text all read from this list, so a command
 * added here is detected AND documented. Pure module: no stores, no DOM.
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
  | 'cohort-support'
  | 'qos-report'
  | 'assembly-check'
  | 'phys-report'
  | 'qi-rfi'
  | 'system-help'
  | 'story-mode'
  | 'how-checkin'

export type LogCommandGroup = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT'

export interface LogCommand {
  trigger: LogTrigger
  emojis: string[]
  keywords: string[] // lower-case, no leading slash; the first one is canonical
  /** Absent = detected but not listed in /system. */
  help?: { group: LogCommandGroup; args?: string; description: string }
}

export const LOG_COMMANDS: LogCommand[] = [
  { trigger: 'story-mode', emojis: ['📖'], keywords: ['story'],
    help: { group: 'NARRATIVE', args: '[day|week|month|year]', description: 'Your record, compressed into a story (Usership)' } },
  { trigger: 'prayer-mode', emojis: ['🕯️', '🕯'], keywords: ['prayer', 'candle'],
    help: { group: 'NARRATIVE', description: 'Contextual scripture' } },
  { trigger: 'qi-rfi', emojis: [], keywords: ['qi'],
    help: { group: 'INTELLIGENCE', args: '<question>', description: 'Ask your own record a question' } },
  { trigger: 'ai-scan', emojis: [], keywords: ['scan', 'ai'],
    help: { group: 'INTELLIGENCE', description: 'System status overview' } },
  { trigger: 'assembly-check', emojis: [], keywords: ['assembly', 'assemble'],
    help: { group: 'INTELLIGENCE', description: 'Self-assembly directive' } },
  { trigger: 'phys-report', emojis: [], keywords: ['phys', 'cohort-report'],
    help: { group: 'INTELLIGENCE', description: 'Physiological cohort report' } },
  { trigger: 'qos-report', emojis: [], keywords: ['qos', 'os-report'],
    help: { group: 'INTELLIGENCE', description: 'Quantum OS state' } },
  { trigger: 'how-checkin', emojis: [], keywords: ['how'],
    help: { group: 'SELF-CARE', description: 'Open the LOT AI check-in (System tab)' } },
  { trigger: 'breathe', emojis: [], keywords: ['breathe', 'breath'],
    help: { group: 'SELF-CARE', description: '4-2-6 breathing exercise' } },
  { trigger: 'force-fast', emojis: [], keywords: ['fast'],
    help: { group: 'SELF-CARE', description: 'Orthodox fasting calendar' } },
  { trigger: 'freeze-widgets', emojis: ['🧊'], keywords: ['freeze', 'pause'],
    help: { group: 'SELF-CARE', description: 'Pause and reflect protocol' } },
  { trigger: 'silent-mode', emojis: [], keywords: ['silent', 'quiet', 'sil', 'silence-check'],
    help: { group: 'SELF-CARE', description: 'Signal silence check' } },
  { trigger: 'night-mode', emojis: ['🌙'], keywords: ['night'],
    help: { group: 'ENVIRONMENT', description: 'Dark mode' } },
  { trigger: 'radio-toggle', emojis: ['🎧'], keywords: ['radio'],
    help: { group: 'ENVIRONMENT', description: 'Toggle radio' } },
  { trigger: 'toggle-synth', emojis: ['🎹'], keywords: ['synth', 'keyboard'],
    help: { group: 'ENVIRONMENT', description: 'Toggle keyboard sound' } },
  { trigger: 'system-help', emojis: [], keywords: ['system', 'commands'],
    help: { group: 'ENVIRONMENT', description: 'This directory' } },
  // Detected for future use; has no effect yet, so it is not advertised.
  { trigger: 'cohort-support', emojis: ['❗', '‼️', '‼'], keywords: [] },
]

// ---------------------------------------------------------------------------
// /system directory
// ---------------------------------------------------------------------------

export interface LogCommandDirectoryGroup {
  group: LogCommandGroup
  commands: { usage: string; aliases: string[]; description: string }[]
}

export function getCommandDirectory(): LogCommandDirectoryGroup[] {
  const groups: LogCommandDirectoryGroup[] = []
  for (const command of LOG_COMMANDS) {
    if (!command.help) continue
    const { group, args, description } = command.help
    let entry = groups.find((g) => g.group === group)
    if (!entry) groups.push((entry = { group, commands: [] }))
    const [name, ...rest] = command.keywords
    entry.commands.push({
      usage: `/${name}${args ? ` ${args}` : ''}`,
      // One emoji is enough: 🕯️ and 🕯 are the same key to a person.
      aliases: [...rest.map((k) => `/${k}`), ...command.emojis.slice(0, 1)],
      description,
    })
  }
  return groups
}

// ---------------------------------------------------------------------------
// Commands that take an argument
// ---------------------------------------------------------------------------

export const STORY_PERIODS = ['day', 'week', 'month', 'year'] as const
export type StoryPeriod = (typeof STORY_PERIODS)[number]
export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

const PERIOD_WORDS: Record<string, StoryPeriod> = {
  day: 'day', today: 'day', week: 'week', month: 'month', year: 'year',
}

/** Period requested by a /story command, or null when there is no command. */
export function parseStoryCommand(text: string): StoryPeriod | null {
  const match = text.match(/(?:^|\s)\/story(?![a-z0-9_-])(?:[ \t]+([a-z]+))?/i)
  if (match) return PERIOD_WORDS[(match[1] || '').toLowerCase()] || DEFAULT_STORY_PERIOD
  return text.includes('📖') ? DEFAULT_STORY_PERIOD : null
}

/** Question asked with /qi, or null when there is no usable question yet. */
export function parseQiCommand(text: string): string | null {
  const match = text.match(/(?:^|\s)\/qi[ \t]+([^\n]+)/i)
  const query = match ? match[1].trim() : ''
  return query.length >= 2 ? query : null
}

// ---------------------------------------------------------------------------
// Separating the operator's words from machine text
// ---------------------------------------------------------------------------

const ALL_KEYWORDS = LOG_COMMANDS.flatMap((c) => c.keywords)
  .sort((a, b) => b.length - a.length)
  .join('|')
const QI_LINE = /(^|\s)\/qi(?![a-z0-9_-])[^\n]*/gi
const STORY_TOKEN = /(^|\s)\/story(?![a-z0-9_-])([ \t]+(day|today|week|month|year)(?![a-z0-9_-]))?/gi
const COMMAND_TOKEN = new RegExp(`(^|\\s)\\/(${ALL_KEYWORDS})(?![a-z0-9_-])`, 'gi')

function stripCommands(text: string): string {
  return text
    .replace(QI_LINE, '$1')
    .replace(STORY_TOKEN, '$1')
    .replace(COMMAND_TOKEN, '$1')
    .trim()
}

/** True for entries such as "/system" that contain commands and nothing else. */
export function isCommandOnly(text: string): boolean {
  return text.trim().length > 0 && stripCommands(text).length === 0
}

/**
 * The operator's own words in a journal entry. Removes command tokens and the
 * output earlier versions appended to the entry: a story ran to the end of the
 * note, a scripture was one paragraph. Without this the engine would read its
 * own writing back as if the operator had said it.
 */
export function operatorText(text: string | null | undefined): string {
  if (!text) return ''
  return stripCommands(
    text
      .replace(/\n\n📖 [\s\S]*$/u, '')
      .replace(/\n\n🕯\uFE0F? [^\n]*/gu, '')
  )
}
