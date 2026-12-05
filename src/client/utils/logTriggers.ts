/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log-text triggers
 *
 * Pure detectors for secret codes, keywords and emojis that the user
 * can sneak into a log entry to toggle System modes. Keeping this
 * module pure (no stores, no DOM) so tests and non-Log surfaces can
 * reuse it. Wiring into the actual stores happens at the call site.
 *
 * Design rules:
 *  - Detectors are case-insensitive for keywords, exact for emojis.
 *  - Each detector must be idempotent — returning `true` does not
 *    mean the trigger fires twice if the user edits around it; the
 *    call site is responsible for debouncing via "last seen" refs.
 *  - Triggers are additive: a single log can contain several.
 */

export type LogTrigger =
  | 'toggle-synth'      // 🎹  or  /synth
  | 'ai-scan'           // /scan
  | 'silent-mode'       // /silent
  | 'breathe'           // /breathe
  | 'force-fast'        // /fast
  | 'radio-toggle'      // 🎧  or  /radio
  | 'night-mode'        // 🌙  or  /night
  | 'prayer-mode'       // 🕯️  or  /prayer
  | 'freeze-widgets'    // 🧊  or  /freeze
  | 'cohort-support'    // ❗  (heavy exclamation, distinct from regular '!')
  | 'qos-report'        // /qos — surface Quantum OS state in current log session
  | 'assembly-check'    // /assembly — trigger self-assembly module status check
  | 'phys-report'       // /phys — generate physiological cohort report
  | 'sil-check'         // /sil — check for signal silence pattern
  | 'qi-rfi'            // /qi — Quantum Intelligence RFI (Request for Information)
  | 'system-help'       // /system — list all available slash commands
  | 'story-mode'        // /story — generate contextual story from recent data
  | 'how-checkin'       // /how — open LOT AI check-in (navigates to System tab)

interface TriggerRule {
  trigger: LogTrigger
  emojis: string[]
  keywords: string[] // lower-case slash commands (without leading slash)
}

const RULES: TriggerRule[] = [
  { trigger: 'toggle-synth',   emojis: ['🎹'],    keywords: ['synth', 'keyboard'] },
  { trigger: 'ai-scan',        emojis: [],       keywords: ['scan', 'ai'] },
  { trigger: 'silent-mode',    emojis: [],       keywords: ['silent', 'quiet'] },
  { trigger: 'breathe',        emojis: [],       keywords: ['breathe', 'breath'] },
  { trigger: 'force-fast',     emojis: [],       keywords: ['fast'] },
  { trigger: 'radio-toggle',   emojis: ['🎧'],    keywords: ['radio'] },
  { trigger: 'night-mode',     emojis: ['🌙'],    keywords: ['night'] },
  { trigger: 'prayer-mode',    emojis: ['🕯️', '🕯'], keywords: ['prayer', 'candle'] },
  { trigger: 'freeze-widgets', emojis: ['🧊'],    keywords: ['freeze', 'pause'] },
  { trigger: 'cohort-support', emojis: ['❗', '‼️', '‼'], keywords: [] },
  { trigger: 'qos-report',     emojis: [],        keywords: ['qos', 'os-report'] },
  { trigger: 'assembly-check', emojis: [],        keywords: ['assembly', 'assemble'] },
  { trigger: 'phys-report',    emojis: [],        keywords: ['phys', 'cohort-report'] },
  { trigger: 'sil-check',      emojis: [],        keywords: ['sil', 'silence-check'] },
  { trigger: 'qi-rfi',         emojis: [],        keywords: ['qi'] },
  { trigger: 'system-help',    emojis: [],        keywords: ['system', 'commands'] },
  { trigger: 'story-mode',     emojis: ['📖'],    keywords: ['story'] },
  { trigger: 'how-checkin',    emojis: [],        keywords: ['how'] },
]

/**
 * Returns every trigger present in `text`. An empty array means the
 * text is ordinary. Order reflects the order of `RULES`, not the
 * text — call sites that need "first occurrence" can scan manually.
 */
export function detectTriggers(text: string): LogTrigger[] {
  if (!text) return []
  const hits: LogTrigger[] = []
  const lower = text.toLowerCase()

  for (const rule of RULES) {
    // Emoji check — literal includes, no boundary. Emojis are already
    // atomic enough that a substring match is the correct behavior.
    const hasEmoji = rule.emojis.some(e => text.includes(e))

    // Keyword check — match "/word" as a whole token (followed by
    // end-of-string, whitespace, or non-word). This prevents "/scandalous"
    // from firing the /scan trigger.
    const hasKeyword = rule.keywords.some(k => {
      const re = new RegExp(`(^|\\s)\\/${k}(\\s|$|[^a-z0-9_])`, 'i')
      return re.test(lower)
    })

    if (hasEmoji || hasKeyword) hits.push(rule.trigger)
  }

  return hits
}

