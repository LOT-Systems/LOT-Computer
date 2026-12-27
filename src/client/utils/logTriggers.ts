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

// ----------------------------------------------------------------------
// Command registry — the single source for /system.
// A command that is not listed here does not appear on the help screen,
// so scripts/tests/test-log-system.ts fails when a trigger with keywords
// has no entry.
// ----------------------------------------------------------------------
export interface LogCommand {
  trigger: LogTrigger
  usage: string
  description: string
}

export const LOG_COMMANDS: LogCommand[] = [
  { trigger: 'story-mode',     usage: '/story [period]', description: 'Your story: day, week, month or year (default: week)' },
  { trigger: 'system-help',    usage: '/system',         description: 'All commands' },
  { trigger: 'how-checkin',    usage: '/how',            description: 'Open LOT AI check-in (System tab)' },
  { trigger: 'qi-rfi',         usage: '/qi [question]',  description: 'Ask the Quantum Intelligence engine' },
  { trigger: 'prayer-mode',    usage: '/prayer',         description: 'Generate contextual scripture' },
  { trigger: 'breathe',        usage: '/breathe',        description: '4-2-6 breathing exercise' },
  { trigger: 'freeze-widgets', usage: '/freeze',         description: 'Pause and reflect protocol' },
  { trigger: 'force-fast',     usage: '/fast',           description: 'Orthodox fasting calendar' },
  { trigger: 'ai-scan',        usage: '/scan',           description: 'System status overview' },
  { trigger: 'qos-report',     usage: '/qos',            description: 'Quantum OS state analysis' },
  { trigger: 'assembly-check', usage: '/assembly',       description: 'Self-assembly module status' },
  { trigger: 'phys-report',    usage: '/phys',           description: 'Physiological cohort report' },
  { trigger: 'silent-mode',    usage: '/silent',         description: 'Acknowledge a quiet signal stream' },
  { trigger: 'sil-check',      usage: '/sil',            description: 'Signal silence check' },
  { trigger: 'toggle-synth',   usage: '/synth',          description: 'Toggle keyboard sound' },
  { trigger: 'radio-toggle',   usage: '/radio',          description: 'Toggle radio' },
  { trigger: 'night-mode',     usage: '/night',          description: 'Dark mode' },
]

/** Triggers reachable by typing a slash command (used by the registry test). */
export const KEYWORD_TRIGGERS: LogTrigger[] = RULES.filter(r => r.keywords.length).map(r => r.trigger)

// ----------------------------------------------------------------------
// Commands that take an argument. They cannot fire on the keystroke that
// completes the keyword: at "/story" the operator may still be typing
// "month", and at "/qi" there is no question yet. The editor evaluates
// them once typing settles, and fires when the parsed value changes.
// ----------------------------------------------------------------------
export const SETTLED_TRIGGERS: LogTrigger[] = ['story-mode', 'qi-rfi']

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

/** Period of the last /story in the text (or of a bare 📖), null if none. */
export function parseStoryCommand(text: string): StoryPeriod | null {
  if (!text) return null
  const re = /(?:^|\s)\/story(?![a-z0-9_-])(?:[ \t]+(today|day|week|month|year)(?![a-z0-9_-]))?/gi
  let last: StoryPeriod | null = null
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const arg = (m[1] || 'week').toLowerCase()
    last = arg === 'today' ? 'day' : (arg as StoryPeriod)
  }
  return last || (text.includes('📖') ? 'week' : null)
}

/** Question following the last /qi on its line, null if none was typed yet. */
export function parseQiQuery(text: string): string | null {
  if (!text) return null
  const re = /(?:^|\s)\/qi[ \t]+([^\n]+)/gi
  let last: string | null = null
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const query = m[1].trim()
    if (query.length >= 2) last = query
  }
  return last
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
