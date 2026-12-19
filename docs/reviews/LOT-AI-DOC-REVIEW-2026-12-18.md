# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-18 · **Run:** scheduled routine "LOT® AI documentation review"
**Branch:** `claude/practical-galileo-nv2d4o` · **Base:** `origin/master` @ `9f2b88c` (unchanged since 2026-11-17, now 31 days)
**Window covered:** every pushed branch, 2026-12-17 04:10 UTC → 2026-12-18 04:07 UTC (15 branch heads moved)
**Previous review:** `docs/reviews/LOT-AI-DOC-REVIEW-2026-12-17.md` on `claude/practical-galileo-vj27xn` (not merged)

*LOT® AI — Self-care, delivered.™*

---

## 0. Source coverage

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | **NOT REACHED**: the proxy refuses the host (HTTP 403, "network settings don't allow this host") |
| https://lot-systems.com/about | **NOT REACHED**: same reason |
| https://brand.lot-systems.com | **NOT REACHED**: same reason |
| Repository: master, every branch pushed in the window, GitHub Actions history | Reviewed |

This is the **fourth run in a row** blocked from the web nodes. The LOT-01 hardware routine (Session 03, Q5) asks for the same allowance. Add `lot-systems.com` and its subdomains under claude.ai/code → environment settings → network access.

---

## 1. Two critical issues on master (both NEW to this review)

### CRIT-1: Production hasn't been redeployed since 2026-09-13
The scheduled **"Weekly Rebuild & Self-Assembly Sync"** workflow fails at the **`Install doctl`** step. The cause is `digitalocean/action-doctl@v2` (`.github/workflows/weekly-rebuild.yml:27`), which needs a Node 16 runner that has been retired. The GitHub Actions API shows **the last successful run on 2026-09-13**, and every scheduled run since then has failed, including 11-02, 11-09, 11-16, 11-23, 11-30, 12-07 and 12-14. The health routine's "4-run streak" undercounts.
- **Fix exists:** `claude/inspiring-volta-xze2h0` changes `@v2` to `@v3`. It's a one-line change.
- **Impact:** even if branches are merged to master, the weekly rebuild won't deploy them until this fix lands. The next scheduled run is 2026-12-20/21.

### CRIT-2: `analyzeIntentions()` throws for every user with QIE signals
`src/client/stores/intentionEngine.ts:3332` (P147, "Quantum Presence Field") reads `dayMs`, but nothing defines it in that scope. The only definitions are local consts at lines 3543 and 4620, inside other blocks. So the function throws `ReferenceError` **before** it writes `lastAnalysis`. Pattern recognition stops updating, the System tab can hit the error boundary, and each tracked tap starts the analysis over again, which adds to the button lag. It has been on master since **QIE v112 (2026-08-03)**. Confirmed by reading master today.
- **Fixes exist on two branches:** `charming-albattani-ksousc` (widget health 12-18, runtime-verified at 27 patterns) and `brave-rubin-ern64k`.
- `quantum-engine-widgets-RgFfC` has **different code** at that point, because its P152 is "Presence Momentum Arc". Check that lineage separately.

---

## 2. Root cause behind the other flags: worse today

Yesterday's §1 warned that routines re-fork from master because yesterday's branch never reaches master. In this window:

| Routine | Today's head | Built on yesterday's head? |
|---|---|---|
| LOT-01 hardware | `brave-lamport-o50qlv` | ✅ on `gd8maa` |
| QI·46 | `cool-tesla-vstrof` | ✅ on `my8q4m` |
| CUBIQ | `tender-turing-4u4udw` | ✅ on `kwbjgv` |
| **LOT® Mail** | `determined-turing-0a1v4t` | ❌ **rebuilt v1 from scratch**. Its report says "No mail feature existed". **This regresses from v1.1** (`opdcun`) |
| **Basics** | `beautiful-johnson-lvr2v1` | ❌ **re-forked Month 1 again** (M1–M3 were already code complete on `39dec6`) |
| Calendar | `dreamy-babbage-inzb8v` | ❌ reports "Prior calendar reports: None", so v2 (`ys7qfz`) was ignored |
| Log Story engine | `youthful-ritchie-78vgnv` | ❌ **third build** (after `16904p` and `ccm824`) |
| Usership 12M spec | `elegant-mendel-4kgv5b` | ❌ **third write** |
| Astrology | `practical-curie-4fbfgo` | ❌ treats the **July v1** as the previous session. v3/v4 (`hbbjsr`) were ignored |
| Widget health | `charming-albattani-ksousc` | ❌ but it re-applies the same fixes, plus CRIT-2 |
| Health check | `inspiring-volta-xze2h0` | ❌ (different scope, contains the CRIT-1 fix) |

**8 of 11 recurring routines re-forked from master.** The remote now has **2,256 branches**, up 14. Open PRs are still only #93 and #97, and both are superseded.

---

## 3. Flags affecting current projects or integrations

### FLAG A (CRITICAL): CRIT-1 deploy pipeline and CRIT-2 QIE crash. See §1.

