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

// ---------------------------------------------------------------------------
// LOG COMMAND REGISTRY — single source of truth for /system.
// Every slash command shown to the user lives here. The /system screen is
// rendered from this table, so help can never drift from the detector.
// ---------------------------------------------------------------------------

export type LogCommandGroup = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT'

export interface LogCommand {
  command: string        // as typed, e.g. '/story [day|week|month|year]'
  description: string
  group: LogCommandGroup
  trigger: LogTrigger
}

export const LOG_COMMANDS: LogCommand[] = [
  { group: 'NARRATIVE',    trigger: 'story-mode',     command: '/story',        description: 'Compressed story of your week' },
  { group: 'NARRATIVE',    trigger: 'story-mode',     command: '/story day',    description: 'Compress today' },
  { group: 'NARRATIVE',    trigger: 'story-mode',     command: '/story month',  description: 'Compress the last 30 days' },
  { group: 'NARRATIVE',    trigger: 'story-mode',     command: '/story year',   description: 'Compress the last 365 days' },
  { group: 'NARRATIVE',    trigger: 'prayer-mode',    command: '/prayer',       description: 'Contextual scripture for this entry' },
  { group: 'INTELLIGENCE', trigger: 'qi-rfi',         command: '/qi [query]',   description: 'Ask the Quantum Intelligence engine' },
  { group: 'INTELLIGENCE', trigger: 'ai-scan',        command: '/scan',         description: 'System status overview' },
  { group: 'INTELLIGENCE', trigger: 'qos-report',     command: '/qos',          description: 'Quantum OS state analysis' },
  { group: 'INTELLIGENCE', trigger: 'assembly-check', command: '/assembly',     description: 'Self-assembly module status' },
  { group: 'INTELLIGENCE', trigger: 'phys-report',    command: '/phys',         description: 'Physiological cohort report' },
  { group: 'INTELLIGENCE', trigger: 'how-checkin',    command: '/how',          description: 'Open LOT AI check-in (System tab)' },
  { group: 'SELF-CARE',    trigger: 'breathe',        command: '/breathe',      description: '4-2-6 breathing exercise' },
  { group: 'SELF-CARE',    trigger: 'freeze-widgets', command: '/freeze',       description: 'Pause and reflect protocol' },
  { group: 'SELF-CARE',    trigger: 'silent-mode',    command: '/silent',       description: 'Signal silence check' },
  { group: 'SELF-CARE',    trigger: 'force-fast',     command: '/fast',         description: 'Orthodox fasting calendar' },
  { group: 'ENVIRONMENT',  trigger: 'toggle-synth',   command: '/synth',        description: 'Toggle keyboard sound' },
  { group: 'ENVIRONMENT',  trigger: 'radio-toggle',   command: '/radio',        description: 'Toggle radio' },
  { group: 'ENVIRONMENT',  trigger: 'night-mode',     command: '/night',        description: 'Dark mode' },
  { group: 'ENVIRONMENT',  trigger: 'system-help',    command: '/system',       description: 'This command screen' },
]

const GROUP_ORDER: LogCommandGroup[] = ['NARRATIVE', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT']

/**
 * Renders the /system screen as plain lines. Lines starting with '/'
 * are commands (two-space gap before the description); other non-empty
 * lines are section labels. The Log renderer relies on that contract.
 */
export function renderSystemHelp(): string[] {
  const width = Math.max(...LOG_COMMANDS.map(c => c.command.length)) + 2
  const lines: string[] = []
  for (const group of GROUP_ORDER) {
    const cmds = LOG_COMMANDS.filter(c => c.group === group)
    if (!cmds.length) continue
    if (lines.length) lines.push('')
    lines.push(group)
    for (const c of cmds) lines.push(c.command.padEnd(width) + c.description)
  }
  lines.push('', 'EMOJI', '📖 story · 🕯️ prayer · 🎹 synth · 🎧 radio · 🌙 night · 🧊 freeze')
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter  Save entry immediately')
  return lines
}

export { parseStoryCommand } from '#shared/utils/storyCompression'
