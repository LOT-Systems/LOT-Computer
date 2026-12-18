#!/usr/bin/env python3
"""Inject Badge Engine v45 (THE LABORATORY) into badges.ts and easter-eggs.ts. Idempotent-guarded."""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(__file__))
from badge_v55_data import *
root = os.path.join(os.path.dirname(__file__), '..', 'src', 'client', 'utils')
q = lambda s: s.replace("\\", "\\\\").replace("'", "\\'")
bp = os.path.join(root, 'badges.ts'); b = open(bp, encoding='utf-8').read()
assert "'fool_path'" in b and "lab_note" not in b, "already applied or base missing"
# --- union
u = ["  // ── Badge Engine v45 — THE LABORATORY (Word Turn v45) ──────────────────"]
for g, tag in ((WORD,'Word Turn v45'),(CAL,'Calendar EE v43'),(BEH,'Behavioral v39'),(ACH,'Achievement RPG v43'),(MAS,'Mastery Tier v45'),(SEC,'Secret Boss v42')):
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
out = ["\n  // ── Badge Engine v45 — THE LABORATORY ──────────────────────────────────\n\n"]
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
L = ["", "// ── Badge Engine v45 — THE LABORATORY ──────────────────────────────────", "",
     "const LAB_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = ["]
for t in WORD: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const LAB_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = ["]
for t in SEC: L.append(f"  {{ regex: /\\b({t[5]})\\b/i, badge: '{t[0]}' }},")
L += ["]", "", "const LAB_WORDS_V45 = LAB_WORD_MAP.map(e => e.regex)", "",
"/** Check all Laboratory (v45) word turns. */",
"export function checkLabEngine(journalText: string): BadgeType[] {",
"  return LAB_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)",
"}", "",
"/** Check Laboratory (v45) secret boss words. */",
"export function checkLabSecrets(journalText: string): BadgeType[] {",
"  return LAB_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)",
"}", "",
"/** Award lab_session badge if 3+ Laboratory words appear in one entry. */",
"export function checkLabSession(journalText: string): BadgeType | null {",
"  if (hasBadge('lab_session')) return null",
"  const hits = LAB_WORDS_V45.filter(rx => rx.test(journalText)).length",
"  if (hits >= 3) {", "    awardBadge('lab_session')", "    return 'lab_session'", "  }", "  return null", "}", "",
"/** Award pi_minute badge on a 3:14 check-in (AM or PM). */",
"export function checkPiMinute(now: Date = new Date()): BadgeType | null {",
"  if (hasBadge('pi_minute')) return null",
"  const h = now.getHours() % 12, m = now.getMinutes()",
"  if (h === 3 && m === 14) {", "    awardBadge('pi_minute')", "    return 'pi_minute'", "  }", "  return null", "}", ""]
e = e.rstrip("\n") + "\n" + "\n".join(L)
open(ep, 'w', encoding='utf-8').write(e)
print("ok")
