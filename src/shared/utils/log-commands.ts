/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log command registry — the single source of truth for every slash
 * command and trigger emoji the Log understands.
 *
 * Three consumers read it, so none of them can drift from the others:
 *  - client `logTriggers.ts`  → detection
 *  - client `Logs.tsx`        → the `/system` screen
 *  - server `log-story.ts`    → stripping commands out of journal text
 *
 * Adding a command = adding one entry here plus its handler in Logs.tsx.
 * Pure module: no stores, no DOM, no server imports.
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
  | 'sil-check'
  | 'qi-rfi'
  | 'system-help'
  | 'story-mode'
  | 'how-checkin'

export type LogCommandGroup = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'INTERFACE'

export interface LogCommand {
  trigger: LogTrigger
  /** First keyword is canonical; the rest are aliases. Lower-case, no slash. */
  keywords: string[]
  emojis: string[]
  /**
   * 'none'   — fires the moment the keyword is typed.
   * 'period' — optional day/week/month/year; waits for the line to settle.
   * 'text'   — free text; waits for Enter or a long pause.
   */
  args: 'none' | 'period' | 'text'
  usage?: string
  description: string
  group: LogCommandGroup
  /** Detected, but has no Log handler: kept out of the /system screen. */
  hidden?: boolean
}

export const LOG_COMMANDS: LogCommand[] = [
  { trigger: 'story-mode',     keywords: ['story'],                 emojis: ['📖'], args: 'period', usage: '/story [day|week|month|year]', description: 'Your story, compressed from the Log', group: 'NARRATIVE' },
  { trigger: 'prayer-mode',    keywords: ['prayer', 'candle'],      emojis: ['🕯️', '🕯'], args: 'none', description: 'Contextual scripture', group: 'NARRATIVE' },

  { trigger: 'qi-rfi',         keywords: ['qi'],                    emojis: [], args: 'text', usage: '/qi [question]', description: 'Ask your own record. Enter to send', group: 'INTELLIGENCE' },
  { trigger: 'ai-scan',        keywords: ['scan', 'ai'],            emojis: [], args: 'none', description: 'System status overview', group: 'INTELLIGENCE' },
  { trigger: 'assembly-check', keywords: ['assembly', 'assemble'],  emojis: [], args: 'none', description: 'Self-assembly directive', group: 'INTELLIGENCE' },
  { trigger: 'phys-report',    keywords: ['phys', 'cohort-report'], emojis: [], args: 'none', description: 'Physiological cohort report', group: 'INTELLIGENCE' },
  { trigger: 'qos-report',     keywords: ['qos', 'os-report'],      emojis: [], args: 'none', description: 'Refresh Quantum OS analysis', group: 'INTELLIGENCE' },

  { trigger: 'breathe',        keywords: ['breathe', 'breath'],     emojis: [], args: 'none', description: '4-2-6 breathing. Repeat to stop', group: 'SELF-CARE' },
  { trigger: 'freeze-widgets', keywords: ['freeze', 'pause'],       emojis: ['🧊'], args: 'none', description: 'Pause and reflect protocol', group: 'SELF-CARE' },
  { trigger: 'force-fast',     keywords: ['fast'],                  emojis: [], args: 'none', description: 'Orthodox fasting calendar', group: 'SELF-CARE' },
  { trigger: 'silent-mode',    keywords: ['silent', 'quiet'],       emojis: [], args: 'none', description: 'Signal silence check', group: 'SELF-CARE' },
  { trigger: 'how-checkin',    keywords: ['how'],                   emojis: [], args: 'none', description: 'Open LOT AI check-in', group: 'SELF-CARE' },

  { trigger: 'toggle-synth',   keywords: ['synth', 'keyboard'],     emojis: ['🎹'], args: 'none', description: 'Toggle keyboard sound', group: 'INTERFACE' },
  { trigger: 'radio-toggle',   keywords: ['radio'],                 emojis: ['🎧'], args: 'none', description: 'Toggle radio', group: 'INTERFACE' },
  { trigger: 'night-mode',     keywords: ['night'],                 emojis: ['🌙'], args: 'none', description: 'Dark mode', group: 'INTERFACE' },
  { trigger: 'system-help',    keywords: ['system', 'commands'],    emojis: [], args: 'none', description: 'This screen', group: 'INTERFACE' },

  { trigger: 'cohort-support', keywords: [],                        emojis: ['❗', '‼️', '‼'], args: 'none', description: 'Cohort support', group: 'SELF-CARE', hidden: true },
  { trigger: 'sil-check',      keywords: ['sil', 'silence-check'],  emojis: [], args: 'none', description: 'Signal silence pattern', group: 'SELF-CARE', hidden: true },
]

