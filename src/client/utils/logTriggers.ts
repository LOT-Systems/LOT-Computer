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
  | 'arcade-status'     // /arcade — Arcade evolution: XP, level, rank, streak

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
  { trigger: 'arcade-status',  emojis: [],        keywords: ['arcade', 'xp', 'level'] },
]

// ─── Command registry ────────────────────────────────────────────────────────
// Single source of truth for the /system help screen. Every LogTrigger with a
// slash keyword MUST appear here — enforced by scripts/tests/test-log-commands.ts.

export type CommandGroup = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT'

export interface LogCommand {
  trigger: LogTrigger
  usage: string
  description: string
  group: CommandGroup
}

export const LOG_COMMANDS: LogCommand[] = [
  { trigger: 'story-mode',     usage: '/story [day|week|month|year]', description: 'Compressed story of your period (default week)', group: 'NARRATIVE' },
  { trigger: 'arcade-status',  usage: '/arcade',      description: 'Arcade evolution — XP, level, rank, streak', group: 'NARRATIVE' },
  { trigger: 'prayer-mode',    usage: '/prayer',      description: 'Contextual scripture', group: 'NARRATIVE' },
  { trigger: 'qi-rfi',         usage: '/qi [query]',  description: 'Ask the Quantum Intelligence engine', group: 'INTELLIGENCE' },
  { trigger: 'ai-scan',        usage: '/scan',        description: 'System status overview', group: 'INTELLIGENCE' },
  { trigger: 'assembly-check', usage: '/assembly',    description: 'Self-assembly module status', group: 'INTELLIGENCE' },
  { trigger: 'qos-report',     usage: '/qos',         description: 'Quantum OS state analysis', group: 'INTELLIGENCE' },
  { trigger: 'phys-report',    usage: '/phys',        description: 'Physiological cohort report', group: 'INTELLIGENCE' },
  { trigger: 'sil-check',      usage: '/sil',         description: 'Signal silence pattern check', group: 'INTELLIGENCE' },
  { trigger: 'how-checkin',    usage: '/how',         description: 'Open LOT AI check-in (System tab)', group: 'SELF-CARE' },
  { trigger: 'breathe',        usage: '/breathe',     description: '4-2-6 breathing exercise', group: 'SELF-CARE' },
  { trigger: 'freeze-widgets', usage: '/freeze',      description: 'Pause and reflect protocol', group: 'SELF-CARE' },
  { trigger: 'silent-mode',    usage: '/silent',      description: 'Signal silence acknowledgement', group: 'SELF-CARE' },
  { trigger: 'force-fast',     usage: '/fast',        description: 'Orthodox fasting calendar', group: 'SELF-CARE' },
  { trigger: 'toggle-synth',   usage: '/synth',       description: 'Toggle keyboard sound', group: 'ENVIRONMENT' },
  { trigger: 'radio-toggle',   usage: '/radio',       description: 'Toggle radio', group: 'ENVIRONMENT' },
  { trigger: 'night-mode',     usage: '/night',       description: 'Dark mode', group: 'ENVIRONMENT' },
  { trigger: 'system-help',    usage: '/system',      description: 'This command index', group: 'ENVIRONMENT' },
]

export const COMMAND_GROUPS: CommandGroup[] = ['NARRATIVE', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT']

/** Exposed for registry-coverage tests. */
export function getTriggerRules(): ReadonlyArray<Readonly<TriggerRule>> {
  return RULES
}

/** Builds the /system help screen from LOG_COMMANDS. */
export function formatSystemHelp(): string {
  const width = Math.max(...LOG_COMMANDS.map(c => c.usage.length)) + 2
  const lines: string[] = ['LOT® LOG — COMMAND INDEX', '']
  for (const group of COMMAND_GROUPS) {
    const cmds = LOG_COMMANDS.filter(c => c.group === group)
    if (!cmds.length) continue
    lines.push(group)
    for (const c of cmds) lines.push(`${c.usage.padEnd(width)}${c.description}`)
    lines.push('')
  }
  lines.push('EMOJI', '🎹 synth · 🎧 radio · 🌙 night · 🕯️ prayer · 🧊 freeze · 📖 story · ❗ cohort support', '')
  lines.push('SHORTCUTS', 'Ctrl+Enter'.padEnd(width) + 'Save log immediately', '')
  lines.push('Every entry is stamped with its context: time, weather, place, sky.')
  return lines.join('\n')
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
