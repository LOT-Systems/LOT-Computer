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

import {
  DEFAULT_STORY_PERIOD,
  LOG_COMMANDS,
  type LogCommandGroup,
  type LogTrigger,
  type StoryPeriod,
} from '#shared/constants/log-commands'

export type { LogTrigger, StoryPeriod }

/**
 * Returns every immediate trigger present in `text`. An empty array means
 * the text is ordinary. Commands that take an argument are not reported
 * here; see parseInvocations. Order reflects the order of `LOG_COMMANDS`,
 * not the text — call sites that need "first occurrence" can scan manually.
 */
export function detectTriggers(text: string): LogTrigger[] {
  if (!text) return []
  const hits: LogTrigger[] = []
  const lower = text.toLowerCase()

  for (const rule of LOG_COMMANDS) {
    if (rule.takesArgument) continue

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

/**
 * Commands that take an argument: /story [period] and /qi [question].
 *
 * They cannot fire on the keystroke that completes the word, because the
 * argument is still to come. The call site passes text that has settled
 * (debounced) and fires when the value differs from the last one it ran.
 *
 * A bare 📖 is the command; 📖 followed by prose is a story already told.
 */
export function parseInvocations(text: string): {
  story: StoryPeriod | null
  qi: string | null
} {
  const story =
    text.match(/(?:^|\s)\/story(?![\w-])(?:[ \t]+(day|week|month|year)(?![\w-]))?/i) ||
    text.match(/📖[ \t]*(day|week|month|year)?[ \t]*$/imu)
  const qi = text.match(/(?:^|\s)\/qi[ \t]+(\S.+)/i)
  return {
    story: story
      ? ((story[1]?.toLowerCase() as StoryPeriod | undefined) ?? DEFAULT_STORY_PERIOD)
      : null,
    qi: qi ? qi[1].trim() : null,
  }
}

/** The /system screen, generated from the registry so it cannot go stale. */
export function formatCommandList(): string {
  const groups: LogCommandGroup[] = ['NARRATIVE', 'SELF-CARE', 'STATUS', 'ENVIRONMENT']
  const lines: string[] = []
  for (const group of groups) {
    if (lines.length) lines.push('')
    lines.push(group)
    for (const c of LOG_COMMANDS.filter((x) => x.group === group)) {
      const name = `/${c.keywords[0]}${c.usage ? ` ${c.usage}` : ''}`
      const also = [...c.keywords.slice(1).map((k) => `/${k}`), ...c.emojis.slice(0, 1)]
      lines.push(`${name.padEnd(16)}${c.description}${also.length ? ` (${also.join(', ')})` : ''}`)
    }
  }
  lines.push('', 'SHORTCUTS', 'Ctrl+Enter      Save log immediately')
  return lines.join('\n')
}

/**
 * The /arcade screen. Reads the level engine the System tab already uses
 * (rpg-narrative.ts), so the Log cannot show a second, different level.
 */
export function formatArcade(n: {
  currentLevel: number
  totalXP: number
  currentArc: {
    chapter: number
    title: string
    activeQuests: Array<{ title: string; progress: number }>
  }
  nextMilestone: { level: number; title: string } | null
  achievements: Array<{ unlocked: boolean }>
} | null): string {
  if (!n) return 'LEVEL           0\nNEXT            WRITE YOUR FIRST ENTRY'
  const rows: Array<[string, string]> = [
    ['LEVEL', String(n.currentLevel)],
    ['XP', String(n.totalXP)],
    ['ARC', `${n.currentArc.chapter} · ${n.currentArc.title.toUpperCase()}`],
    ['NEXT', n.nextMilestone
      ? `${n.nextMilestone.title.toUpperCase()} AT LEVEL ${n.nextMilestone.level}`
      : 'ALL MILESTONES REACHED'],
    ['ACHIEVED', `${n.achievements.filter((a) => a.unlocked).length}/${n.achievements.length}`],
    ...n.currentArc.activeQuests.map((q): [string, string] => [
      'QUEST',
      `${q.title.toUpperCase()} · ${q.progress}%`,
    ]),
  ]
  return rows.map(([k, v]) => `${k.padEnd(16)}${v}`).join('\n')
}