export const LOG_COMMAND_GROUPS: LogCommandGroup[] = ['NARRATIVE', 'INTELLIGENCE', 'SELF-CARE', 'INTERFACE']

/* ── Story periods ─────────────────────────────────────────────────────── */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'
export const STORY_PERIODS: StoryPeriod[] = ['day', 'week', 'month', 'year']

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  day: 'day', today: 'day', daily: 'day',
  week: 'week', weekly: 'week',
  month: 'month', monthly: 'month',
  year: 'year', yearly: 'year',
}

export function parseStoryPeriod(word: unknown): StoryPeriod | null {
  if (typeof word !== 'string') return null
  const key = word.trim().toLowerCase()
  return Object.prototype.hasOwnProperty.call(PERIOD_ALIASES, key) ? PERIOD_ALIASES[key] : null
}

/* ── Command parsing ───────────────────────────────────────────────────── */

const COMMAND_BY_KEYWORD = new Map<string, LogCommand>()
for (const command of LOG_COMMANDS) {
  for (const keyword of command.keywords) COMMAND_BY_KEYWORD.set(keyword, command)
}

export interface CommandInvocation {
  command: LogCommand
  /** Everything after the keyword on the same line, trimmed. */
  argument: string
  /** Enter was pressed after the line, i.e. the user has finished it. */
  terminated: boolean
}

/** Argument-taking commands present in `text`, in reading order. */
export function findArgumentCommands(text: string): CommandInvocation[] {
  if (!text) return []
  const found: CommandInvocation[] = []
  const lines = text.split('\n')
  lines.forEach((line, index) => {
    const match = line.match(/(?:^|\s)\/([a-z][a-z-]*)(?=\s|$)(.*)$/i)
    if (!match) return
    const command = COMMAND_BY_KEYWORD.get(match[1].toLowerCase())
    if (!command || command.args === 'none') return
    found.push({ command, argument: match[2].trim(), terminated: index < lines.length - 1 })
  })
  return found
}

/** True when the line is nothing but a command, so it is not journal text. */
export function isCommandLine(line: string): boolean {
  const match = line.trim().match(/^\/([a-z][a-z-]*)(?:\s+(.*))?$/i)
  if (!match) return false
  const command = COMMAND_BY_KEYWORD.get(match[1].toLowerCase())
  if (!command) return false
  const argument = (match[2] || '').trim()
  if (!argument) return true
  if (command.args === 'text') return true
  if (command.args === 'period') return parseStoryPeriod(argument) !== null
  return false
}

/**
 * Drop command-only lines and keep everything the person wrote. Text with no
 * command line is returned untouched, whitespace included.
 *
 * `/qi …` holds a question that may still be mid-sentence, so by default it is
 * removed only once Enter has closed the line.
 */
export function removeCommandLines(text: string, options: { openText?: boolean } = {}): string {
  const lines = text.split('\n')
  const kept = lines.filter((line, index) => {
    if (!isCommandLine(line)) return true
    const isOpen = index === lines.length - 1
    return isOpen && !options.openText && /^\s*\/qi\b/i.test(line)
  })
  if (kept.length === lines.length) return text
  return kept.join('\n').replace(/^\n+|\s+$/g, '')
}
