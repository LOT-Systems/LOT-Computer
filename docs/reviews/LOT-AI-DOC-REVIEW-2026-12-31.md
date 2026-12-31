# LOT® AI: Daily Documentation Review · 2026-12-31

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-30 04:09 to 2026-12-31 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged for 44 days). Previous review: `claude/practical-galileo-qownw7`.

## 1. Bottom line

1. **Nothing has reached members since November 17.** `master` still contains a fault that crashes the app for anyone with stored activity. At least five routines have now fixed it separately, and none of the fixes is merged.
2. **Merge `claude/charming-albattani-thnjjb`, then `claude/youthful-ritchie-ioxro7`.** The second replaces yesterday's `3hhra7`. Merged and tested together today: both builds and the tests in section 6 pass.
3. **Do not merge last night's `charming-albattani-81dvli` as well.** It restarted from master and fixes much of the same ground. It conflicts with the recommended pair in 22 files.
4. **Three faults survive the merge:** the Memory Story freeze, the public diagnostic pages, and most background jobs. The first two were reproduced again today.
5. **The live papers and brand site were not read.** This environment's network settings block them.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus commit notes from all 15 routine branches in the window and reports from 13. Long reports were read in part |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. What is new

None of this is on master. Results are as each branch reports them, except where section 6 says they were run today.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Log | `/arcade` shows level, arc and quests. A command typed alone is no longer saved as a note | `youthful-ritchie-ioxro7` |
| Widget health | **Restarted from master.** New finding: the Number widget recorded a signal at every tick and could push real moods and notes out of storage | `charming-albattani-81dvli` |
| Usership Year | **A fourth version, from master.** New members start with a bare screen and gain a part each month. Current members keep everything | `elegant-mendel-02tc9x` |
| LOT® Mail | No new code. v1.5 tested again and called finished. Excludes the December 30 rebuild | `determined-turing-jiwua2` |
| Calendar v13 | Alerts arrive on time in a hidden tab. Old repeating entries no longer vanish | `dreamy-babbage-59sa7f` |
| Astrology v14 | The "last logged" date opens its entry at any age | `practical-curie-f5j1xq` |
| Basics | A wrong tracking number can be corrected after dispatch | `beautiful-johnson-ewr2ki` |
| QI·46 v0.20 | Knows whose feeling it is. "I wish I were happy" no longer reads as joy | `cool-tesla-75az95` |
| Badges v61 | The Greenhouse, +31. 1,507 badges in code, 1,711 claimed in documents | `quantum-engine-widgets-RgFfC` |
| Engine v114 | **Restarted from master, and its numbers collide.** See section 5 | `upbeat-curie-s02us5` |
| LOT-01 hardware | A Copy press without Wi-Fi is kept and sent later. The Copy key moved off the chip's boot pin | `brave-lamport-ndhc40` |
| CUBIQ R38 | The cube can tell when it is still before it jumps. Simulation only, off by default | `tender-turing-5gvypt` |

**Design System and COSMO® Style:** the style guide did not change. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands, which now have one shared list and a manual (`docs/technical/LOG-SYSTEM.md` on `ioxro7`). `/arcade` is the only new command.

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act | A press on LOT-01 now counts even without Wi-Fi |
| Widget | The act is noticed | A ticking clock no longer drowns out what a person wrote (`81dvli` only) |
| Subscription | Time gives the record depth | Usership Year: the first month is nearly empty, and the screen grows with the member |
| Design System | One set of rules renders everything | No rule changed |
| Style | The rules become a recognizable voice | The voice now asks whose feeling it is hearing |
| Community | A person with a record meets others | Month 7 of the Usership Year, "Kin", is where the community widgets open |

**Today's answer: the chain is a year, and the order is the point.** The new Usership design is the first document to put most of the chain on a calendar. A member begins with one act a day. The widgets open as the record grows. Other people arrive in month 7, once there is a self to bring to them. Community comes last because it needs everything before it.

The other half of today's answer is **telling a person's signal from noise**: a real press from a held key, a real note from a command, a person's own feeling from someone else's.

### LOT® Robot Persons™

Still no product by this name in the repository. The wiki (v158) says the same. The nearest match is COSMO®, in `docs/corporate/LOT_ROBOTICS_COSMO.md`. No robot capability changed.

## 5. Flags for current projects

