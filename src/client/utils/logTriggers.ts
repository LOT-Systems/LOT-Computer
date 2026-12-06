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
  // qi-rfi and story-mode take arguments → committed on Enter, see
  // detectNewCommittedCommands(). Only the 📖 emoji fires story instantly.
  { trigger: 'system-help',    emojis: [],        keywords: ['system', 'commands'] },
  { trigger: 'story-mode',     emojis: ['📖'],    keywords: [] },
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

// ────────────────────────────────────────────────────────────────────────────
// Argument commands — committed on Enter
// ────────────────────────────────────────────────────────────────────────────
//
// `/story week` and `/qi what is my pattern` carry arguments. Firing on the
// first keystroke after "/story" would lock the horizon to `day` before the
// operator finishes typing. These commands therefore fire only when the
// command line is COMMITTED: the operator presses Enter and the line is
// followed by a newline. Delta detection works on occurrence counts so the
// machine-appended output (📖 …) never re-fires the command.

export type CommittedCommand =
  | { trigger: 'story-mode'; horizon: 'day' | 'week' | 'month' | 'year' }
  | { trigger: 'qi-rfi'; query: string }

const HORIZON_TOKENS: Record<string, 'day' | 'week' | 'month' | 'year'> = {
  d: 'day', day: 'day', today: 'day',
  w: 'week', week: 'week',
  m: 'month', month: 'month',
  y: 'year', year: 'year',
}

/** All committed argument-commands in `text`, in order of appearance. */
export function parseCommittedCommands(text: string): CommittedCommand[] {
  if (!text) return []
  const out: CommittedCommand[] = []
  const re = /(^|\n)[ \t]*\/(story|qi)\b([^\n]*)\n/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const cmd = m[2].toLowerCase()
    const arg = m[3].trim()
    if (cmd === 'story') {
      const h = HORIZON_TOKENS[arg.split(/\s+/)[0]?.toLowerCase() || ''] || 'day'
      out.push({ trigger: 'story-mode', horizon: h })
    } else if (arg.length >= 2) {
      out.push({ trigger: 'qi-rfi', query: arg })
    }
    // Step back one char so a newline can terminate one line and start the next.
    re.lastIndex = Math.max(re.lastIndex - 1, m.index + 1)
  }
  return out
}

function commandKey(c: CommittedCommand): string {
  return c.trigger === 'story-mode' ? `story:${c.horizon}` : `qi:${c.query.toLowerCase()}`
}

/**
 * Committed commands present in `text` that were not present in
 * `previousText` (multiset difference by command+argument).
 */
export function detectNewCommittedCommands(
  text: string,
  previousText: string
): CommittedCommand[] {
  const prior = new Map<string, number>()
  for (const c of parseCommittedCommands(previousText)) {
    prior.set(commandKey(c), (prior.get(commandKey(c)) || 0) + 1)
  }
  const fresh: CommittedCommand[] = []
  for (const c of parseCommittedCommands(text)) {
    const k = commandKey(c)
    const n = prior.get(k) || 0
    if (n > 0) prior.set(k, n - 1)
    else fresh.push(c)
  }
  return fresh
}

// ────────────────────────────────────────────────────────────────────────────
// Command registry — single source of truth for `/system`
// ────────────────────────────────────────────────────────────────────────────

export interface SystemCommand {
  cmd: string
  args?: string
  desc: string
  group: 'STORY' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT' | 'SYSTEM'
  emoji?: string
  /** Fires on Enter rather than instantly. */
  committed?: boolean
}

export const SYSTEM_COMMANDS: SystemCommand[] = [
  { cmd: '/story', args: '[day|week|month|year]', desc: 'Compressed story of your day, week, month or year', group: 'STORY', emoji: '📖', committed: true },
  { cmd: '/prayer', desc: 'Contextual scripture', group: 'STORY', emoji: '🕯️' },
  { cmd: '/qi', args: '<query>', desc: 'Ask the Quantum Intelligence engine', group: 'INTELLIGENCE', committed: true },
  { cmd: '/scan', desc: 'System status overview', group: 'INTELLIGENCE' },
  { cmd: '/qos', desc: 'Quantum OS state analysis', group: 'INTELLIGENCE' },
  { cmd: '/phys', desc: 'Physiological cohort report', group: 'INTELLIGENCE' },
  { cmd: '/assembly', desc: 'Self-assembly module status', group: 'INTELLIGENCE' },
  { cmd: '/how', desc: 'Open LOT AI check-in (System tab)', group: 'INTELLIGENCE' },
  { cmd: '/breathe', desc: '4-2-6 breathing exercise', group: 'SELF-CARE' },
  { cmd: '/freeze', desc: 'Pause and reflect protocol', group: 'SELF-CARE', emoji: '🧊' },
  { cmd: '/silent', desc: 'Signal silence check', group: 'SELF-CARE' },
  { cmd: '/fast', desc: 'Orthodox fasting calendar', group: 'SELF-CARE' },
  { cmd: '/radio', desc: 'Toggle radio', group: 'ENVIRONMENT', emoji: '🎧' },
  { cmd: '/synth', desc: 'Toggle keyboard sound', group: 'ENVIRONMENT', emoji: '🎹' },
  { cmd: '/night', desc: 'Dark mode', group: 'ENVIRONMENT', emoji: '🌙' },
  { cmd: '/system', desc: 'This command index', group: 'SYSTEM' },
]

/**
 * Render the `/system` help screen as lines. Lines starting with "/" are
 * command rows (command and description separated by 2+ spaces); other
 * non-empty lines are section labels.
 */
export function renderSystemHelp(): string[] {
  const groups: SystemCommand['group'][] = ['STORY', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT', 'SYSTEM']
  const lines: string[] = []
  for (const g of groups) {
    const cmds = SYSTEM_COMMANDS.filter(c => c.group === g)
    if (!cmds.length) continue
    if (lines.length) lines.push('')
    lines.push(g)
    for (const c of cmds) {
      const head = c.args ? `${c.cmd} ${c.args}` : c.cmd
      const tail = [c.desc, c.committed ? '(↵)' : '', c.emoji ? `· ${c.emoji}` : ''].filter(Boolean).join(' ')
      lines.push(`${head}  ${tail}`)
    }
  }
  lines.push('', 'SHORTCUTS', '↵ after /story or /qi  Run command', 'Ctrl+Enter  Save log immediately')
  return lines
}
