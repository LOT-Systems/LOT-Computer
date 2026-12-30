# LOT® AI: Daily Documentation Review · 2026-12-30

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-29 04:14 to 2026-12-30 04:09 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-isgdcu`.

## 1. Bottom line

1. **Merge a newer branch than yesterday's: `claude/charming-albattani-thnjjb`.** It contains `70i3ws`, fast-forwards onto master, and cuts the reported first load of the System tab from 8.1 s to 2.2 s on a slow connection.
2. **Pair it with `claude/youthful-ritchie-3hhra7`,** which replaces `8myslq`. The two were merged and tested locally today. Both builds and every test in section 6 passed.
3. **Decide first whether open messaging is acceptable.** The merge makes direct messages work. Any signed-in member could message anyone whose Portrait they can open, and there is no way to block a sender.
4. **New: public diagnostic pages answer without a login.** They show parts of the AI and email service keys and the admin email addresses. Confirmed on a local server with fake values. The merge does not fix this.
5. **The Memory Story freeze is now reproduced,** not only read in code. A member with 125 answers still got the story written at 100. The merge does not fix this either.
6. **The live papers and brand site were not read.** This environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Repository | Master, plus reports or commit notes from 15 routine branches in the window. Long reports were read in part |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. What is new

None of this is on master. Results are as reported by each branch, except where section 6 says they were run today.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Compressed scripts, 295 KB instead of 1,436 KB. Direct messages work. No type errors left (87 yesterday) | `charming-albattani-thnjjb` |
| Log | A story is its own record and is no longer added to the member's note | `youthful-ritchie-3hhra7` |
| LOT® Mail | **Rebuilt from master.** Write `/email to Name` in the Log, receive in Sync. Lacks the earlier Mail v1.5 work | `determined-turing-pr2jec` |
| Usership Year | **A third version, rebuilt from master.** Each paid month closes with one written paragraph | `elegant-mendel-qmcknh` |
| Calendar v12 | One device no longer silences another. System alerts now use a method Android accepts | `dreamy-babbage-cqrp2u` |
| Astrology v13 | "Last moon" names the previous moon and opens that entry in the Log | `practical-curie-dmoujp` |
| Basics | An overdue box can no longer be dispatched twice | `beautiful-johnson-3rytxs` |
| QI·46 v0.19 | Reads loss as loss. Before, "My husband died" was read as romance | `cool-tesla-a6nuej` |
| Engine v170 | Recognizes three days of Log entries in a row. Untested on live data | `quantum-engine-widgets-RgFfC` |
| Badges v34 | **Rebuilt from master:** 697 badges in code. The other line (v60) holds 1,476 | `cool-hypatia-qykl0r` |
| LOT-01 hardware | Repeated notes fixed. Quiet hours 22:00 to 06:30. Signed firmware updates, off until a release key exists | `brave-lamport-x2hso5` |
| CUBIQ R37 | The motion sensor now serves the small jump and the wheel. Simulation only, off by default | `tender-turing-1w982l` |

**Design System and COSMO® Style:** no design rule changed. One stylesheet was touched: Astrology v13 adds a rule that brightens an opened Log entry. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands. `/email to` is the only new one.

## 4. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act | Literal today: in a dry room, LOT-01 repeated another note 96 times a day and never showed "Coffee time!". Fixed |
| Widget | The act is noticed | Astrology points back to a real entry and opens it |
| Subscription | Time gives the record depth | A paid month ends in a paragraph the member keeps |
| Design System | One set of rules renders everything | No rule changed |
| Style | The rules become a recognizable voice | The voice must hear first: grief is no longer read as romance |
| Community | A person with a record meets others | A message reaches its two people and nobody else |

**Today's answer: each arrow is a delivery, and it counts only when it arrives.** Five separate projects fixed the same fault this week. LOT-01 keeps a note until the device confirms it. The calendar shows an alert on every device. Basics will not dispatch a box without its issue number. The cube no longer counts a turn it did not make. A message appears for its receiver without a reload.

That is a practical reading of "Self-care, delivered.™" The first arrow is the coffee note reaching a hand. The last is one member's words reaching another. The weakest arrow today is Subscription: the Memory Story stops arriving for the members who have answered most.

### LOT® Robot Persons™

Still no product by this name in the repository. The wiki (v157) says the same. The nearest match is COSMO®, in `docs/corporate/LOT_ROBOTICS_COSMO.md`. No robot capability changed.

## 5. Flags for current projects

"Checked" means confirmed in this run. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | Public diagnostic pages show the first 8 and last 4 characters of service keys, and the admin emails, without a login | Checked locally with fake values, same code on master. Live site not opened | Require admin access on the `verify-`, `debug-` and `test-` routes in `public-api.ts` |
| High | Memory Story freezes at 100 answers | Reproduced on the recommended pair | Copy the `answerCount` change from `elegant-mendel-n94a4h`. The newest Usership branch, `qmcknh`, does **not** have it |
| High | Live LOT® can read a note about a dead spouse as romance, then say "Your heart needs tending" | Word list and message checked in code. Behavior reported | Approve the fix in `energy.ts`. QI·46 has it, live LOT® does not |
| Medium | Direct messages have no block and no unread notice | Reported by two routines | Decide before step 1, or remove the Portrait button |
| Medium | Three Usership designs (`n94a4h`, `k30rlk`, `qmcknh`), two Mail lines and two badge lines | Checked | Choose one of each before more is built |
| Medium | A member's first visit makes about 91 requests against a limit of 100 a minute | Reported on a master-based branch. The pair made 54 today | Merge, then set `TRUST_PROXY_HOPS` to the real number of proxies |
| Low | A Basics box that ships late does not move the next one | Reported | Your decision: ship every missed box, or skip ahead |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | System tab crash, probably live for members | Reproduced on master by two routines. Live site not opened | Merge `thnjjb`, then deploy |
| Critical | Any signed-in member who has a note's id can change or delete it | Reported on master. Fix tested today | Same merge |
| Critical | Weekly rebuild fails, DigitalOcean rejects the token | No new run since December 28. Next is Sunday, January 3, 21:00 UTC | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| Critical | Most background jobs fail because of wrong file paths | 92 broken imports counted today on the pair | Enable in small groups. One emails members |
| High | `quantum-engine-widgets-RgFfC` fails the server build, 39 type errors | Reported by three routines | Do not deploy it |
| High | Member emails go to the server log | 19 log lines found on the pair | Remove after the merge |
| High | Any Usership member passes the general admin access check | Checked in code | Decide who may use the admin tools |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | No crisis path outside the unmerged QI·46 engine | Reported | Decide what LOT® shows a person in crisis |
| High | The COSMO® paper claims its score keeps out people who harm children. The score mostly counts entries and days | Not rechecked today | Withdraw the claim |
| High | 56 dependency vulnerabilities, 3 critical | Reported | Update in a supervised session |
| Medium | The Field Manual states a public offering at $4.00 a share on January 25, 2027, 26 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | LOT-01 definition phase ends tomorrow and will not close | Reported | Order kit 1 (about $95) from the new parts list, not the older one |
| Medium | Basics price: $399 in the 2027 plan, $100 on the Basics branch | Reported | Your decision |

## 6. Recommended order

1. Merge `charming-albattani-thnjjb` into master. No conflicts.
2. Merge `youthful-ritchie-3hhra7` with `git merge -X theirs`. Four files overlap.
3. Add the Memory Story fix and close the public diagnostic pages. Both are small.
4. Replace the DigitalOcean token, run the weekly rebuild by hand, and run `yarn migrations:up`.
5. Sign in as a Usership member and click Log, Settings, System. Type a note and press Ctrl+Enter.
6. Merge the rest one at a time.

**Test of steps 1 and 2 combined** (local Postgres, production build, headless Chromium, synthetic accounts):

| Check | Result |
|---|---|
| Client and server build | Pass |
| Type errors, client / server | 0 / 0 |
| System tab: paid with 500 signals, new paid, free | Opens for all three, no broken widgets |
| Log, Settings, System buttons | All three open |
| Ctrl+Enter in a new note | Note is kept |
| Log commands and stories | 28 of 28 |
| Log API and note ownership | 12 of 12 |
| Direct messages and compressed files | 11 of 11 |
| Two accounts on one browser | 7 of 7 |
| Settings and badges | 4 of 4 |
| Daily SITREP | 5 of 5 |

Not tested: live site, real data, AI replies, phones, background jobs.

**Conflicts for step 6**, each checked separately against that pair:

| Branch | Conflicts |
|---|---|
| QI·46, CUBIQ | Ledger document only |
| Badges v34 | `badges.ts` |
| LOT-01 | `.gitignore`, `api.ts` |
| Mail (`pr2jec`) | `Logs.tsx`, `index.ts`, `api.ts` |
| Usership Year (`n94a4h`) | 3 files |
| Basics, engine v170 | 4 files each |
| Usership Year (`qmcknh`) | 5 files |
| Calendar v12, Mail v1.5 (`z1lpnf`) | 6 files each |
| Astrology v13 | 7 files |

For Mail, `thnjjb` already contains the message table and live delivery, so only the `/email` command, the Sync list and the Cohort link are new.

7. Pause the daily routines until step 5 passes, or tell them to continue from their newest branch. Mail, Usership and Badges restarted from master this time.

This run added only this report. The test merge was local and was not pushed. No product code changed.
