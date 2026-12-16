/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOG COMMAND REGISTRY — single source of truth
 *
 * Every slash command the operator can type into the Log (Journal) lives
 * here. Two consumers read it:
 *
 *   1. `#client/utils/logTriggers` — derives its detection RULES from it
 *   2. `/system` — renders the help screen from it (grouped by category)
 *
 * Before this registry the help screen was a hand-maintained string list
 * that drifted from the detector. Adding a command now means adding ONE
 * entry below; detection and documentation follow automatically.
 *
 * Pure module: no DOM, no stores, no I/O. Safe on client and server.
 */

export type LogCommandId =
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

export type LogCommandCategory = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT' | 'SYSTEM'

export interface LogCommand {
  id: LogCommandId
  /** Lower-case slash keywords without the leading slash. First one is canonical. */
  keywords: string[]
  /** Literal emoji triggers (exact substring match). */
  emojis: string[]
  /** Optional argument hint shown in /system, e.g. "[day|week|month|year]". */
  args?: string
  description: string
  category: LogCommandCategory
  /** Hidden commands are detected but not listed in /system. */
  hidden?: boolean
}

export const LOG_COMMANDS: LogCommand[] = [
  // ── NARRATIVE ──────────────────────────────────────────────────────────
  { id: 'story-mode',     keywords: ['story'],            emojis: ['📖'], args: '[day|week|month|year]', description: 'Compressed story of your window (default: week)', category: 'NARRATIVE' },
  { id: 'prayer-mode',    keywords: ['prayer', 'candle'], emojis: ['🕯️', '🕯'], description: 'Contextual scripture for this entry', category: 'NARRATIVE' },

  // ── INTELLIGENCE ───────────────────────────────────────────────────────
  { id: 'qi-rfi',         keywords: ['qi'],                    emojis: [], args: '[query]', description: 'Ask the Quantum Intelligence engine', category: 'INTELLIGENCE' },
  { id: 'ai-scan',        keywords: ['scan', 'ai'],            emojis: [], description: 'System status overview', category: 'INTELLIGENCE' },
  { id: 'qos-report',     keywords: ['qos', 'os-report'],      emojis: [], description: 'Quantum OS state analysis', category: 'INTELLIGENCE' },
  { id: 'assembly-check', keywords: ['assembly', 'assemble'],  emojis: [], description: 'Self-assembly module status', category: 'INTELLIGENCE' },
  { id: 'phys-report',    keywords: ['phys', 'cohort-report'], emojis: [], description: 'Physiological cohort report', category: 'INTELLIGENCE' },
  { id: 'how-checkin',    keywords: ['how'],                   emojis: [], description: 'Open LOT AI check-in (System tab)', category: 'INTELLIGENCE' },

  // ── SELF-CARE ──────────────────────────────────────────────────────────
  { id: 'breathe',        keywords: ['breathe', 'breath'], emojis: [],     description: '4-2-6 breathing exercise', category: 'SELF-CARE' },
  { id: 'freeze-widgets', keywords: ['freeze', 'pause'],   emojis: ['🧊'], description: 'Pause and reflect protocol', category: 'SELF-CARE' },
  { id: 'force-fast',     keywords: ['fast'],              emojis: [],     description: 'Orthodox fasting calendar', category: 'SELF-CARE' },
  { id: 'silent-mode',    keywords: ['silent', 'quiet'],   emojis: [],     description: 'Signal silence acknowledgement', category: 'SELF-CARE' },
  { id: 'sil-check',      keywords: ['sil', 'silence-check'], emojis: [], description: 'Signal silence pattern check', category: 'SELF-CARE' },

  // ── ENVIRONMENT ────────────────────────────────────────────────────────
  { id: 'toggle-synth',   keywords: ['synth', 'keyboard'], emojis: ['🎹'], description: 'Toggle keyboard sound', category: 'ENVIRONMENT' },
  { id: 'radio-toggle',   keywords: ['radio'],             emojis: ['🎧'], description: 'Toggle radio', category: 'ENVIRONMENT' },
  { id: 'night-mode',     keywords: ['night'],             emojis: ['🌙'], description: 'Night mode', category: 'ENVIRONMENT' },

  // ── SYSTEM ─────────────────────────────────────────────────────────────
  { id: 'system-help',    keywords: ['system', 'commands'], emojis: [], description: 'This command index', category: 'SYSTEM' },
  { id: 'cohort-support', keywords: [], emojis: ['❗', '‼️', '‼'], description: 'Signal the cohort for support', category: 'SYSTEM', hidden: true },
]

const CATEGORY_ORDER: LogCommandCategory[] = ['NARRATIVE', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT', 'SYSTEM']

/** Column where descriptions start in the rendered help screen. */
const HELP_COLUMN = 30

/**
 * Renders the /system help screen as plain lines. Command lines start
 * with "/" and separate command from description by 2+ spaces — the Log
 * renderer splits on that boundary. Category headers never start with "/".
 */
export function renderSystemHelp(): string {
  const lines: string[] = ['LOT® LOG — COMMAND INDEX', '']
  for (const cat of CATEGORY_ORDER) {
    const cmds = LOG_COMMANDS.filter(c => c.category === cat && !c.hidden && c.keywords.length > 0)
    if (cmds.length === 0) continue
    lines.push(cat)
    for (const c of cmds) {
      const head = `/${c.keywords[0]}${c.args ? ' ' + c.args : ''}`
      lines.push(head.padEnd(Math.max(HELP_COLUMN, head.length + 2)) + c.description)
    }
    lines.push('')
  }
  lines.push('SHORTCUTS')
  lines.push('Ctrl+Enter  Save log immediately')
  lines.push('')
  lines.push('PASSIVE MODE')
  lines.push('Write freely. Every entry is sealed with its context —')
  lines.push('time, weather, place, moon, zodiac. The machine listens.')
  return lines.join('\n')
}

// ============================================================================
// STORY SCOPE
// ============================================================================

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

export const DEFAULT_STORY_SCOPE: StoryScope = 'week'

/** Window length in days for each scope. */
export const STORY_SCOPE_DAYS: Record<StoryScope, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

const SCOPE_ALIASES: Record<string, StoryScope> = {
  day: 'day', today: 'day', d: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Extracts the scope argument following "/story" in a log entry.
 *   "/story"          → 'week' (default)
 *   "/story month"    → 'month'
 *   "slept bad /story day" → 'day'
 *   "/story banana"   → 'week' (unknown → default)
 */
export function parseStoryScope(text: string): StoryScope {
  if (!text) return DEFAULT_STORY_SCOPE
  const m = text.toLowerCase().match(/(?:^|\s)\/story(?:\s+([a-z0-9]+))?/)
  if (!m || !m[1]) return DEFAULT_STORY_SCOPE
  return SCOPE_ALIASES[m[1]] ?? DEFAULT_STORY_SCOPE
}

/** Strips the /story command (and a recognised scope argument) from a log entry. */
export function stripStoryCommand(text: string): string {
  if (!text) return ''
  return text
    .replace(/(^|\s)\/story(\s+(day|today|d|24h|week|w|7d|month|m|30d|year|y|365d)\b)?/gi, '$1')
    .replace(/📖/g, '')
    .trim()
}

/** Coerces an untrusted value (e.g. a request body field) into a valid scope. */
export function coerceStoryScope(value: unknown): StoryScope {
  return typeof value === 'string' && (STORY_SCOPES as string[]).includes(value)
    ? (value as StoryScope)
    : DEFAULT_STORY_SCOPE
}
