/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOG COMMAND REGISTRY — single source of truth for /system.
 *
 * Before this registry the /system help screen was a hand-written string
 * array inside Logs.tsx and drifted from logTriggers.ts (commands existed
 * that /system never listed, and vice-versa). Now:
 *
 *   logTriggers.ts  — detection (which trigger fired)
 *   logCommands.ts  — presentation (what /system shows)
 *
 * `assertRegistryCoverage()` (run by scripts/tests/test-log-commands.ts)
 * fails the build-check if a LogTrigger has no registry entry.
 */

import type { LogTrigger } from './logTriggers'
import { ALL_LOG_TRIGGERS } from './logTriggers'

export type CommandGroup = 'NARRATIVE' | 'ENGINE' | 'RITUAL' | 'ENVIRONMENT' | 'SYSTEM'

export interface LogCommand {
  trigger: LogTrigger
  usage: string // as shown in /system, e.g. "/story [day|week|month|year]"
  description: string
  group: CommandGroup
  emoji?: string
}

export const LOG_COMMANDS: LogCommand[] = [
  // NARRATIVE — the compressed-story loop
  { trigger: 'story-mode', usage: '/story', description: 'Compressed story — adaptive window', group: 'NARRATIVE', emoji: '📖' },
  { trigger: 'story-mode', usage: '/story day', description: 'Story of the last 24 hours', group: 'NARRATIVE' },
  { trigger: 'story-mode', usage: '/story week', description: 'Story of the last 7 days', group: 'NARRATIVE' },
  { trigger: 'story-mode', usage: '/story month', description: 'Story of the last 30 days', group: 'NARRATIVE' },
  { trigger: 'story-mode', usage: '/story year', description: 'Story of the last 365 days', group: 'NARRATIVE' },
  { trigger: 'how-checkin', usage: '/how', description: 'Open LOT AI check-in (System tab)', group: 'NARRATIVE' },

  // ENGINE — Quantum Intent Engine surfaces
  { trigger: 'qi-rfi', usage: '/qi [query]', description: 'Ask the Quantum Intelligence engine', group: 'ENGINE' },
  { trigger: 'ai-scan', usage: '/scan', description: 'System status overview', group: 'ENGINE' },
  { trigger: 'qos-report', usage: '/qos', description: 'Quantum OS state analysis', group: 'ENGINE' },
  { trigger: 'assembly-check', usage: '/assembly', description: 'Self-assembly module status', group: 'ENGINE' },
  { trigger: 'phys-report', usage: '/phys', description: 'Physiological cohort report', group: 'ENGINE' },
  { trigger: 'sil-check', usage: '/sil', description: 'Signal silence check', group: 'ENGINE' },

  // RITUAL — self-care protocols
  { trigger: 'prayer-mode', usage: '/prayer', description: 'Contextual scripture', group: 'RITUAL', emoji: '🕯️' },
  { trigger: 'breathe', usage: '/breathe', description: '4-2-6 breathing exercise', group: 'RITUAL' },
  { trigger: 'freeze-widgets', usage: '/freeze', description: 'Pause and reflect protocol', group: 'RITUAL', emoji: '🧊' },
  { trigger: 'force-fast', usage: '/fast', description: 'Orthodox fasting calendar', group: 'RITUAL' },
  { trigger: 'silent-mode', usage: '/silent', description: 'Signal silence acknowledgement', group: 'RITUAL' },

  // ENVIRONMENT — sensory surface
  { trigger: 'toggle-synth', usage: '/synth', description: 'Toggle keyboard sound', group: 'ENVIRONMENT', emoji: '🎹' },
  { trigger: 'radio-toggle', usage: '/radio', description: 'Toggle radio', group: 'ENVIRONMENT', emoji: '🎧' },
  { trigger: 'night-mode', usage: '/night', description: 'Dark mode', group: 'ENVIRONMENT', emoji: '🌙' },
  { trigger: 'cohort-support', usage: '❗', description: 'Signal the cohort for support', group: 'ENVIRONMENT' },

  // SYSTEM
  { trigger: 'system-help', usage: '/system', description: 'This command index', group: 'SYSTEM' },
]

export const GROUP_ORDER: CommandGroup[] = ['NARRATIVE', 'ENGINE', 'RITUAL', 'ENVIRONMENT', 'SYSTEM']

/**
 * Lines for the /system Block. Format contract with the Logs.tsx renderer:
 *   - header lines are UPPERCASE and do not start with "/"
 *   - command lines start with the usage, then ≥2 spaces, then description
 *   - blank line = section gap
 *   - non-slash usages (❗) are still command lines: the renderer keys on
 *     the ≥2-space gap, not on the leading "/"
 */
export function renderSystemHelp(): string[] {
  const lines: string[] = []
  for (const group of GROUP_ORDER) {
    const cmds = LOG_COMMANDS.filter(c => c.group === group)
    if (!cmds.length) continue
    if (lines.length) lines.push('')
    lines.push(group)
    for (const c of cmds) {
      const usage = c.emoji && c.usage.startsWith('/') ? `${c.usage} ${c.emoji}` : c.usage
      lines.push(`${usage.padEnd(22, ' ')}  ${c.description}`)
    }
  }
  lines.push('', 'SHORTCUTS', `${'Ctrl+Enter'.padEnd(22, ' ')}  Save log immediately`)
  return lines
}

/** Triggers without a registry row. Empty array = full coverage. */
export function missingRegistryTriggers(): LogTrigger[] {
  const covered = new Set(LOG_COMMANDS.map(c => c.trigger))
  return ALL_LOG_TRIGGERS.filter(t => !covered.has(t))
}