### FLAG B (HIGH, NOW CAUSING DAMAGE): `.gitignore` `server/` rule
Yesterday this rule was a latent risk. Today it **dropped a file**: Basics `lvr2v1` reports `src/server/basics/cogs.ts` (the server-only COGS table) as built. But the file **isn't in the pushed tree**, `git check-ignore` matches it with `.gitignore:50 server/`, and `scripts/basics/ceiling-check.ts` imports it. As a result, **the "COGS ceiling gate GREEN" result can't be reproduced from the branch.** Only `brave-lamport-gd8maa` (and `o50qlv` on top of it) carry the `!src/server/` fix. Land it on master.

### FLAG C (HIGH): Two QIE lineages now share version numbers
`upbeat-curie-eunj5d` ships **QIE v114** on top of master (v113). It adds **P152 convergent-peak-arc, P153 circadian-quantum-peak, P154 presence-momentum-seal, Arch52 "Quantum Presence Architect" and J49**. In `RgFfC`, v114 and P152–P154 already exist with **different meanings** ("Presence Momentum Arc", "Coherence Field Persistence", "Recovery Mastery Chain"), and that lineage is now past v161. Merging either one into the other will collide on IDs, log prefixes and wiki entries. **Pick a canonical lineage before anything else lands on QIE.**

### FLAG D (HIGH): Badge totals still don't match the code
Count of badge `id:` entries in `src/client/utils/badges.ts`:

| Ref | In code | Claimed |
|---|---|---|
| `master` | **635** | 812 (v33 report) |
| `fervent-knuth-x1t0jh` (12-17) | **666** | "812 → 843" |
| `upbeat-curie-eunj5d` | 635 | "843" |
| `RgFfC` (v54 Tarot Engine) | **1,317** | "1,463 → 1,494" |

The +31 deltas are correct, but the base numbers are inflated: by **177** on the master lineage and by **177** on `RgFfC` too. `x1t0jh` is the **third separate build of Codex v33 "Arcane Terminal"** (after `tv2o89` and `864qba`). Its filename says v33 and its commit says "v23". Restate the totals from the code.

### FLAG E (MEDIUM): LOT® Mail regression
`0a1v4t` uses the same design as `mz0ras`/`opdcun` (a letter is a `direct_messages` row, `/email to <name>`, Mail in Sync, Cohort → thread). But it **drops v1.1**: the unread ●, shared read state, the mail-only daily limit and parser tests. **Merge `opdcun`, not `0a1v4t`.** Close `0a1v4t`, `mz0ras` and `7du3kl`.

### FLAG F (MEDIUM): Duplicate `LOT-SR-20261217-01`
`youthful-ritchie-78vgnv` and `cool-tesla-vstrof` both write `docs/LOT-SR-20261217-01.md`, and `beautiful-johnson` used the same ID yesterday. Merging them will conflict. Use per-routine suffixes.

### FLAG G (LOW): Subscription milestone in 13 days
Target: 100 active annualized users by 2026-12-31. There's still no tracking, nothing is deployed (CRIT-1), and the price canon is unresolved ($99/$399 in `About.tsx` vs the $100 envelope). Basics `lvr2v1` reports planning COGS avg **$35.90**, peak $37.45, minimum margin 63%. That's inside the $40 / 60% envelope, but see FLAG B.

---

## 4. What's new in the LOT® AI ecosystem (last 24 h)

