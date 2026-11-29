/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOG COMMAND REGISTRY
 *
 * Single source of truth for what `/system` prints. Every user-facing slash
 * command in the Log lives here, grouped by doctrine. Detection itself stays
 * in logTriggers.ts (pure regex); this file only describes and renders.
 *
 * Adding a command: add the trigger rule in logTriggers.ts, the handler in
 * Logs.tsx NoteEditor, then one row here. `trigger` keeps the three in sync.
 */

import type { LogTrigger } from '#client/utils/logTriggers'

export type LogCommandGroup = 'STORY' | 'INTELLIGENCE' | 'SELF-CARE' | 'ENVIRONMENT' | 'SYSTEM'

export interface LogCommand {
  usage: string
  description: string
  group: LogCommandGroup
  trigger: LogTrigger
}

export const LOG_COMMANDS: LogCommand[] = [
  { group: 'STORY',        trigger: 'story-mode',     usage: '/story',          description: 'Compressed story of your week' },
  { group: 'STORY',        trigger: 'story-mode',     usage: '/story day',      description: 'Compress today' },
  { group: 'STORY',        trigger: 'story-mode',     usage: '/story month',    description: 'Compress the last 30 days' },
  { group: 'STORY',        trigger: 'story-mode',     usage: '/story year',     description: 'Compress the last 365 days' },
  { group: 'INTELLIGENCE', trigger: 'qi-rfi',         usage: '/qi [query]',     description: 'Ask the Quantum Intelligence engine' },
  { group: 'INTELLIGENCE', trigger: 'ai-scan',        usage: '/scan',           description: 'System status overview' },
  { group: 'INTELLIGENCE', trigger: 'qos-report',     usage: '/qos',            description: 'Quantum OS state analysis' },
  { group: 'INTELLIGENCE', trigger: 'phys-report',    usage: '/phys',           description: 'Physiological cohort report' },
  { group: 'INTELLIGENCE', trigger: 'assembly-check', usage: '/assembly',       description: 'Self-assembly module status' },
  { group: 'SELF-CARE',    trigger: 'how-checkin',    usage: '/how',            description: 'Open LOT AI check-in (System tab)' },
  { group: 'SELF-CARE',    trigger: 'breathe',        usage: '/breathe',        description: '4-2-6 breathing exercise' },
  { group: 'SELF-CARE',    trigger: 'freeze-widgets', usage: '/freeze',         description: 'Pause and reflect protocol' },
  { group: 'SELF-CARE',    trigger: 'prayer-mode',    usage: '/prayer',         description: 'Contextual scripture' },
  { group: 'SELF-CARE',    trigger: 'force-fast',     usage: '/fast',           description: 'Orthodox fasting calendar' },
  { group: 'SELF-CARE',    trigger: 'silent-mode',    usage: '/silent',         description: 'Signal silence check' },
  { group: 'ENVIRONMENT',  trigger: 'radio-toggle',   usage: '/radio',          description: 'Toggle radio' },
  { group: 'ENVIRONMENT',  trigger: 'toggle-synth',   usage: '/synth',          description: 'Toggle keyboard sound' },
  { group: 'ENVIRONMENT',  trigger: 'night-mode',     usage: '/night',          description: 'Dark mode' },
  { group: 'SYSTEM',       trigger: 'system-help',    usage: '/system',         description: 'This screen' },
]

const GROUP_ORDER: LogCommandGroup[] = ['STORY', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT', 'SYSTEM']

/**
 * Renders the /system screen as newline text. Rendering contract (Logs.tsx):
 * lines starting with "/" are command rows split on 2+ spaces; any other
 * non-empty line is a section label; empty lines are spacers.
 */
export function renderSystemHelp(): string {
  const lines: string[] = []
  for (const group of GROUP_ORDER) {
    const rows = LOG_COMMANDS.filter(c => c.group === group)
    if (!rows.length) continue
    if (lines.length) lines.push('')
    lines.push(group)
    for (const c of rows) lines.push(`${c.usage.padEnd(16)}  ${c.description}`)
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter      Save log immediately')
  lines.push('', 'EVERY ENTRY IS STAMPED WITH ITS MOMENT · WEATHER · PLACE · SKY')
  return lines.join('\n')
}
