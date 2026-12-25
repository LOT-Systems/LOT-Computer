#!/usr/bin/env python3
"""Inject Badge Engine v49 (THE ARENA) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(__file__))
from badge_v59_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'dont_panic_towel'" in b and "'arena_enter'" not in b, "already applied or base missing"
# --- union
u = ["  // ── Badge Engine v49 — THE ARENA (Word Turn v49) ──────────────────"]
for g, tag in ((WORD,'Word Turn v49'),(CAL,'Calendar EE v47'),(BEH,'Behavioral v43'),(ACH,'Achievement RPG v47'),(MAS,'Mastery Tier v49'),(SEC,'Secret Boss v46')):
    u.append(f"  // {tag}")
    for t in g:
        hid = ' [HIDDEN]' if g is SEC else ''
        u.append(f"  | '{t[0]}'  // {t[1]}  {t[3].upper()}{hid}")
anchor = "\nexport interface Badge {"
assert b.count(anchor) == 1
b = b.replace(anchor, "\n".join(u) + "\n" + anchor, 1)
# --- records
def rec(id_, sym, name, desc, msg, rar, cat, hidden=False):
    h = "    hidden: true,\n" if hidden else ""
    return (f"  {id_}: {{\n    id: '{id_}',\n    symbol: '{q(sym)}',\n{h}    name: '{q(name)}',\n"
            f"    description: '{q(desc)}',\n    unlockMessage: '↳ {q(msg)}',\n    rarity: '{rar}',\n    category: '{cat}',\n  }},\n")
out = ["\n  // ── Badge Engine v49 — THE ARENA ──────────────────────────────────\n\n"]
for t in WORD:
    ws = ", ".join(f'"{w}"' for w in t[4])
    out.append(rec(t[0], t[1], t[2], f"Write {ws} in any entry", t[6], t[3], 'word_turn') + "\n")
for t in CAL: out.append(rec(t[0], t[1], t[2], f"Check in on {t[4]} ({t[5]})", t[6], t[3], 'calendar_easter_egg') + "\n")
for t in BEH: out.append(rec(t[0], t[1], t[2], t[4], t[5], t[3], 'behavioral') + "\n")
for t in ACH: out.append(rec(t[0], t[1], t[2], t[4], t[5], t[3], 'achievement_rpg') + "\n")
for t in MAS: out.append(rec(t[0], t[1], t[2], t[4], t[5], t[3], 'mastery_tier') + "\n")
for t in SEC:
    ws = ", ".join(f'"{w}"' for w in t[4])
    out.append(rec(t[0], t[1], t[2], f"Write {ws} in any entry", t[6], t[3], 'secret_boss', True) + "\n")
m = re.search(r"\n\}\s*\n(?![\s\S]*\nexport const BADGES)", b)  # placeholder, replaced below
i = b.index("export const BADGES: Record<BadgeType, Badge> = {")
# find the closing "\n}\n" of BADGES at column 0 after i
j = b.index("\n}\n", i)
b = b[:j].rstrip("\n") + "\n" + "".join(out).rstrip("\n") + "\n" + b[j:]
open(bp, 'w', encoding='utf-8').write(b)
# --- easter-eggs
ep = os.path.join(root, 'easter-eggs.ts'); e = open(ep, encoding='utf-8').read()
assert 'checkArenaEngine' not in e
rx = lambda t: f"/(?<![\\w])({t[5]})(?![\\w])/i"
L = ["", "// ── Badge Engine v49 — THE ARENA ────────────────────────────────────────", "",
     "const AR_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const AR_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const AR_WORDS_V49 = AR_WORD_MAP.map(e => e.regex)", ""]
L += r"""
/** Check all Arena (v49) word turns. */
export function checkArenaEngine(journalText: string): BadgeType[] {
  return AR_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Arena (v49) secret boss words. */
export function checkArenaSecrets(journalText: string): BadgeType[] {
  return AR_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award arena_session if 3+ Arena words appear in one entry. */
export function checkArenaSession(journalText: string): BadgeType | null {
  if (hasBadge('arena_session')) return null
  const hits = AR_WORDS_V49.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('arena_session')
    return 'arena_session'
  }
  return null
}

/** Calendar EE v47 — Jan 1 (NG+), Jan 17 (Ali), Nov 27 (Bruce Lee). */
export function checkArenaCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['ng_plus_dawn', 1, 1], ['ali_day', 1, 17], ['dragon_day', 11, 27],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** Longest run of check-ins inside any single Mon–Sun week, from the device-local ledger. */
export function maxCheckInsInWeek(): number {
  if (typeof window === 'undefined') return 0
  try {
    const days: string[] = JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]')
    const perWeek: Record<string, number> = {}
    for (const k of new Set(days)) {
      const d = new Date(k + 'T12:00:00')
      if (isNaN(d.getTime())) continue
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
      const wk = dayKey(d)
      perWeek[wk] = (perWeek[wk] || 0) + 1
    }
    return Math.max(0, ...Object.values(perWeek))
  } catch {
    return 0
  }
}

