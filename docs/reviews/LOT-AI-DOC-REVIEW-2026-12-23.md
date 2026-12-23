# LOT® AI: Daily Documentation Review · 2026-12-23

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-22 04:12 to 2026-12-23 04:09 UTC. Base: `master` @ `9f2b88c` (2026-11-17).

## 1. Bottom line

1. **Merge `claude/charming-albattani-q0a9ym`.** It fixes the System tab crash that is still on master, and it applies without conflicts. It replaces `k2mx4n`, which yesterday's review recommended.
2. **Do not ship the one-line crash fix alone.** Yesterday's review offered commit `9ae89ef6f` as the smallest option. That was wrong for paid users: new browser tests report that it removes the crash and exposes a second bug that stops the tab buttons working.
3. **This repository is public.** 78 documents on master are marked "RESTRICTED // S-2 EYES", and several reports describe unfixed security faults. Make the repository private, or confirm that public is intended.
4. **The weekly production rebuild is still failing.** There has been no new run since 2026-12-21, when DigitalOcean rejected the access token.
5. **The live papers and brand site were not read.** The environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus the reports or commit notes of the 15 other routine branches in the window |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. Flags for current projects

"Checked" means confirmed in this run by reading the code or GitHub. "Reported" means taken from another routine's report.

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| Critical | System tab crashes for users with stored signals (`dayMs`, `intentionEngine.ts:3332`) | Code checked. Crash reported from browser tests | Merge `charming-albattani-q0a9ym` |
| Critical | Tab buttons stop working for Usership users (update loop in `usePunctuationContext.ts`) | Code checked. Effect reported from browser tests | Fixed on the same branch |
| Critical | Weekly rebuild: DigitalOcean token rejected | Run history checked. Cause taken from the 12-22 review | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| High | Public repository with documents marked restricted | Checked | Your decision |
| High | Access-control gaps on master | Checked | One fix is on `youthful-ritchie-mrah7a`. The other needs your decision on who may use the admin tools |
| High | No crisis-language check outside the unmerged QI·46 engine | Reported. A keyword search of master's source also found none | Decide what LOT® shows a person in crisis. A helpline line is proposed |
| High | Accounts sharing a browser can see each other's widget data | Reported | Fixed on `charming-albattani-q0a9ym` |
| High | All visitors may share one rate limit of 100 requests a minute. One paid System tab load makes about 60 | Reported by two routines. Master has no `trustProxy` setting (checked) | After merging, set `TRUST_PROXY_HOPS=1` if exactly one proxy sits in front of the server |
| High | 55 dependency vulnerabilities, 3 critical (`vite`, `cross-spawn`, `shell-quote`) | Reported. The 12-21 figure of 37 covered production packages only | Update in a supervised session |
| Medium | LOT® Mail needs a new database table, but the `app.yaml` start command does not run migrations. The Dockerfile does | Checked | Run `yarn migrations:up` when Mail is merged |
| Medium | `.gitignore` line `server/` hides new files in `src/server/` | Checked | Fixed on `youthful-ritchie-mrah7a` |
| Medium | Prices disagree. Usership: $50 and $99 a month. Basics: $399 and $100 a month | Unchanged on master. $100 is from the Basics branch | Your decision |
| Medium | The Field Manual states a public offering at $4.00 per share on January 25, 2027, 33 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | The 100-user milestone is due this month, 8 days left | Target checked, `About.tsx:3284` | Confirm status |
| Medium | LOT-01 definition phase ends December 31. It needs the dev-kit order (about $120) and the PTX30W part decision this week | Reported | Your decision |
| Low | Three badge counts are in circulation: 679, 843 and 1,556. Two different codexes are both numbered v34 | Reported | Choose one line. See section 4 |

**Correction to a branch report:** the 12-21 build of the Log commands (`youthful-ritchie-gqlcvn`), which yesterday's review listed as new, does not compile from a clean copy. One file was never committed. `youthful-ritchie-mrah7a` restores it and replaces that branch.

