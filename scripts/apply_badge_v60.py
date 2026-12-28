#!/usr/bin/env python3
"""Inject Badge Engine v50 (THE DOJO) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from badge_v60_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'take_this_sword'" in b and "'dojo_enter'" not in b, "already applied or base missing"
u = ["  // ── Badge Engine v50 — THE DOJO (Word Turn v50) ──────────────────"]
for g, tag in ((WORD,'Word Turn v50'),(CAL,'Calendar EE v48'),(BEH,'Behavioral v44'),(ACH,'Achievement RPG v48'),(MAS,'Mastery Tier v50'),(SEC,'Secret Boss v47')):
    u.append(f"  // {tag}")
    for t in g:
        hid = ' [HIDDEN]' if g is SEC else ''
        u.append(f"  | '{t[0]}'  // {t[1]}  {t[3].upper()}{hid}")
anchor = "\nexport interface Badge {"
assert b.count(anchor) == 1
b = b.replace(anchor, "\n".join(u) + "\n" + anchor, 1)
def rec(id_, sym, name, desc, msg, rar, cat, hidden=False):
    h = "    hidden: true,\n" if hidden else ""
    return (f"  {id_}: {{\n    id: '{id_}',\n    symbol: '{q(sym)}',\n{h}    name: '{q(name)}',\n"
            f"    description: '{q(desc)}',\n    unlockMessage: '↳ {q(msg)}',\n    rarity: '{rar}',\n    category: '{cat}',\n  }},\n")
out = ["\n  // ── Badge Engine v50 — THE DOJO ──────────────────────────────────\n\n"]
for t in WORD:
    ws = ", ".join(f'"{w}"' for w in t[4]); out.append(rec(t[0], t[1], t[2], f"Write {ws} in any entry", t[6], t[3], 'word_turn') + "\n")
for t in CAL: out.append(rec(t[0], t[1], t[2], f"Check in on {t[4]} ({t[5]})", t[6], t[3], 'calendar_easter_egg') + "\n")
for t in BEH: out.append(rec(t[0], t[1], t[2], t[4], t[5], t[3], 'behavioral') + "\n")
for t in ACH: out.append(rec(t[0], t[1], t[2], t[4], t[5], t[3], 'achievement_rpg') + "\n")
for t in MAS: out.append(rec(t[0], t[1], t[2], t[4], t[5], t[3], 'mastery_tier') + "\n")
for t in SEC:
    ws = ", ".join(f'"{w}"' for w in t[4]); out.append(rec(t[0], t[1], t[2], f"Write {ws} in any entry", t[6], t[3], 'secret_boss', True) + "\n")
i = b.index("export const BADGES: Record<BadgeType, Badge> = {")
j = b.index("\n}\n", i)
b = b[:j].rstrip("\n") + "\n" + "".join(out).rstrip("\n") + "\n" + b[j:]
open(bp, 'w', encoding='utf-8').write(b)

ep = os.path.join(root, 'easter-eggs.ts'); e = open(ep, encoding='utf-8').read()
assert 'checkDojoEngine' not in e
rx = lambda t: f"/(?<![\\w])({t[5]})(?![\\w])/i"
L = ["", "// ── Badge Engine v50 — THE DOJO ─────────────────────────────────────────", "",
     "const DJ_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const DJ_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const DJ_WORDS_V50 = DJ_WORD_MAP.map(e => e.regex)", ""]
L += r"""
/** Check all Dojo (v50) word turns. */
export function checkDojoEngine(journalText: string): BadgeType[] {
  return DJ_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Dojo (v50) secret boss words. */
export function checkDojoSecrets(journalText: string): BadgeType[] {
  return DJ_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award dojo_session if 3+ Dojo words appear in one entry. */
export function checkDojoSession(journalText: string): BadgeType | null {
  if (hasBadge('dojo_session')) return null
  const hits = DJ_WORDS_V50.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('dojo_session')
    return 'dojo_session'
  }
  return null
}

/** Calendar EE v48 — Jan 11 (Kagami Biraki), Oct 28 (Kano), Dec 14 (Ueshiba). */
export function checkDojoCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['kagami_biraki', 1, 11], ['kano_day', 10, 28], ['ueshiba_day', 12, 14],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** dawn_dojo: a check-in between 05:00 and 06:59 local time. */
export function checkDawnDojo(now: Date = new Date()): BadgeType | null {
  const h = now.getHours()
  if (h >= 5 && h < 7 && !hasBadge('dawn_dojo') && awardBadge('dawn_dojo')) return 'dawn_dojo'
  return null
}

const DJ_WORD_IDS: BadgeType[] = [
""".split("\n")
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += r"""]
const DJ_CAL_IDS: BadgeType[] = ['kagami_biraki', 'kano_day', 'ueshiba_day']

/**
 * Award Dojo belts (check-in days), kata streaks and the v48 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkDojoProgress(
  progress: { streak?: number; checkInDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0 } = progress
  if (checkInDays >= 21) give('yellow_belt')
  if (checkInDays >= 150) give('brown_belt')
  if (checkInDays >= 300) give('black_belt')
  if (streak >= 7) give('kata_week')
  if (streak >= 60) give('kata_master')
  const owned = DJ_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('dojo_entry')
  if (owned >= 10) give('dojo_class')
  if (owned >= 12) give('dojo_complete')
  if (hasBadge('dojo_complete') && DJ_CAL_IDS.every(b => hasBadge(b))) give('belt_arc')
  if (hasBadge('dojo_class') && hasBadge('kata_week') && hasBadge('yellow_belt')) give('kata_arc')
  if (hasBadge('dojo_complete') && hasBadge('dojo_session') && hasBadge('black_belt')) give('dojo_opus')
  return out
}

/** Check-in hook: calendar + dawn + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runDojoCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkDojoCalendar()]
  const dawn = checkDawnDojo()
  if (dawn) out.push(dawn)
  const p = recordObservatoryCheckIn()
  out.push(...checkDojoProgress({ streak: p.streak, checkInDays: countCheckInDays() }))
  return out
}
""".split("\n")
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
a1 = "  award(checkArenaProgress())\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkDojoEngine(text))\n  award(checkDojoSecrets(text))\n  award(checkDojoProgress())\n", 1)
a2 = "checkLastSaveSession, checkArenaSession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkLastSaveSession, checkArenaSession, checkDojoSession]", 1)
a3 = "  awarded.push(...runArenaCheckIn())\n"
assert e.count(a3) == 1
e = e.replace(a3, a3 + "  // v50 Dojo: Jan 11 / Oct 28 / Dec 14, dawn check-in, 21/150/300-day belts, 7/60 kata streaks, arcs\n  awarded.push(...runDojoCheckIn())\n", 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
