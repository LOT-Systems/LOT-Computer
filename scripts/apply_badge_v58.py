#!/usr/bin/env python3
"""Inject Badge Engine v48 (THE LAST SAVE) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(__file__))
from badge_v58_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'longest_night'" in b and "'year_in_review'" not in b, "already applied or base missing"
# --- union
u = ["  // ── Badge Engine v48 — THE LAST SAVE (Word Turn v48) ──────────────────"]
for g, tag in ((WORD,'Word Turn v48'),(CAL,'Calendar EE v46'),(BEH,'Behavioral v42'),(ACH,'Achievement RPG v46'),(MAS,'Mastery Tier v48'),(SEC,'Secret Boss v45')):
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
out = ["\n  // ── Badge Engine v48 — THE LAST SAVE ──────────────────────────────────\n\n"]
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
assert 'checkLastSaveEngine' not in e
L = ["", "// ── Badge Engine v48 — THE LAST SAVE ────────────────────────────────────", "",
     "const LS_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const LS_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const LS_WORDS_V48 = LS_WORD_MAP.map(e => e.regex)", ""]
L += [x for x in r"""
/** Check all Last Save (v48) word turns. */
export function checkLastSaveEngine(journalText: string): BadgeType[] {
  return LS_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Last Save (v48) secret boss words. */
export function checkLastSaveSecrets(journalText: string): BadgeType[] {
  return LS_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award last_save_session if 3+ Last Save words appear in one entry. */
export function checkLastSaveSession(journalText: string): BadgeType | null {
  if (hasBadge('last_save_session')) return null
  const hits = LS_WORDS_V48.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('last_save_session')
    return 'last_save_session'
  }
  return null
}

/** Calendar EE v46 — Dec 24 (quiet night), Dec 26 (day-after rest), Dec 31 (final save). */
export function checkLastSaveCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['silent_night_save', 12, 24], ['day_after_rest', 12, 26], ['final_save', 12, 31],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** Award eleven_pm_save for a check-in between 23:00 and 23:59 on Dec 31. */
export function checkElevenPmSave(now: Date = new Date()): BadgeType | null {
  if (hasBadge('eleven_pm_save')) return null
  if (now.getMonth() === 11 && now.getDate() === 31 && now.getHours() === 23) {
    awardBadge('eleven_pm_save')
    return 'eleven_pm_save'
  }
  return null
}

/** Number of distinct check-in days stored in the device-local ledger. */
export function countCheckInDays(): number {
  if (typeof window === 'undefined') return 0
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]')).size
  } catch {
    return 0
  }
}

/** True when `now` is the month/day of the first check-in and 300+ days have passed. */
export function isFirstCheckInAnniversary(now: Date = new Date()): boolean {
  if (typeof window === 'undefined') return false
  try {
    const first = localStorage.getItem(OBS_FIRST_KEY)
    if (!first) return false
    const f = new Date(first)
    const sameDay = f.getMonth() === now.getMonth() && f.getDate() === now.getDate()
    return sameDay && now.getTime() - f.getTime() >= 300 * 86400000
  } catch {
    return false
  }
}

const LS_WORD_IDS: BadgeType[] = [
""".split("\n")]
L.append("  " + ", ".join(f"'{t[0]}'" for t in WORD))
L += [x for x in r"""]
const LS_CAL_IDS: BadgeType[] = ['silent_night_save', 'day_after_rest', 'final_save']

/**
 * Award Last Save streak / age masteries, the anniversary return and the v48 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkLastSaveProgress(
  progress: { streak?: number; ageDays?: number; checkInDays?: number; anniversary?: boolean } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, ageDays = 0, checkInDays = 0, anniversary = false } = progress
  if (streak >= 7) give('week_checkpoint')
  if (ageDays >= 365) give('full_lap')
  if (ageDays >= 730) give('second_lap')
  if (checkInDays >= 200) give('two_hundred_saves')
  if (anniversary) give('player_one_return')
  const owned = LS_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('last_save_entry')
  if (owned >= 10) give('last_save_class')
  if (owned >= 12) give('last_save_complete')
  if (hasBadge('last_save_complete') && LS_CAL_IDS.every(b => hasBadge(b))) give('year_end_arc')
  if (hasBadge('last_save_class') && hasBadge('week_checkpoint')) give('save_week_arc')
  if (hasBadge('last_save_complete') && hasBadge('last_save_session') && checkInDays >= 200) give('last_save_opus')
  return out
}

/** Check-in hook: calendar + 11 PM save + anniversary + ledger-driven progress. */
export function runLastSaveCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkLastSaveCalendar()]
  const night = checkElevenPmSave()
  if (night) out.push(night)
  const p = recordObservatoryCheckIn()
  out.push(...checkLastSaveProgress({
    ...p, checkInDays: countCheckInDays(), anniversary: isFirstCheckInAnniversary(),
  }))
  return out
}
""".split("\n")]
e = e.rstrip("\n") + "\n" + "\n".join(L) + "\n"
a1 = "  award(checkSolsticeProgress())\n"
assert e.count(a1) == 1
e = e.replace(a1, a1 + "  award(checkLastSaveEngine(text))\n  award(checkLastSaveSecrets(text))\n  award(checkLastSaveProgress())\n", 1)
a2 = "checkObservatorySession, checkSolsticeSession]"
assert e.count(a2) == 1
e = e.replace(a2, "checkObservatorySession, checkSolsticeSession, checkLastSaveSession]", 1)
a3 = "  awarded.push(...runSolsticeCheckIn())\n"
assert e.count(a3) == 1
e = e.replace(a3, a3 + "  // v48 Last Save: Dec 24/26/31, 11 PM save, anniversary, week/lap/200-save masteries, arcs\n  awarded.push(...runLastSaveCheckIn())\n", 1)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
