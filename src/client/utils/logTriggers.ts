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
  /**
   * Commands that take an argument (`/story week`, `/qi <query>`) fire
   * only once the command line is committed with Enter (a newline after
   * it). Otherwise they would fire on the bare `/story` keystroke, before
   * the argument exists, and never re-fire.
   */
  commitOnNewline?: boolean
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
  { trigger: 'qi-rfi',         emojis: [],        keywords: ['qi'], commitOnNewline: true },
  { trigger: 'system-help',    emojis: [],        keywords: ['system', 'commands'] },
  { trigger: 'story-mode',     emojis: ['📖'],    keywords: ['story'], commitOnNewline: true },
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
      const re = rule.commitOnNewline
        ? new RegExp(`(^|\\s)\\/${k}([ \\t][^\\n]*)?\\n`, 'i')
        : new RegExp(`(^|\\s)\\/${k}(\\s|$|[^a-z0-9_])`, 'i')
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

// ─── Command registry (single source of truth for /system) ──────────────

export interface LogCommand {
  usage: string
  description: string
  section: 'STORY & AI' | 'SYSTEM' | 'SELF-CARE' | 'AMBIENT'
}

/**
 * Every slash command the Log understands. `/system` renders this list,
 * so adding a command here is the only step needed for it to appear in
 * the help screen. Keep in sync with RULES above (verified by
 * scripts/tests/test-log-commands.ts).
 */
export const LOG_COMMANDS: LogCommand[] = [
  { usage: '/story [d|w|m|y]', description: 'Compressed story of your day / week / month / year (Enter)', section: 'STORY & AI' },
  { usage: '/qi [query]',      description: 'Ask the Quantum Intelligence engine (Enter)', section: 'STORY & AI' },
  { usage: '/prayer',          description: 'Contextual scripture for this entry', section: 'STORY & AI' },
  { usage: '/how',             description: 'Open LOT AI check-in (System tab)', section: 'STORY & AI' },
  { usage: '/scan',            description: 'System status overview', section: 'SYSTEM' },
  { usage: '/assembly',        description: 'Self-assembly module status', section: 'SYSTEM' },
  { usage: '/qos',             description: 'Quantum OS state analysis', section: 'SYSTEM' },
  { usage: '/phys',            description: 'Physiological cohort report', section: 'SYSTEM' },
  { usage: '/system',          description: 'This command list', section: 'SYSTEM' },
  { usage: '/breathe',         description: '4-2-6 breathing exercise', section: 'SELF-CARE' },
  { usage: '/freeze',          description: 'Pause and reflect protocol', section: 'SELF-CARE' },
  { usage: '/silent',          description: 'Signal silence check', section: 'SELF-CARE' },
  { usage: '/fast',            description: 'Orthodox fasting calendar', section: 'SELF-CARE' },
  { usage: '/synth',           description: 'Toggle keyboard sound', section: 'AMBIENT' },
  { usage: '/radio',           description: 'Toggle radio', section: 'AMBIENT' },
  { usage: '/night',           description: 'Dark mode', section: 'AMBIENT' },
]

/** Lines for the SYSTEM: block in the Log (rows starting with `/` render as columns). */
export function renderSystemHelp(): string[] {
  const lines: string[] = []
  const sections: LogCommand['section'][] = ['STORY & AI', 'SYSTEM', 'SELF-CARE', 'AMBIENT']
  for (const section of sections) {
    if (lines.length) lines.push('')
    lines.push(section)
    for (const c of LOG_COMMANDS.filter(x => x.section === section)) {
      lines.push(`${c.usage.padEnd(18)}  ${c.description}`)
    }
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter    Save log immediately', 'Enter         Commit an argument command (/story, /qi)')
  return lines
}

/** Every keyword the detector accepts — used by the registry consistency test. */
export function allTriggerKeywords(): string[] {
  return RULES.flatMap(r => r.keywords)
}