/**
 * Returns the *new* triggers that appeared in `text` compared to
 * `previousText`. The call site passes the prior value from a ref so
 * we only act on deltas — editing around an existing 🎹 will not
 * re-fire the toggle. This is the recommended entry point for the
 * NoteEditor effect.
 */
export function detectNewTriggers(
  text: string,
  previousText: string
): LogTrigger[] {
  const current = new Set(detectTriggers(text))
  const prior = new Set(detectTriggers(previousText))
  const fresh: LogTrigger[] = []
  current.forEach(t => { if (!prior.has(t)) fresh.push(t) })
  return fresh
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMAND REGISTRY — single source of truth for /system
//
// Every slash command the Log understands is listed here exactly once.
// The /system help screen is rendered from this table, so a new trigger
// cannot ship without appearing in help (see docs/technical/LOG-COMMAND-SYSTEM.md).
// ─────────────────────────────────────────────────────────────────────────────

export type LogCommandGroup = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT' | 'SYSTEM'

export interface LogCommand {
  syntax: string
  trigger: LogTrigger
  group: LogCommandGroup
  description: string
}

export const LOG_COMMANDS: LogCommand[] = [
  { syntax: '/story',        trigger: 'story-mode',     group: 'NARRATIVE',    description: 'Compressed story of your week (default)' },
  { syntax: '/story day',    trigger: 'story-mode',     group: 'NARRATIVE',    description: 'Compress today' },
  { syntax: '/story month',  trigger: 'story-mode',     group: 'NARRATIVE',    description: 'Compress the last 30 days' },
  { syntax: '/story year',   trigger: 'story-mode',     group: 'NARRATIVE',    description: 'Compress the last 365 days' },
  { syntax: '/prayer',       trigger: 'prayer-mode',    group: 'NARRATIVE',    description: 'Contextual scripture for this entry' },
  { syntax: '/qi [query]',   trigger: 'qi-rfi',         group: 'INTELLIGENCE', description: 'Ask the Quantum Intelligence engine' },
  { syntax: '/scan',         trigger: 'ai-scan',        group: 'INTELLIGENCE', description: 'System status overview' },
  { syntax: '/qos',          trigger: 'qos-report',     group: 'INTELLIGENCE', description: 'Quantum OS state analysis' },
  { syntax: '/assembly',     trigger: 'assembly-check', group: 'INTELLIGENCE', description: 'Self-assembly directive' },
  { syntax: '/phys',         trigger: 'phys-report',    group: 'INTELLIGENCE', description: 'Physiological cohort report' },
  { syntax: '/how',          trigger: 'how-checkin',    group: 'SELF-CARE',    description: 'Open LOT AI check-in (System tab)' },
  { syntax: '/breathe',      trigger: 'breathe',        group: 'SELF-CARE',    description: '4-2-6 breathing exercise' },
  { syntax: '/freeze',       trigger: 'freeze-widgets', group: 'SELF-CARE',    description: 'Pause and reflect protocol' },
  { syntax: '/fast',         trigger: 'force-fast',     group: 'SELF-CARE',    description: 'Orthodox fasting calendar' },
  { syntax: '/silent',       trigger: 'silent-mode',    group: 'SELF-CARE',    description: 'Signal silence check' },
  { syntax: '/sil',          trigger: 'sil-check',      group: 'SELF-CARE',    description: 'Alias of /silent' },
  { syntax: '/synth',        trigger: 'toggle-synth',   group: 'ENVIRONMENT',  description: 'Toggle keyboard sound (🎹)' },
  { syntax: '/radio',        trigger: 'radio-toggle',   group: 'ENVIRONMENT',  description: 'Toggle radio (🎧)' },
  { syntax: '/night',        trigger: 'night-mode',     group: 'ENVIRONMENT',  description: 'Dark mode (🌙)' },
  { syntax: '/system',       trigger: 'system-help',    group: 'SYSTEM',       description: 'This help screen' },
]

const GROUP_ORDER: LogCommandGroup[] = ['NARRATIVE', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT', 'SYSTEM']

/** Renders the /system help screen as terminal-grid lines. */
export function formatSystemHelp(): string[] {
  const width = Math.max(...LOG_COMMANDS.map(c => c.syntax.length)) + 3
  const lines: string[] = ['AVAILABLE COMMANDS']
  for (const group of GROUP_ORDER) {
    const cmds = LOG_COMMANDS.filter(c => c.group === group)
    if (!cmds.length) continue
    lines.push('', group)
    for (const c of cmds) lines.push(c.syntax.padEnd(width, ' ') + c.description)
  }
  lines.push(
    '',
    'SIGNALS',
    '❗ · ‼️'.padEnd(width, ' ') + 'Cohort support signal',
    '📖 · 🕯️ · 🧊'.padEnd(width, ' ') + '/story · /prayer · /freeze',
    '',
    'SHORTCUTS',
    'Ctrl+Enter'.padEnd(width, ' ') + 'Save log immediately',
    '',
    'Every entry is stamped with time, weather, place and sky.',
    'Write freely — the machine follows up when it sees a pattern.',
  )
  return lines
}