/** Days between today's check-in and the previous one in the ledger (0 if none). Call after recording today. */
export function daysAwayBeforeToday(now: Date = new Date()): number {
  if (typeof window === 'undefined') return 0
  try {
    const today = dayKey(now)
    const prev = (JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]') as string[])
      .filter(k => k < today).sort().pop()
    if (!prev) return 0
    const a = new Date(prev + 'T12:00:00'), b = new Date(today + 'T12:00:00')
    return Math.round((b.getTime() - a.getTime()) / 86400000)
  } catch {
    return 0
  }
}

const AR_WORD_IDS: BadgeType[] = [
""".split("\n")
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += r"""]
const AR_CAL_IDS: BadgeType[] = ['ng_plus_dawn', 'ali_day', 'dragon_day']

/**
 * Award Arena streak / ledger masteries, comeback, rematch and the v49 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkArenaProgress(
  progress: { streak?: number; checkInDays?: number; daysAway?: number; weekCount?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0, daysAway = 0, weekCount = 0 } = progress
  if (checkInDays >= 10) give('round_ten')
  if (checkInDays >= 100) give('century_club')
  if (streak >= 30) give('iron_streak')
  if (streak >= 100) give('titan_streak')
  if (daysAway >= 14) give('comeback_kid')
  if (weekCount >= 5) give('rematch_ready')
  const owned = AR_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('arena_entry')
  if (owned >= 10) give('arena_class')
  if (owned >= 12) give('arena_complete')
  if (hasBadge('arena_complete') && AR_CAL_IDS.every(b => hasBadge(b))) give('ng_plus_arc')
  if (hasBadge('arena_class') && hasBadge('iron_streak')) give('iron_will_arc')
  if (hasBadge('arena_complete') && hasBadge('arena_session') && hasBadge('comeback_kid')) give('arena_opus')
  return out
}

/** Check-in hook: calendar + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runArenaCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkArenaCalendar()]
  const p = recordObservatoryCheckIn()
  out.push(...checkArenaProgress({
    streak: p.streak, checkInDays: countCheckInDays(),
    daysAway: daysAwayBeforeToday(), weekCount: maxCheckInsInWeek(),
  }))
  return out
}
""".split("\n")
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
a1 = "  award(checkLastSaveProgress())\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkArenaEngine(text))\n  award(checkArenaSecrets(text))\n  award(checkArenaProgress())\n", 1)
a2 = "checkSolsticeSession, checkLastSaveSession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkSolsticeSession, checkLastSaveSession, checkArenaSession]", 1)
a3 = "  awarded.push(...runLastSaveCheckIn())\n"
assert e.count(a3) == 1
e = e.replace(a3, a3 + "  // v49 Arena: Jan 1 / Jan 17 / Nov 27, 10/100 days, 30/100 streaks, comeback, rematch, arcs\n  awarded.push(...runArenaCheckIn())\n", 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
