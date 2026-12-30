#!/usr/bin/env python3
"""Inject Badge Engine v51 (THE GREENHOUSE) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from badge_v61_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'know_kung_fu'" in b and "'greenhouse_enter'" not in b, "already applied or base missing"
u = ["  // ── Badge Engine v51 — THE GREENHOUSE (Word Turn v51) ────────────"]
for g, tag in ((WORD,'Word Turn v51'),(CAL,'Calendar EE v49'),(BEH,'Behavioral v45'),(ACH,'Achievement RPG v49'),(MAS,'Mastery Tier v51'),(SEC,'Secret Boss v48')):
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
out = ["\n  // ── Badge Engine v51 — THE GREENHOUSE ────────────────────────────\n\n"]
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
assert 'checkGreenhouseEngine' not in e
rx = lambda t: f"/(?<![\\w])({t[5]})(?![\\w])/i"
L = ["", "// ── Badge Engine v51 — THE GREENHOUSE ───────────────────────────────────", "",
     "const GH_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const GH_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: {rx(t)}, badge: '{t[0]}' }},")
L += ["]", "", "const GH_WORDS_V51 = GH_WORD_MAP.map(e => e.regex)", ""]
L += r"""
/** Check all Greenhouse (v51) word turns. */
export function checkGreenhouseEngine(journalText: string): BadgeType[] {
  return GH_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Greenhouse (v51) secret boss words. */
export function checkGreenhouseSecrets(journalText: string): BadgeType[] {
  return GH_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award greenhouse_session if 3+ Greenhouse words appear in one entry. */
export function checkGreenhouseSession(journalText: string): BadgeType | null {
  if (hasBadge('greenhouse_session')) return null
  const hits = GH_WORDS_V51.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('greenhouse_session')
    return 'greenhouse_session'
  }
  return null
}

/** Calendar EE v49 — Mar 7 (Burbank), May 1 (May Day), Jun 5 (World Environment Day). */
export function checkGreenhouseCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['burbank_day', 3, 7], ['may_day_grow', 5, 1], ['world_env_day', 6, 5],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** golden_hour_grow: a check-in between 16:00 and 17:59 local time. */
export function checkGoldenHourGrow(now: Date = new Date()): BadgeType | null {
  const h = now.getHours()
  if (h >= 16 && h < 18 && !hasBadge('golden_hour_grow') && awardBadge('golden_hour_grow')) return 'golden_hour_grow'
  return null
}

const GH_WORD_IDS: BadgeType[] = [
""".split("\n")
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += r"""]
const GH_CAL_IDS: BadgeType[] = ['burbank_day', 'may_day_grow', 'world_env_day']

/**
 * Award Greenhouse growth tiers (check-in days), watering streaks and the v49 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkGreenhouseProgress(
  progress: { streak?: number; checkInDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0 } = progress
  if (checkInDays >= 30) give('sapling_tier')
  if (checkInDays >= 120) give('young_tree')
  if (checkInDays >= 365) give('old_oak')
  if (streak >= 14) give('grow_fortnight')
  if (streak >= 90) give('evergreen_90')
  const owned = GH_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('greenhouse_entry')
  if (owned >= 10) give('greenhouse_class')
  if (owned >= 12) give('greenhouse_complete')
  if (hasBadge('greenhouse_complete') && GH_CAL_IDS.every(b => hasBadge(b))) give('seasons_arc')
  if (hasBadge('greenhouse_class') && hasBadge('grow_fortnight') && hasBadge('sapling_tier')) give('tended_arc')
  if (hasBadge('greenhouse_complete') && hasBadge('greenhouse_session') && hasBadge('old_oak')) give('greenhouse_opus')
  return out
}

/** Check-in hook: calendar + golden hour + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runGreenhouseCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkGreenhouseCalendar()]
  const golden = checkGoldenHourGrow()
  if (golden) out.push(golden)
  const p = recordObservatoryCheckIn()
  out.push(...checkGreenhouseProgress({ streak: p.streak, checkInDays: countCheckInDays() }))
  return out
}
""".split("\n")
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
a1 = "  award(checkDojoProgress())\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkGreenhouseEngine(text))\n  award(checkGreenhouseSecrets(text))\n  award(checkGreenhouseProgress())\n", 1)
a2 = "checkArenaSession, checkDojoSession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkArenaSession, checkDojoSession, checkGreenhouseSession]", 1)
a3 = "  awarded.push(...runDojoCheckIn())\n"
assert e.count(a3) == 1
e = e.replace(a3, a3 + "  // v51 Greenhouse: Mar 7 / May 1 / Jun 5, golden-hour check-in, 30/120/365-day growth, 14/90 streaks, arcs\n  awarded.push(...runGreenhouseCheckIn())\n", 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
