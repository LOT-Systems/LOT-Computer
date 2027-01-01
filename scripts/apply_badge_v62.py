#!/usr/bin/env python3
"""Inject Badge Engine v52 (THE STARPORT) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from badge_v62_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'greenhouse_enter'" in b and "'starport_dock'" not in b, "already applied or base missing"
u = ["  // ── Badge Engine v52 — THE STARPORT (Word Turn v52) ────────────"]
for g, tag in ((WORD,'Word Turn v52'),(CAL,'Calendar EE v50'),(BEH,'Behavioral v46'),(ACH,'Achievement RPG v50'),(MAS,'Mastery Tier v52'),(SEC,'Secret Boss v49')):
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
out = ["\n  // ── Badge Engine v52 — THE STARPORT ────────────────────────────\n\n"]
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
assert 'checkStarportEngine' not in e
rx = lambda t: f"/(?<![\\w])({t[5]})(?![\\w])/i"
L = ["", "// ── Badge Engine v52 — THE STARPORT ───────────────────────────────────", "",
     "const SP_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const SP_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const SP_WORDS_V52 = SP_WORD_MAP.map(e => e.regex)", ""]
L += r"""
/** Check all Starport (v52) word turns. */
export function checkStarportEngine(journalText: string): BadgeType[] {
  return SP_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Starport (v52) secret boss words. */
export function checkStarportSecrets(journalText: string): BadgeType[] {
  return SP_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award starport_session if 3+ Starport words appear in one entry. */
export function checkStarportSession(journalText: string): BadgeType | null {
  if (hasBadge('starport_session')) return null
  const hits = SP_WORDS_V52.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('starport_session')
    return 'starport_session'
  }
  return null
}

/** Calendar EE v50 — Sep 8 (Star Trek), Jun 30 (Asteroid Day), Jul 16 (Apollo 11 launch). */
export function checkStarportCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['star_trek_day', 9, 8], ['asteroid_day', 6, 30], ['apollo_launch_day', 7, 16],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** night_watch_log: a check-in between 03:00 and 04:59 local time. */
export function checkNightWatchLog(now: Date = new Date()): BadgeType | null {
  const h = now.getHours()
  if (h >= 3 && h < 5 && !hasBadge('night_watch_log') && awardBadge('night_watch_log')) return 'night_watch_log'
  return null
}

const SP_WORD_IDS: BadgeType[] = [
""".split("\n")
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += r"""]
const SP_CAL_IDS: BadgeType[] = ['star_trek_day', 'asteroid_day', 'apollo_launch_day']

/**
 * Award Starport rank tiers (check-in days), docking streaks and the v50 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkStarportProgress(
  progress: { streak?: number; checkInDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0 } = progress
  if (checkInDays >= 45) give('cadet_tier')
  if (checkInDays >= 180) give('pilot_tier')
  if (checkInDays >= 365) give('captain_tier')
  if (streak >= 7) give('docked_week')
  if (streak >= 60) give('long_haul_60')
  const owned = SP_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('starport_entry')
  if (owned >= 10) give('starport_class')
  if (owned >= 12) give('starport_complete')
  if (hasBadge('starport_complete') && SP_CAL_IDS.every(b => hasBadge(b))) give('flight_plan_arc')
  if (hasBadge('starport_class') && hasBadge('docked_week') && hasBadge('cadet_tier')) give('crew_arc')
  if (hasBadge('starport_complete') && hasBadge('starport_session') && hasBadge('captain_tier')) give('starport_opus')
  return out
}

/** Check-in hook: calendar + night watch + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runStarportCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkStarportCalendar()]
  const night = checkNightWatchLog()
  if (night) out.push(night)
  const p = recordObservatoryCheckIn()
  out.push(...checkStarportProgress({ streak: p.streak, checkInDays: countCheckInDays() }))
  return out
}
""".split("\n")
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
a1 = "  award(checkGreenhouseProgress())\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkStarportEngine(text))\n  award(checkStarportSecrets(text))\n  award(checkStarportProgress())\n", 1)
a2 = "checkDojoSession, checkGreenhouseSession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkDojoSession, checkGreenhouseSession, checkStarportSession]", 1)
a3 = "  awarded.push(...runGreenhouseCheckIn())\n"
assert e.count(a3) == 1
e = e.replace(a3, a3 + "  // v51 Greenhouse: Mar 7 / May 1 / Jun 5, golden-hour check-in, 30/120/365-day growth, 14/90 streaks, arcs\n  awarded.push(...runStarportCheckIn())\n", 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
