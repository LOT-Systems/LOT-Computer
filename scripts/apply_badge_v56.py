#!/usr/bin/env python3
"""Inject Badge Engine v46 (THE OBSERVATORY) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(__file__))
from badge_v56_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'lab_note'" in b and "'star_gaze'" not in b, "already applied or base missing"
# --- union
u = ["  // ── Badge Engine v46 — THE OBSERVATORY (Word Turn v46) ──────────────────"]
for g, tag in ((WORD,'Word Turn v46'),(CAL,'Calendar EE v44'),(BEH,'Behavioral v40'),(ACH,'Achievement RPG v44'),(MAS,'Mastery Tier v46'),(SEC,'Secret Boss v43')):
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
out = ["\n  // ── Badge Engine v46 — THE OBSERVATORY ──────────────────────────────────\n\n"]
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
L = ["", "// ── Badge Engine v46 — THE OBSERVATORY ─────────────────────────────────", "",
     "const OBS_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const OBS_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const OBS_WORDS_V46 = OBS_WORD_MAP.map(e => e.regex)", ""]
L += [x for x in r"""
/** Check all Observatory (v46) word turns. */
export function checkObservatoryEngine(journalText: string): BadgeType[] {
  return OBS_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Observatory (v46) secret boss words. */
export function checkObservatorySecrets(journalText: string): BadgeType[] {
  return OBS_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award observatory_session if 3+ Observatory words appear in one entry. */
export function checkObservatorySession(journalText: string): BadgeType | null {
  if (hasBadge('observatory_session')) return null
  const hits = OBS_WORDS_V46.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('observatory_session')
    return 'observatory_session'
  }
  return null
}

/** Award eagle_landed on an 8:17 check-in (AM or PM). */
export function checkEagleLanded(now: Date = new Date()): BadgeType | null {
  if (hasBadge('eagle_landed')) return null
  if (now.getHours() % 12 === 8 && now.getMinutes() === 17) {
    awardBadge('eagle_landed')
    return 'eagle_landed'
  }
  return null
}

/** Calendar EE v44 — Galileo (Feb 15), Sagan (Nov 9), Hubble (Nov 20). */
export function checkObservatoryCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['galileo_day', 2, 15], ['sagan_day', 11, 9], ['hubble_day', 11, 20],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

// ── Observatory progress ledger (device-local; streak + age are per browser) ──
const OBS_DAYS_KEY = 'lot_obs_checkin_days'
const OBS_FIRST_KEY = 'lot_obs_first_seen'
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Record today's check-in; returns { streak, ageDays } computed from the local ledger. */
export function recordObservatoryCheckIn(now: Date = new Date()): { streak: number; ageDays: number } {
  if (typeof window === 'undefined') return { streak: 0, ageDays: 0 }
  try {
    const days = new Set<string>(JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]'))
    days.add(dayKey(now))
    const trimmed = Array.from(days).sort().slice(-400)
    localStorage.setItem(OBS_DAYS_KEY, JSON.stringify(trimmed))
    let first = localStorage.getItem(OBS_FIRST_KEY)
    if (!first) { first = now.toISOString(); localStorage.setItem(OBS_FIRST_KEY, first) }
    let streak = 0
    const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    while (days.has(dayKey(cur))) { streak++; cur.setDate(cur.getDate() - 1) }
    const ageDays = Math.floor((now.getTime() - new Date(first).getTime()) / 86400000)
    return { streak, ageDays }
  } catch {
    return { streak: 0, ageDays: 0 }
  }
}

const OBS_WORD_IDS: BadgeType[] = [
""".split("\n")]
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += [x for x in r"""]
const OBS_CAL_IDS: BadgeType[] = ['galileo_day', 'sagan_day', 'hubble_day']

/**
 * Award Observatory streak / age masteries and the v46 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkObservatoryProgress(
  progress: { streak?: number; ageDays?: number; journalEntries?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, ageDays = 0, journalEntries = 0 } = progress
  if (streak >= 30) give('lunar_month')
  if (streak >= 88) give('mercury_orbit')
  if (ageDays >= 225) give('venus_year')
  if (ageDays >= 1826) give('halley_return')
  const owned = OBS_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('observatory_entry')
  if (owned >= 10) give('observatory_class')
  if (owned >= 12) give('observatory_complete')
  if (hasBadge('observatory_complete') && OBS_CAL_IDS.every(b => hasBadge(b))) give('cosmic_survey_arc')
  if (hasBadge('observatory_complete') && hasBadge('observatory_session') && journalEntries >= 600) give('observatory_opus')
  return out
}

/** Check-in hook: calendar + eagle_landed + ledger-driven progress. */
export function runObservatoryCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkObservatoryCalendar()]
  const eagle = checkEagleLanded()
  if (eagle) out.push(eagle)
  const p = recordObservatoryCheckIn()
  out.push(...checkObservatoryProgress(p))
  const pi = checkPiMinute()
  if (pi) out.push(pi)
  return out
}
""".split("\n")]
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
# --- wiring
a1 = "  award(checkLabSecrets(text))\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkObservatoryEngine(text))\n  award(checkObservatorySecrets(text))\n  award(checkObservatoryProgress())\n", 1)
a2 = "checkTarotSession, checkLabSession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkTarotSession, checkLabSession, checkObservatorySession]", 1)
a3 = "  // Record activity after all checks (so gap detection works next time)\n  recordActivity()\n\n  return awarded\n}"
assert e.count(a3) == 1
e = e.replace(a3, "  // v46 Observatory: calendar, eagle_landed (8:17), pi_minute (3:14), streak/age masteries, arcs\n  awarded.push(...runObservatoryCheckIn())\n\n" + a3, 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