"Checked" means confirmed in this run. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | Routines keep restarting from master and redoing finished work. This window: Widget Health, Usership Year and the engine | Checked | Merge, or pause them. This is now the main cost |
| High | Two fix plans disagree. The button-lag routine advises an 8-file patch, this review advises the larger merge | Checked. The patch applies cleanly to master, and leaves the note ownership hole open | Choose one. The merge covers more and was tested against a real database. The patch is quicker to review |
| Medium | Two engines use pattern numbers P152 and P153 for different things | Checked | Do not merge `upbeat-curie-s02us5`. The other line is already at v170 |
| Medium | Four Usership designs: `n94a4h`, `k30rlk`, `qmcknh`, `02tc9x` | Checked | Choose one. Of the three checked for the Memory Story fix, only `n94a4h` has it |
| Medium | The new Usership Year shows a new $99 member **less** than members see today | Reported, stated as an open decision | Your decision: bare first month, or all widgets open with only the stories unfolding |
| Medium | Real public profiles lack two sections that the demo shows. Fixing this would publish each member's total invested and activity counts | Reported | Decide before anyone fixes it |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | App crash on master, probably live for members | Fault seen in the code. Reproduced by four routines. Live site not opened | Merge, then deploy |
| Critical | A signed-in member who has a note's id can change or delete it | Fix tested today | Same merge |
| Critical | Weekly rebuild fails. Earlier reviews traced it to a rejected DigitalOcean token | Last run, December 28, failed. Next is Sunday, January 3, 21:00 UTC | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| Critical | Most background jobs fail because of wrong file paths | 92 broken imports counted on the pair | Enable in small groups. One emails members |
| High | Public diagnostic pages reveal parts of service keys and the admin emails without a login | Reproduced locally with fake values | Require admin access on them |
| High | Memory Story stops updating at 100 answers | Reproduced: a member with 125 answers got the old story | Copy the `answerCount` change from `elegant-mendel-n94a4h` |
| High | Live LOT® can read a note about a dead spouse as romance | Word list checked on master | Approve the fix in `energy.ts` |
| High | No crisis path outside the unmerged QI·46 engine | Reported | Decide what LOT® shows a person in crisis |
| High | `quantum-engine-widgets-RgFfC` fails the server build, 39 type errors | Reported by two routines | Do not deploy it |
| High | Member emails are written to the server log | Checked on the pair | Remove after the merge |
| High | Any Usership member passes the general admin access check | Not rechecked | Decide who may use the admin tools |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | The COSMO® paper claims its score keeps out people who harm children | Not rechecked | Withdraw the claim |
| High | 56 dependency vulnerabilities, 3 critical | Reported | Update in a supervised session |
| Medium | Direct messages have no block and no unread notice | Not rechecked | Decide before the merge, which makes them work |
| Medium | The Field Manual states a public offering at $4.00 a share on January 25, 2027, 25 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | LOT-01 definition phase ends **today** and will not close | Reported | Order kit 1 (about $95). A July or August shipment needs it in early January |
| Medium | Basics price: $399 in the 2027 plan, $100 on the Basics branch | Reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-thnjjb` into master. It fast-forwards.
2. Merge `youthful-ritchie-ioxro7` with `git merge -X theirs`. Four files overlap.
3. Add the Memory Story fix and close the public diagnostic pages. Both are small.
4. Replace the DigitalOcean token, run the weekly rebuild by hand, and run `yarn migrations:up`.
5. Sign in as a Usership member and click Log, Settings, System.
6. Bring over the signal-bus fix from `81dvli` by hand, after checking whether the pair still needs it. Then merge the rest one at a time.
7. Pause the daily routines until step 5 passes.

**Test of steps 1 and 2 combined** (local Postgres, production build, headless Chromium, synthetic accounts):

| Check | Result |
|---|---|
| Client and server build | Pass |
| Type errors | 0 |
| System tab: paid with 500 signals, new paid, free | Opens for all three, no page errors |
| Log, Settings, System buttons | All open, on all three |
| Ctrl+Enter in a new note | Note is kept |
| `/arcade` | Shows the level. Not saved as a note |
| Log commands and stories | 30 of 30 |
| Log API and note ownership | 12 of 12 |
| Direct messages and compressed files | 11 of 11 |
| Two accounts on one browser | 7 of 7 |
| Settings and badges | 4 of 4 |
| Daily SITREP | 5 of 5 |

The Log API test needs an account that already has a Memory answer. On an empty account one check fails for that reason alone.

Not tested: live site, real data, AI replies, phones, background jobs.

**Conflicts for step 6**, each checked separately against that pair:

| Branch | Conflicts |
|---|---|
| QI·46, CUBIQ | Ledger document only |
| LOT-01 | 2 files |
| Usership Year (`n94a4h`) | 3 files |
| Basics | 4 files |
| Engine v170 with Badges v61 | 4 files. Fails its own build, see section 5 |
| Calendar v13, Mail v1.5 | 6 files each |
| Astrology v14 | 7 files |
| Usership Year (`02tc9x`) | 9 files |
| Widget Health (`81dvli`) | 22 files |

This run added only this report. The test merge was local and was not pushed. No product code changed.