| Area | Change | Branch | State |
|---|---|---|---|
| **LOT-01 Session 03** | Settings → Devices (pair → one-time token → QR + `lotctl`, "Coffee time!" test, unpair); one QR format `LOT1;T:<token>;[S:;P:]` shared by site and firmware; Rev A pin map CSV + checker (**3 Rev 0 errors caught before a board respin**); VBMON battery %, /CD sleep control | `brave-lamport-o50qlv` | Green (tsc, client build, 7/7 + 3/3 + 8/8 tests, 31-pin check) |
| **Widget health 12-18** | CRIT-2 fix; `joinedAt` on `/me` (MonthlyPulse); isolated `BreatheBlock` (stops ~50 widgets re-rendering 10×/s); QuantumRandom throttle; `/story` event names; CARE dimension `selfCare` typo; stats staleTime 60s; Memory double-submit lock | `charming-albattani-ksousc` | Build green, client tsc 104 → 99 |
| **CI fix + health report** | doctl v2 → v3 (CRIT-1) | `inspiring-volta-xze2h0` | One-line fix |
| **Astrology: true lunisolar rokuyo** | Old `getRokuyo` used a flat 6-day cycle, which was wrong on most days. Now uses Meeus true new moons + solar terms; zone-aware reading; Logs rhythm; test script | `practical-curie-4fbfgo` | Real bug fix, but forked from July v1. Has to be reconciled with v3/v4 |
| **Calendar** | Dedicated store, time of day, CAL//ALERT notifications | `dreamy-babbage-inzb8v` | Duplicate of v2 work |
| **Log Story Compression Engine** | `/story day\|week\|month\|year`, `/system` registry, Arcade rank, spec doc + tests | `youthful-ritchie-78vgnv` | Third build. Choose between it and `ccm824` |
| **Basics M1: OPEN TAB** | Public 23-item ration ledger at `/basics`, `GET /api/public/basics/manifest` (COGS withheld), mono-bold house style | `beautiful-johnson-lvr2v1` | Missing `cogs.ts` (FLAG B) |
| **LOT® Mail v1** | See FLAG E | `determined-turing-0a1v4t` | Regression |
| **QIE v114 (master lineage)** | P152–P154, Arch52, J49, cockpit rows | `upbeat-curie-eunj5d` | Conflicts (FLAG C) |
| **Badge Engine v54: Tarot Engine** | +31 | `RgFfC` | See FLAG D |
| **Codex v33 assembly log** | +31 Arcane Terminal badges, "666" easter egg | `fervent-knuth-x1t0jh` | Third duplicate |
| **Usership 12M spec** | Third write, 578 lines | `elegant-mendel-4kgv5b` | Spec only |
| **CUBIQ R26** | F215/F216: one side gap per profile, floor on stride (keep 21 mm, D132 closed) | `tender-turing-4u4udw` | Docs |
| **QI·46** day 20 | 0/70 voice replies, HOLD, smoke 116/116 | `cool-tesla-vstrof` | Hold |
| **Button lag 12-17** | Ranks CRIT-2 as the top lag cause; `will-change: opacity` at `index.css:120` is still unfixed on every branch | `brave-rubin-8wzvfj` | Docs |

**Design System / COSMO® Style:** `docs/technical/LOT-STYLE-GUIDE.md` is unchanged. New UI vocabulary to write down before it spreads:
- Basics' **mono-bold ledger style**: Liberation Mono bold, inversion-only hierarchy, 2px rules, square corners, 80ch. It notes a conflict with the rounded global nav pills, and the font file isn't in the repo yet.
- **CAL//ALERT** notification tier.
- Settings → Devices QR card.
- Removing `will-change` on `.grid-fill-hover`, which is a style-sheet performance rule.

**LOT® AI programming language / LOT® Robot Persons™:** neither term appears in any branch. If they're defined, it's only on the web nodes this run can't reach.

---

## 5. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

| Step | As of 12-17 | **What moved on 12-18** |
|---|---|---|
| **Coffee** | Pager has a CA-pinned path to the server | **Settings → Devices** sends a **"Coffee time!" test note** to a paired LOT-01. The first coffee now has a button |
| **Widget** | Calendar v2, Astrology v4, MonthlyPulse | Rokuyo is now astronomically correct; the QIE crash is fixed (on a branch) |
| **Subscription** | `joinedAt` tenure clock; Basics M1–M3 | Basics OPEN TAB is **public**: strangers can read the ration ledger at `/basics` |
| **Design System** | Banner tiers, grid disclosure | Mono-bold ledger tokens; QR pairing card |
| **Style** | 316L steel pager face | Rev A pin map fixes the physical object |
| **Community** | Mail v1.1 | Mail rebuilt as v1 (a step back) |

**Solution (holding):** the chain is a **compression ladder**. A *coffee* moment becomes a Log line on a *widget*. Months of lines become a Chapter in the *subscription*. The *design system* holds the rules for rendering it and the *style* is how it feels. The *community* is many people's records shared. **LOT® Robot Persons™** are the top rung: a body that carries one person's Year Portrait. LOT-01 is rung zero, and today it got its pairing ritual.

**What's new today is the real blocker:** the ladder has no ground. None of the six rungs is on master, and **master itself can't reach production** (CRIT-1). So the order of operations is CI first, then the crash, then one head per routine.

---

## 6. Recommended next actions (priority order)

1. **Land the doctl v3 fix** (`inspiring-volta-xze2h0`), then trigger "Weekly Rebuild" manually to confirm a deploy. Production has been frozen since 2026-09-13.
2. **Land the CRIT-2 fix** (`charming-albattani-ksousc`, or cherry-pick its `intentionEngine.ts` hunk).
3. **Add `!src/server/` to master's `.gitignore`**, then re-push Basics with `cogs.ts`.
4. **Choose a canonical QIE/badge lineage** (master + `upbeat-curie-eunj5d` vs `RgFfC`) and restate totals from the code.
5. **Merge one head per routine:** `brave-lamport-o50qlv`, `determined-turing-opdcun` (not `0a1v4t`), `beautiful-johnson-39dec6`, `dreamy-babbage-ys7qfz`, one Story build, and astrology `hbbjsr` with the rokuyo fix from `4fbfgo` cherry-picked onto it.
6. **Point routines at persistent branches** so they stop re-forking, then prune about 2,000 stale `claude/*` heads.
7. Allow the `lot-systems.com` hosts in network settings.

---
*Generated by the scheduled documentation review · LOT Systems Corporation*
