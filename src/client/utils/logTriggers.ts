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
  | 'story-day'         // /day   — compressed story of the last 24h
  | 'story-week'        // /week  — compressed story of the last 7 days
  | 'story-month'       // /month — compressed story of the last 30 days
  | 'story-year'        // /year  — compressed story of the last 365 days
  | 'arcade-status'     // /arcade — Arcade evolution: level, XP, streak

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
  { trigger: 'story-day',      emojis: [],        keywords: ['day'] },
  { trigger: 'story-week',     emojis: [],        keywords: ['week'] },
  { trigger: 'story-month',    emojis: [],        keywords: ['month'] },
  { trigger: 'story-year',     emojis: [],        keywords: ['year'] },
  { trigger: 'arcade-status',  emojis: ['🕹️', '🕹'], keywords: ['arcade', 'xp', 'level'] },
]

/**
 * Story scope for a story trigger. `/story` (📖) defaults to WEEK —
 * the smallest window that reliably holds a pattern.
 */
export function storyScopeOf(
  trigger: LogTrigger
): 'day' | 'week' | 'month' | 'year' | null {
  switch (trigger) {
    case 'story-mode':  return 'week'
    case 'story-day':   return 'day'
    case 'story-week':  return 'week'
    case 'story-month': return 'month'
    case 'story-year':  return 'year'
    default:            return null
  }
}

/**
 * /system registry — the single source of truth for the help screen.
 * Every slash command in RULES must have an entry here (enforced by
 * scripts/tests/test-log-commands.ts). Groups render as section headers.
 */
export interface CommandHelp {
  command: string
  description: string
  group: 'STORY' | 'INTELLIGENCE' | 'PRACTICE' | 'ENVIRONMENT' | 'SYSTEM'
}

export const COMMAND_HELP: CommandHelp[] = [
  { group: 'STORY',        command: '/story',       description: 'Compressed story of your week (📖)' },
  { group: 'STORY',        command: '/day',         description: 'Compressed story of the last 24 hours' },
  { group: 'STORY',        command: '/week',        description: 'Compressed story of the last 7 days' },
  { group: 'STORY',        command: '/month',       description: 'Compressed story of the last 30 days' },
  { group: 'STORY',        command: '/year',        description: 'Compressed story of the last 365 days' },
  { group: 'STORY',        command: '/arcade',      description: 'Arcade evolution — level, XP, streak (🕹️)' },
  { group: 'INTELLIGENCE', command: '/qi [query]',  description: 'Ask the Quantum Intelligence engine' },
  { group: 'INTELLIGENCE', command: '/scan',        description: 'System status overview' },
  { group: 'INTELLIGENCE', command: '/qos',         description: 'Quantum OS state analysis' },
  { group: 'INTELLIGENCE', command: '/assembly',    description: 'Self-assembly module status' },
  { group: 'INTELLIGENCE', command: '/phys',        description: 'Physiological cohort report' },
  { group: 'INTELLIGENCE', command: '/how',         description: 'Open LOT AI check-in (System tab)' },
  { group: 'PRACTICE',     command: '/prayer',      description: 'Contextual scripture (🕯️)' },
  { group: 'PRACTICE',     command: '/breathe',     description: '4-2-6 breathing exercise' },
  { group: 'PRACTICE',     command: '/freeze',      description: 'Pause and reflect protocol (🧊)' },
  { group: 'PRACTICE',     command: '/fast',        description: 'Orthodox fasting calendar' },
  { group: 'PRACTICE',     command: '/silent',      description: 'Signal silence check' },
  { group: 'ENVIRONMENT',  command: '/synth',       description: 'Toggle keyboard sound (🎹)' },
  { group: 'ENVIRONMENT',  command: '/radio',       description: 'Toggle radio (🎧)' },
  { group: 'ENVIRONMENT',  command: '/night',       description: 'Dark mode (🌙)' },
  { group: 'SYSTEM',       command: '/system',      description: 'This help screen' },
]

/** Help-screen lines consumed by the SYSTEM: block renderer in Logs.tsx. */
export function buildSystemHelpLines(): string[] {
  const lines: string[] = []
  let group: string | null = null
  for (const c of COMMAND_HELP) {
    if (c.group !== group) {
      if (group !== null) lines.push('')
      lines.push(c.group)
      group = c.group
    }
    lines.push(`${c.command.padEnd(14)}${c.description}`)
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter    Save log immediately')
  return lines
}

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
