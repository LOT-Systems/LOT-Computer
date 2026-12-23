#!/usr/bin/env python3
"""Inject Badge Engine v47 (THE SOLSTICE) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(__file__))
from badge_v57_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'star_gaze'" in b and "'longest_night'" not in b, "already applied or base missing"
# --- union
u = ["  // ── Badge Engine v47 — THE SOLSTICE (Word Turn v47) ──────────────────"]
for g, tag in ((WORD,'Word Turn v47'),(CAL,'Calendar EE v45'),(BEH,'Behavioral v41'),(ACH,'Achievement RPG v45'),(MAS,'Mastery Tier v47'),(SEC,'Secret Boss v44')):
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
out = ["\n  // ── Badge Engine v47 — THE SOLSTICE ──────────────────────────────────\n\n"]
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
assert 'checkSolsticeEngine' not in e
L = ["", "// ── Badge Engine v47 — THE SOLSTICE ─────────────────────────────────────", "",
     "const SOL_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const SOL_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const SOL_WORDS_V47 = SOL_WORD_MAP.map(e => e.regex)", ""]
L += [x for x in r"""
/** Check all Solstice (v47) word turns. */
export function checkSolsticeEngine(journalText: string): BadgeType[] {
  return SOL_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Solstice (v47) secret boss words. */
export function checkSolsticeSecrets(journalText: string): BadgeType[] {
  return SOL_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award solstice_session if 3+ Solstice words appear in one entry. */
export function checkSolsticeSession(journalText: string): BadgeType | null {
  if (hasBadge('solstice_session')) return null
  const hits = SOL_WORDS_V47.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('solstice_session')
    return 'solstice_session'
  }
  return null
}

/** Award candle_hour on a 4:32 PM check-in (winter sunset). */
export function checkCandleHour(now: Date = new Date()): BadgeType | null {
  if (hasBadge('candle_hour')) return null
  if (now.getHours() === 16 && now.getMinutes() === 32) {
    awardBadge('candle_hour')
    return 'candle_hour'
  }
  return null
}

/** Calendar EE v45 — Winter Solstice (Dec 21), Summer Solstice (Jun 21), Kepler (Dec 27). */
export function checkSolsticeCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['winter_solstice', 12, 21], ['summer_solstice', 6, 21], ['kepler_day', 12, 27],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

const SOL_LAST_KEY = 'lot_sol_last_checkin'

/** Days since the previous check-in (0 on first run / same day). Device-local. */
export function recordSolsticeGap(now: Date = new Date()): number {
  if (typeof window === 'undefined') return 0
  try {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const prevRaw = localStorage.getItem(SOL_LAST_KEY)
    localStorage.setItem(SOL_LAST_KEY, String(today))
    if (!prevRaw) return 0
    const prev = Number(prevRaw)
    return Number.isFinite(prev) ? Math.max(0, Math.round((today - prev) / 86400000)) : 0
  } catch {
    return 0
  }
}

const SOL_WORD_IDS: BadgeType[] = [
""".split("\n")]
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += [x for x in r"""]
const SOL_CAL_IDS: BadgeType[] = ['winter_solstice', 'summer_solstice', 'kepler_day']

/**
 * Award Solstice streak / age masteries, the thaw return and the v47 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkSolsticeProgress(
  progress: { streak?: number; ageDays?: number; journalEntries?: number; gapDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, ageDays = 0, journalEntries = 0, gapDays = 0 } = progress
  if (streak >= 21) give('solstice_streak')
  if (streak >= 100) give('hundred_nights')
  if (ageDays >= 2191) give('solar_return')
  if (gapDays >= 14) give('thaw_return')
  const owned = SOL_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('solstice_entry')
  if (owned >= 10) give('solstice_class')
  if (owned >= 12) give('solstice_complete')
  if (hasBadge('solstice_complete') && SOL_CAL_IDS.every(b => hasBadge(b))) give('midwinter_arc')
  if (hasBadge('solstice_complete') && hasBadge('solstice_session') && journalEntries >= 650) give('solstice_opus')
  return out
}

/** Check-in hook: calendar + candle_hour + gap + ledger-driven progress. */
export function runSolsticeCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkSolsticeCalendar()]
  const candle = checkCandleHour()
  if (candle) out.push(candle)
  const gapDays = recordSolsticeGap()
  const p = recordObservatoryCheckIn()
  out.push(...checkSolsticeProgress({ ...p, gapDays }))
  return out
}
""".split("\n")]
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
a1 = "  award(checkObservatorySecrets(text))\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkSolsticeEngine(text))\n  award(checkSolsticeSecrets(text))\n  award(checkSolsticeProgress())\n", 1)
a2 = "checkLabSession, checkObservatorySession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkLabSession, checkObservatorySession, checkSolsticeSession]", 1)
a3 = "  awarded.push(...runObservatoryCheckIn())\n"
assert e.count(a3) == 1
e = e.replace(a3, a3 + "  // v47 Solstice: calendar, candle_hour (16:32), thaw gap, streak/age masteries, arcs\n  awarded.push(...runSolsticeCheckIn())\n", 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
