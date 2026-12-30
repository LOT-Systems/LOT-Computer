/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log command registry — the one list of what can be typed in the Log.
 *
 * Detection (client), the /system screen (client) and command stripping
 * (server) all read it. Add a command here and it is detected, listed and
 * kept out of AI prompts; NoteEditor still needs a handler for it.
 */

export type LogTrigger =
  | 'system-help'
  | 'story-mode'
  | 'qi-rfi'
  | 'prayer-mode'
  | 'ai-scan'
  | 'qos-report'
  | 'assembly-check'
  | 'phys-report'
  | 'arcade'
  | 'silent-mode'
  | 'breathe'
  | 'freeze-widgets'
  | 'force-fast'
  | 'how-checkin'
  | 'toggle-synth'
  | 'radio-toggle'
  | 'night-mode'
  | 'cohort-support'

export type LogCommandGroup = 'NARRATIVE' | 'SELF-CARE' | 'STATUS' | 'ENVIRONMENT'

export interface LogCommand {
  trigger: LogTrigger
  /** Lower-case, no slash. The first is the listed name, the rest are aliases. */
  keywords: string[]
  emojis: string[]
  /**
   * Accepts words after the command, so it must wait for a pause in typing.
   * Handled by parseInvocations, not detectTriggers.
   */
  takesArgument?: boolean
  usage?: string
  /** Absent for triggers with no slash command: they are not listed. */
  group?: LogCommandGroup
  description?: string
}

export const LOG_COMMANDS: LogCommand[] = [
  { trigger: 'story-mode', keywords: ['story'], emojis: ['📖'], takesArgument: true, group: 'NARRATIVE', description: 'Your week as a story. Also /story day, month or year' },
  { trigger: 'qi-rfi', keywords: ['qi'], emojis: [], takesArgument: true, usage: '[question]', group: 'NARRATIVE', description: 'Ask the Quantum Intelligence engine' },
  { trigger: 'prayer-mode', keywords: ['prayer', 'candle'], emojis: ['🕯️', '🕯'], group: 'NARRATIVE', description: 'Scripture for this entry' },
  { trigger: 'breathe', keywords: ['breathe', 'breath'], emojis: [], group: 'SELF-CARE', description: '4-2-6 breathing exercise' },
  { trigger: 'freeze-widgets', keywords: ['freeze', 'pause'], emojis: ['🧊'], group: 'SELF-CARE', description: 'Pause and reflect protocol' },
  { trigger: 'force-fast', keywords: ['fast'], emojis: [], group: 'SELF-CARE', description: 'Orthodox fasting calendar' },
  { trigger: 'how-checkin', keywords: ['how'], emojis: [], group: 'SELF-CARE', description: 'Open LOT AI check-in (System tab)' },
  { trigger: 'ai-scan', keywords: ['scan', 'ai'], emojis: [], group: 'STATUS', description: 'System status overview' },
  { trigger: 'qos-report', keywords: ['qos', 'os-report'], emojis: [], group: 'STATUS', description: 'Quantum OS state' },
  { trigger: 'assembly-check', keywords: ['assembly', 'assemble'], emojis: [], group: 'STATUS', description: 'Self-assembly module status' },
  { trigger: 'phys-report', keywords: ['phys', 'cohort-report'], emojis: [], group: 'STATUS', description: 'Physiological cohort report' },
  { trigger: 'silent-mode', keywords: ['silent', 'quiet', 'sil', 'silence-check'], emojis: [], group: 'STATUS', description: 'Signal silence check' },
  { trigger: 'arcade', keywords: ['arcade', 'level'], emojis: [], group: 'STATUS', description: 'Your level, chapter and open quests' },
  { trigger: 'system-help', keywords: ['system', 'commands'], emojis: [], group: 'STATUS', description: 'This screen' },
  { trigger: 'toggle-synth', keywords: ['synth', 'keyboard'], emojis: ['🎹'], group: 'ENVIRONMENT', description: 'Toggle keyboard sound' },
  { trigger: 'radio-toggle', keywords: ['radio'], emojis: ['🎧'], group: 'ENVIRONMENT', description: 'Toggle radio' },
  { trigger: 'night-mode', keywords: ['night'], emojis: ['🌙'], group: 'ENVIRONMENT', description: 'Dark mode' },
  { trigger: 'cohort-support', keywords: [], emojis: ['❗', '‼️', '‼'] },
]

export const STORY_PERIODS = ['day', 'week', 'month', 'year'] as const
export type StoryPeriod = (typeof STORY_PERIODS)[number]
export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

const STORY_WITH_PERIOD_RE = new RegExp(
  `(^|\\s)/story[ \\t]+(?:${STORY_PERIODS.join('|')})(?=\\s|$)`,
  'gi'
)

// Known commands only: "/w friends" and "/home/me" are the operator's text
const COMMAND_RE = new RegExp(
  `(^|\\s)/(?:${LOG_COMMANDS.flatMap((c) => c.keywords).join('|')})(?![\\w/-])`,
  'gi'
)

/** Removes slash commands (and the period of /story). Emojis are kept. */
export function stripCommands(text: string): string {
  return text.replace(STORY_WITH_PERIOD_RE, '$1').replace(COMMAND_RE, '$1')
}

/**
 * "/system" alone is an instruction, not a journal entry. A lone emoji is an
 * entry: 🌙 may be all the operator wants to say.
 */
export function isCommandOnly(text: string): boolean {
  return !!text.trim() && !stripCommands(text).trim()
}
