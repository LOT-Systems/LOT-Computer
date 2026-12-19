/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Log Command Registry — single source of truth.
 *
 * Every slash command / emoji trigger the Log (Journal) understands is
 * declared exactly once here. Two consumers read it:
 *
 *   1. logTriggers.ts  → detection rules (keywords + emojis)
 *   2. /system         → the help screen, grouped by section
 *
 * Before this registry the /system screen was a hand-maintained string
 * list that drifted from the detector (e.g. /scan's `/ai` alias and the
 * /story emoji were never shown). Adding a command now means adding one
 * object below; detection and documentation update together.
 */

export type LogTrigger =
  | 'toggle-synth'
  | 'ai-scan'
  | 'silent-mode'
  | 'breathe'
  | 'force-fast'
  | 'radio-toggle'
  | 'night-mode'
  | 'prayer-mode'
  | 'freeze-widgets'
  | 'cohort-support'
  | 'qos-report'
  | 'assembly-check'
  | 'phys-report'
  | 'sil-check'
  | 'qi-rfi'
  | 'system-help'
  | 'story-mode'
  | 'how-checkin'
  | 'arc-status'

export type CommandSection = 'NARRATIVE' | 'INTELLIGENCE' | 'RITUAL' | 'STATE' | 'ENVIRONMENT' | 'SYSTEM'

export const COMMAND_SECTION_ORDER: CommandSection[] = [
  'NARRATIVE',
  'INTELLIGENCE',
  'STATE',
  'RITUAL',
  'ENVIRONMENT',
  'SYSTEM',
]

export interface LogCommand {
  trigger: LogTrigger
  /** Primary keyword, shown in /system. Lower-case, no slash. Empty = emoji-only. */
  command: string
  /** Extra keywords that fire the same trigger. */
  aliases: string[]
  emojis: string[]
  /** Argument hint shown after the command, e.g. "[day|week|month|year]". */
  args?: string
  section: CommandSection
  description: string
  /**
   * Armed commands wait for the operator to stop typing before firing,
   * so arguments typed after the keyword are captured (/story month,
   * /qi why am I tired). Instant commands fire on the keyword itself.
   */
  armed?: boolean
}

export const LOG_COMMANDS: LogCommand[] = [
  // ── NARRATIVE — the compression loop ──
  {
    trigger: 'story-mode', command: 'story', aliases: [], emojis: ['📖'],
    args: '[day|week|month|year]', section: 'NARRATIVE', armed: true,
    description: 'Compressed story of your window (default week)',
  },
  {
    trigger: 'arc-status', command: 'arc', aliases: ['level', 'xp'], emojis: [],
    section: 'NARRATIVE',
    description: 'Arcade progression — level, rank, XP',
  },
  // ── INTELLIGENCE ──
  {
    trigger: 'qi-rfi', command: 'qi', aliases: [], emojis: [],
    args: '[query]', section: 'INTELLIGENCE', armed: true,
    description: 'Ask the Quantum Intelligence engine',
  },
  {
    trigger: 'ai-scan', command: 'scan', aliases: ['ai'], emojis: [],
    section: 'INTELLIGENCE', description: 'System status overview',
  },
  {
    trigger: 'qos-report', command: 'qos', aliases: ['os-report'], emojis: [],
    section: 'INTELLIGENCE', description: 'Quantum OS state analysis',
  },
  {
    trigger: 'assembly-check', command: 'assembly', aliases: ['assemble'], emojis: [],
    section: 'INTELLIGENCE', description: 'Self-assembly module status',
  },
  // ── STATE ──
  {
    trigger: 'phys-report', command: 'phys', aliases: ['cohort-report'], emojis: [],
    section: 'STATE', description: 'Physiological cohort report',
  },
  {
    trigger: 'sil-check', command: 'sil', aliases: ['silence-check'], emojis: [],
    section: 'STATE', description: 'Signal silence pattern check',
  },
  {
    trigger: 'silent-mode', command: 'silent', aliases: ['quiet'], emojis: [],
    section: 'STATE', description: 'Signal silence readout',
  },
  {
    trigger: 'how-checkin', command: 'how', aliases: [], emojis: [],
    section: 'STATE', description: 'Open LOT AI check-in (System tab)',
  },
  {
    trigger: 'cohort-support', command: '', aliases: [], emojis: ['❗', '‼️', '‼'],
    section: 'STATE', description: 'Flag the entry for cohort support',
  },
  // ── RITUAL ──
  {
    trigger: 'prayer-mode', command: 'prayer', aliases: ['candle'], emojis: ['🕯️', '🕯'],
    section: 'RITUAL', description: 'Contextual scripture',
  },
  {
    trigger: 'breathe', command: 'breathe', aliases: ['breath'], emojis: [],
    section: 'RITUAL', description: '4-2-6 breathing exercise',
  },
  {
    trigger: 'freeze-widgets', command: 'freeze', aliases: ['pause'], emojis: ['🧊'],
    section: 'RITUAL', description: 'Pause and reflect protocol',
  },
  {
    trigger: 'force-fast', command: 'fast', aliases: [], emojis: [],
    section: 'RITUAL', description: 'Orthodox fasting calendar',
  },
  // ── ENVIRONMENT ──
  {
    trigger: 'night-mode', command: 'night', aliases: [], emojis: ['🌙'],
    section: 'ENVIRONMENT', description: 'Dark mode',
  },
  {
    trigger: 'radio-toggle', command: 'radio', aliases: [], emojis: ['🎧'],
    section: 'ENVIRONMENT', description: 'Toggle radio',
  },
  {
    trigger: 'toggle-synth', command: 'synth', aliases: ['keyboard'], emojis: ['🎹'],
    section: 'ENVIRONMENT', description: 'Toggle keyboard sound',
  },
  // ── SYSTEM ──
  {
    trigger: 'system-help', command: 'system', aliases: ['commands', 'help'], emojis: [],
    section: 'SYSTEM', description: 'This command index',
  },
]

export function getCommand(trigger: LogTrigger): LogCommand | undefined {
  return LOG_COMMANDS.find(c => c.trigger === trigger)
}

export function isArmedTrigger(trigger: LogTrigger): boolean {
  return !!getCommand(trigger)?.armed
}

/**
 * Render the /system screen. Lines starting with "/" or an emoji are
 * command rows (`<cmd>  <desc>` split on 2+ spaces); everything else is a
 * section header. The Log's SYSTEM block renders that convention.
 */
export function formatSystemHelp(): string {
  const lines: string[] = ['LOT® LOG — COMMAND INDEX', '']
  for (const section of COMMAND_SECTION_ORDER) {
    const cmds = LOG_COMMANDS.filter(c => c.section === section)
    if (!cmds.length) continue
    lines.push(section)
    for (const c of cmds) {
      const head = c.command
        ? `/${c.command}${c.args ? ` ${c.args}` : ''}`
        : c.emojis[0]
      const extras = [
        ...c.aliases.map(a => `/${a}`),
        ...(c.command ? c.emojis.slice(0, 1) : []),
      ]
      const desc = extras.length ? `${c.description} · ${extras.join(' ')}` : c.description
      lines.push(`${head}  ${desc}`)
    }
    lines.push('')
  }
  lines.push('SHORTCUTS')
  lines.push('Ctrl+Enter  Save log immediately')
  return lines.join('\n')
}
