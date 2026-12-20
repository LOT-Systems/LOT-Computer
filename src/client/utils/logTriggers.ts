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
// LOG COMMAND REGISTRY (LCR)
//
// Single source of truth for the `/system` help screen. Every slash
// command the Log understands is declared here with its group, usage and
// one-line description. `/system` renders this table — it can no longer
// drift from what the detector actually handles (see the registry-parity
// check in scripts/tests/test-log-commands.ts).
// Doc: docs/technical/LOG_COMMAND_SYSTEM.md
// ---------------------------------------------------------------------------

export type LogCommandGroup = 'NARRATIVE' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT' | 'SYSTEM'

export interface LogCommand {
  usage: string
  trigger: LogTrigger
  group: LogCommandGroup
  description: string
  emoji?: string
}

export const LOG_COMMANDS: LogCommand[] = [
  { usage: '/story [day|week|month|year]', trigger: 'story-mode', group: 'NARRATIVE', emoji: '📖', description: 'Compressed story of your period (default: week)' },
  { usage: '/prayer', trigger: 'prayer-mode', group: 'NARRATIVE', emoji: '🕯️', description: 'Contextual scripture for this moment' },
  { usage: '/how', trigger: 'how-checkin', group: 'NARRATIVE', description: 'Open LOT AI check-in (System tab)' },
  { usage: '/qi [query]', trigger: 'qi-rfi', group: 'INTELLIGENCE', description: 'Ask the Quantum Intelligence engine' },
  { usage: '/scan', trigger: 'ai-scan', group: 'INTELLIGENCE', description: 'System status overview' },
  { usage: '/qos', trigger: 'qos-report', group: 'INTELLIGENCE', description: 'Quantum OS state analysis' },
  { usage: '/assembly', trigger: 'assembly-check', group: 'INTELLIGENCE', description: 'Self-assembly module status' },
  { usage: '/phys', trigger: 'phys-report', group: 'INTELLIGENCE', description: 'Physiological cohort report' },
  { usage: '/breathe', trigger: 'breathe', group: 'SELF-CARE', description: '4-2-6 breathing exercise' },
  { usage: '/freeze', trigger: 'freeze-widgets', group: 'SELF-CARE', emoji: '🧊', description: 'Pause and reflect protocol' },
  { usage: '/silent', trigger: 'silent-mode', group: 'SELF-CARE', description: 'Signal silence check' },
  { usage: '/fast', trigger: 'force-fast', group: 'SELF-CARE', description: 'Orthodox fasting calendar' },
  { usage: '/sil', trigger: 'sil-check', group: 'SELF-CARE', description: 'Silence-pattern check' },
  { usage: '/synth', trigger: 'toggle-synth', group: 'ENVIRONMENT', emoji: '🎹', description: 'Toggle keyboard sound' },
  { usage: '/radio', trigger: 'radio-toggle', group: 'ENVIRONMENT', emoji: '🎧', description: 'Toggle radio' },
  { usage: '/night', trigger: 'night-mode', group: 'ENVIRONMENT', emoji: '🌙', description: 'Night mode' },
  { usage: '/system', trigger: 'system-help', group: 'SYSTEM', description: 'This command index' },
]

const GROUP_ORDER: LogCommandGroup[] = ['NARRATIVE', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT', 'SYSTEM']

/**
 * Builds the `/system` screen as plain lines. Lines starting with "/"
 * are command rows (usage + 2+ spaces + description); other non-empty
 * lines are section headers — the renderer in Logs.tsx relies on this.
 */
export function buildSystemHelp(extra?: { arcade?: string | null }): string[] {
  const lines: string[] = ['LOG COMMAND INDEX']
  for (const group of GROUP_ORDER) {
    const cmds = LOG_COMMANDS.filter(c => c.group === group)
    if (!cmds.length) continue
    lines.push('', group)
    for (const c of cmds) {
      lines.push(`${c.usage.padEnd(30)}  ${c.description}${c.emoji ? ` · ${c.emoji}` : ''}`)
    }
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter    Save log immediately')
  lines.push('', 'Every entry is recorded with its moment: time, weather, place, sky.')
  if (extra?.arcade) lines.push(extra.arcade)
  return lines
}

export type { StoryScope } from '#shared/utils/story-compression'
export { parseStoryScope } from '#shared/utils/story-compression'
