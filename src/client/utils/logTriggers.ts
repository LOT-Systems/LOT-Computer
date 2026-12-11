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
  | 'arcade-level'      // /level — Arcade rank / XP readout from earned badges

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
  { trigger: 'arcade-level',   emojis: [],        keywords: ['level', 'xp'] },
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
// COMMAND REGISTRY — single source of truth for the /system help screen.
// Every user-facing slash command lives here exactly once. The /system
// screen is rendered from this table, so adding a RULE without a COMMANDS
// row (or vice versa) is caught by `auditCommandRegistry()`.
// ─────────────────────────────────────────────────────────────────────────────

export type CommandGroup = 'NARRATIVE' | 'ENGINE' | 'RITUAL' | 'ARCADE' | 'INTERFACE'

export interface CommandSpec {
  trigger: LogTrigger
  usage: string          // what the user types, e.g. "/story [week]"
  desc: string           // one-line instrument description
  group: CommandGroup
}

export const COMMAND_GROUP_ORDER: CommandGroup[] = [
  'NARRATIVE', 'ENGINE', 'RITUAL', 'ARCADE', 'INTERFACE',
]

export const COMMANDS: CommandSpec[] = [
  { trigger: 'story-mode',     usage: '/story',           desc: 'Compressed story of today',                group: 'NARRATIVE' },
  { trigger: 'story-mode',     usage: '/story week',      desc: 'Compress the last 7 days',                 group: 'NARRATIVE' },
  { trigger: 'story-mode',     usage: '/story month',     desc: 'Compress the last 30 days',                group: 'NARRATIVE' },
  { trigger: 'story-mode',     usage: '/story year',      desc: 'Compress the last 365 days',               group: 'NARRATIVE' },
  { trigger: 'prayer-mode',    usage: '/prayer',          desc: 'Contextual scripture',                     group: 'NARRATIVE' },
  { trigger: 'qi-rfi',         usage: '/qi [query]',      desc: 'Ask the Quantum Intent Engine',            group: 'ENGINE' },
  { trigger: 'ai-scan',        usage: '/scan',            desc: 'System status overview',                   group: 'ENGINE' },
  { trigger: 'qos-report',     usage: '/qos',             desc: 'Quantum OS state analysis',                group: 'ENGINE' },
  { trigger: 'assembly-check', usage: '/assembly',        desc: 'Self-assembly module status',              group: 'ENGINE' },
  { trigger: 'phys-report',    usage: '/phys',            desc: 'Physiological cohort report',              group: 'ENGINE' },
  { trigger: 'silent-mode',    usage: '/silent',          desc: 'Signal silence check',                     group: 'ENGINE' },
  { trigger: 'sil-check',      usage: '/sil',             desc: 'Silence pattern probe',                    group: 'ENGINE' },
  { trigger: 'breathe',        usage: '/breathe',         desc: '4-2-6 breathing exercise',                 group: 'RITUAL' },
  { trigger: 'freeze-widgets', usage: '/freeze',          desc: 'Pause and reflect protocol',               group: 'RITUAL' },
  { trigger: 'force-fast',     usage: '/fast',            desc: 'Orthodox fasting calendar',                group: 'RITUAL' },
  { trigger: 'how-checkin',    usage: '/how',             desc: 'Open LOT AI check-in (System tab)',        group: 'RITUAL' },
  { trigger: 'arcade-level',   usage: '/level',           desc: 'Arcade rank, XP and next unlock',          group: 'ARCADE' },
  { trigger: 'toggle-synth',   usage: '/synth',           desc: 'Toggle keyboard sound',                    group: 'INTERFACE' },
  { trigger: 'radio-toggle',   usage: '/radio',           desc: 'Toggle radio',                             group: 'INTERFACE' },
  { trigger: 'night-mode',     usage: '/night',           desc: 'Dark mode',                                group: 'INTERFACE' },
  { trigger: 'system-help',    usage: '/system',          desc: 'This command index',                       group: 'INTERFACE' },
]

/**
 * Renders the /system help screen as plain text lines. Group headers are
 * upper-case lines without a leading slash; command rows start with "/"
 * and separate usage from description with 2+ spaces (the Logs renderer
 * splits on that gap).
 */
export function buildSystemHelp(): string[] {
  const pad = Math.max(...COMMANDS.map(c => c.usage.length)) + 3
  const lines: string[] = []
  for (const group of COMMAND_GROUP_ORDER) {
    const rows = COMMANDS.filter(c => c.group === group)
    if (!rows.length) continue
    if (lines.length) lines.push('')
    lines.push(group)
    for (const c of rows) lines.push(c.usage.padEnd(pad) + c.desc)
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter'.padEnd(pad) + 'Save log immediately')
  return lines
}

/**
 * Returns triggers that are detectable by RULES but absent from COMMANDS
 * (undocumented) and vice versa. Emoji-only triggers (cohort-support) are
 * exempt — they have no slash form.
 */
export function auditCommandRegistry(): { undocumented: LogTrigger[]; orphaned: LogTrigger[] } {
  const ruleSet = new Set(RULES.filter(r => r.keywords.length).map(r => r.trigger))
  const docSet = new Set(COMMANDS.map(c => c.trigger))
  return {
    undocumented: [...ruleSet].filter(t => !docSet.has(t)),
    orphaned: [...docSet].filter(t => !ruleSet.has(t)),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// /story period parsing — "/story", "/story week", "/story month", "/story year"
// Also accepts short forms: d, w, m, y, 7d, 30d, 365d, today.
// ─────────────────────────────────────────────────────────────────────────────

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  day: 'day', d: 'day', today: 'day', '1d': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

export function parseStoryPeriod(text: string): StoryPeriod {
  if (!text) return 'day'
  const m = text.match(/(?:^|\s)\/story(?:\s+([a-z0-9]+))?/i)
  if (!m || !m[1]) return 'day'
  return PERIOD_ALIASES[m[1].toLowerCase()] || 'day'
}

/** Strips the /story command (and its period argument) plus 📖 from text. */
export function stripStoryCommand(text: string): string {
  return (text || '')
    .replace(/(^|\s)\/story(\s+(day|d|today|1d|week|w|7d|month|m|30d|year|y|365d))?\b/gi, '$1')
    .replace(/📖/g, '')
    .trim()
}