## 4. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Accounts kept separate on shared browsers, no false logout when rate limited, Monthly Pulse covers 15 months, full log export | `charming-albattani-q0a9ym` |
| LOT® Mail v1.1 | Write `/email to Name` in Log. Private mail appears in Sync, threads open from Cohort | `determined-turing-f8f3xv` |
| Usership | Chapters from month 6 carry the opening line of month 1. The demo can be walked month by month | `elegant-mendel-plvqmq` |
| Calendar v6 | Start and Stop clock, with tracked time written to the Log | `dreamy-babbage-ekhuh1` |
| Astrology v7 | Personal rhythm drawn from the full Log history, without loading note text | `practical-curie-d87k04` |
| Log commands | `/story` engine restored, note owner check included | `youthful-ritchie-mrah7a` |
| Basics | Size and address corrections, durable goods issued once, outdated packing cards refused. No payment or supplier quotes yet | `beautiful-johnson-4ler7x` |
| QI·46 v0.12 | Recognizes more risk language. The COSMO® gate also holds medical advice, secrecy and denial of being a machine. 0 of 70 voice replies written | `cool-tesla-w9h6gn` |
| Quantum Intent Engine v165 | "The Ration Arc": patterns P235 to P237, archetype 102 | `quantum-engine-widgets-RgFfC` |
| Badges v34 | Adds the 31 v33 badges that master documents but never implemented, plus 15 "Rest Stop" badges. Built from master, so it does not include the v56 line | `cool-hypatia-o2u7qr` |
| LOT-01 hardware | First enclosure CAD, 40 × 40 × 5 mm. The face layout changed and needs approval (Q11). Wi-Fi inside steel is now rated high risk | `brave-lamport-p25juh` |
| CUBIQ R30 | The cube corrects its position from its pad. Simulation only, off by default | `tender-turing-5ho4lw` |
| Self-assembly | Held. It could not read the live feedback | `fervent-knuth-mtcqph` |
| Diagnostics | Health check, and the button investigation behind section 1 | `inspiring-volta-0ljxus`, `brave-rubin-lelwm6` |

**Design System and COSMO® Style:** none of these branches changes the style guide, color system, COSMO® robotics document or Tailwind configuration. The live brand site may differ.

**LOT® AI programming language:** no definition found in `docs/` or `src/` on master or the most recent branches.

## 5. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, logged | The Calendar can now time the act |
| Widget | The act is noticed and reflected back | Astrology reads the whole history. Each account sees only its own data |
| Subscription | Time gives the record depth | Month 6 onward quotes month 1. Pulse reaches month 15 |
| Design System | One set of rules renders everything | No change |
| Style | The rules become a recognizable voice | The COSMO® gate refuses more things the voice must not say |
| Community | A person with a record meets others | Mail reaches one named member privately |

**The solution, one step further than yesterday.** Yesterday's answer was that the chain turns a habit into a person who can be met. Today's work suggests the condition that makes it hold: **each step must keep the person's own record theirs.** A widget that shows someone else's signals, or a voice that claims to be human, breaks every step after it. The chain then closes on itself: a message from Community arrives in Sync, and the reply starts in the Log, where Coffee started.

**LOT® Robot Persons™:** the name is not defined on master or in the 40 most recent branches, apart from earlier reviews. The nearest match is COSMO®, a unit that carries its owner's behavioral signature. Its written limits grew today: it must hold replies that deny being a machine, give medical instructions, or ask for secrecy. It still has no authored voice. Linking the name to COSMO® is a guess until the live sites can be read.

## 6. Recommended order

1. Decide whether the repository stays public.
2. Replace the DigitalOcean token.
3. Merge `charming-albattani-q0a9ym`, rebuild, then sign in as a Usership member and click Log, Settings, System.
4. Merge `youthful-ritchie-mrah7a`. It conflicts with step 3 in `queries.ts` and `api.ts`. Keep its note owner check.
5. Merge the rest one at a time. Each branch in the table below merges into today's master without conflicts. Against step 3:

| Result against step 3 | Branches |
|---|---|
| No text conflicts | Basics, QI·46, LOT-01, CUBIQ, Badges v34 |
| Conflict in `intentionEngine.ts` only | Calendar, Quantum Intent Engine |
| Conflict in 2 files | Mail |
| Conflict in 4 files | Astrology |
| Conflict in 7 files | Usership |

6. Pause or re-aim the routines whose work is waiting. Mail, Calendar, Usership, Basics and Log commands each report rebuilding or restarting because nothing reaches master.

These are text-conflict checks, not builds. The branches were not tested against each other here.

This run added only this report. Nothing was merged, and no product code changed.
