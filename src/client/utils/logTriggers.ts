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
  | 'context-snapshot'  // /context — snapshot of the environment around this moment
  | 'arcade-rank'       // /rank — Arcade evolution: XP, level, rank, streak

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
  { trigger: 'context-snapshot', emojis: [],      keywords: ['context', 'now'] },
  { trigger: 'arcade-rank',    emojis: [],        keywords: ['rank', 'xp', 'arcade'] },
]

/**
 * Triggers that take an argument after the command (e.g. "/qi why",
 * "/story week"). Detection fires on the first keystroke that completes
 * the command token, before the argument is typed — so call sites must
 * resolve these against a *debounced* value. See NoteEditor.
 */
export const ARG_TRIGGERS: ReadonlySet<LogTrigger> = new Set<LogTrigger>([
  'qi-rfi',
  'story-mode',
])

/**
 * Command registry — single source of truth for the /system screen.
 * Order is the display order. Keep in sync with RULES above
 * (logTriggers.test enforces that every listed command is detectable).
 */
export interface CommandDoc {
  usage: string
  description: string
  group: 'NARRATIVE' | 'CONTEXT' | 'ARCADE' | 'ENGINE' | 'RITUAL' | 'INTERFACE'
}

export const COMMANDS: CommandDoc[] = [
  { group: 'NARRATIVE', usage: '/story',          description: 'Compressed story of your day' },
  { group: 'NARRATIVE', usage: '/story week',     description: 'Compress the last 7 days' },
  { group: 'NARRATIVE', usage: '/story month',    description: 'Compress the last 30 days' },
  { group: 'NARRATIVE', usage: '/story year',     description: 'Compress the last 365 days' },
  { group: 'NARRATIVE', usage: '/prayer',         description: 'Contextual scripture' },
  { group: 'CONTEXT',   usage: '/context',        description: 'Snapshot of this moment: time, weather, sky' },
  { group: 'CONTEXT',   usage: '/how',            description: 'Open LOT AI check-in (System tab)' },
  { group: 'ARCADE',    usage: '/rank',           description: 'XP, level, rank and streak' },
  { group: 'ENGINE',    usage: '/qi [query]',     description: 'Ask the Quantum Intelligence engine' },
  { group: 'ENGINE',    usage: '/scan',           description: 'System status overview' },
  { group: 'ENGINE',    usage: '/qos',            description: 'Quantum OS state analysis' },
  { group: 'ENGINE',    usage: '/assembly',       description: 'Self-assembly module status' },
  { group: 'ENGINE',    usage: '/phys',           description: 'Physiological cohort report' },
  { group: 'RITUAL',    usage: '/breathe',        description: '4-2-6 breathing exercise' },
  { group: 'RITUAL',    usage: '/freeze',         description: 'Pause and reflect protocol' },
  { group: 'RITUAL',    usage: '/silent',         description: 'Signal silence check' },
  { group: 'RITUAL',    usage: '/fast',           description: 'Orthodox fasting calendar' },
  { group: 'INTERFACE', usage: '/synth',          description: 'Toggle keyboard sound' },
  { group: 'INTERFACE', usage: '/radio',          description: 'Toggle radio' },
  { group: 'INTERFACE', usage: '/night',          description: 'Dark mode' },
  { group: 'INTERFACE', usage: '/system',         description: 'This screen' },
]

/**
 * Renders the /system screen. Group headers are plain uppercase lines;
 * command lines start with "/" and separate usage from description by
 * two or more spaces (the Log renderer splits on that).
 */
export function formatSystemHelp(): string {
  const lines: string[] = []
  let group = ''
  for (const c of COMMANDS) {
    if (c.group !== group) {
      if (lines.length) lines.push('')
      lines.push(c.group)
      group = c.group
    }
    lines.push(`${c.usage.padEnd(14)}  ${c.description}`)
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter      Save log immediately')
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
