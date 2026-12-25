# LOT® AI: Daily Documentation Review · 2026-12-25

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-24 04:09 to 2026-12-25 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-o7mb7q`.

## 1. Bottom line

1. **Two merges now fix the worst faults, and they build together.** Merge `claude/charming-albattani-rwjcv4`, then `claude/youthful-ritchie-zmd7zh`. They replace the two branches recommended yesterday (`q0a9ym` and `o926gv`). This run test-merged them in a throwaway copy: server build, client build and the 26 Log tests passed. The app was not opened in a browser.
2. **Usership members can use the admin tools.** The code comment says this is intended. A test in today's Widget Health run shows a member can list other members' contact details. Decide whether to restrict it to admins; neither merge changes it.
3. **The weekly rebuild will fail again on Sunday, December 27, 21:00 UTC** unless the DigitalOcean token is replaced.
4. **New: the Usership Year is built.** Twelve monthly chapters, drawn from the member's own Log. It is not merged.
5. **The live papers and brand site were not read.** This environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus reports, manuals or commit notes from the 14 other routine branches in the window |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. Flags for current projects

"Checked" means confirmed in this run by reading the code or GitHub, or by a build. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | Any Usership member passes the admin check | Gate checked. Member list exposure reported from a test | Decide who may use the admin tools |
| High | Public diagnostic routes on master reveal more about the server's setup than they should | Checked | Remove them or require admin access. Neither merge fixes this |
| High | `quantum-engine-widgets-RgFfC` cannot be deployed: 39 server type errors stop the build, and its tab buttons do not work | Reported by two routines | Do not merge it before its server errors are fixed |
| Medium | The `admin` tag gives no rights, because the check expects different capitalization | Reported | Review who holds the tag before fixing it |
| Medium | Monthly Pulse, shipped in July, never appeared for anyone | Reported. The missing field was checked | Fixed on `rwjcv4`, replaced on the Usership branch |
| Low | Two badge ids are defined twice on master, so one of each pair is lost (`elixir_found`, `quarter_drop`) | One seen in today's build. Both reported | Rename in a badge session |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | System tab crash on master (`dayMs`) and tab buttons that stop working | Reproduced again by other routines | Merge `rwjcv4` |
| Critical | Weekly rebuild fails. At least the last six runs failed | Checked. Token cause reported | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| Critical | Most background jobs cannot run, because of a wrong file path | Checked: 90 affected imports on master, 88 after `zmd7zh` | Choose which jobs should run. Fixing all at once would also start monthly emails to members |
| High | A signed-in user can change another person's note if they have its id | Checked | Fixed on both recommended branches |
| High | Ctrl+Enter can delete the entry it just saved | Reported | Merge `zmd7zh` |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | No crisis-language check outside the unmerged QI·46 engine | Carried by QI·46, not rechecked | Decide what LOT® shows a person in crisis |
| High | 56 dependency vulnerabilities, 3 critical | Reported, unchanged | Update in a supervised session |
| High | All visitors may share one limit of 100 requests a minute. One paid System tab load makes 48 to 79 | Reported by three routines. Live site not checked | After merging, set `TRUST_PROXY_HOPS=1` if exactly one proxy fronts the server |
| Medium | Log cleanup can delete real notes containing "log record" or "will be deleted" | Checked. Not fixed on `zmd7zh` | Match empty notes only |
| Medium | LOT-01 definition phase ends December 31, 6 days away | Reported | Order the dev kit (about $120) |
| Medium | Field Manual states a public offering at $4.00 per share on January 25, 2027, 31 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | Basics price: $399 on master, $100 on the Basics branch | $399 checked, $100 reported | Your decision |

**Closed on a branch:** Basics dispatch now refuses to ship without a payment reference, and one payment ships one box. The reference is typed by hand; the system does not confirm that money arrived.

## 4. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | Joins the split December 23 and 24 lines into one branch. The Number widget no longer records signals by itself | `charming-albattani-rwjcv4` |
| Log commands | `/story` for day, week, month or year. Memory can ask a gentle follow-up when tone or rhythm changes. Third rebuild from master | `youthful-ritchie-zmd7zh` |
| Usership Year | Each month closes into a chapter with a name, a badge and an affirmation. The text is counted from the Log, not written by AI | `elegant-mendel-2zpcyc` |
| LOT® Mail v1.3 | Threads no longer reveal full surnames. Needs a database migration | `determined-turing-cjthiv` |
| Calendar v8 | Edit a repeating entry from one day onward. Late entries stay listed after midnight | `dreamy-babbage-04x3pz` |
| Astrology v9 | On phones, tap an entry's date to see its sky | `practical-curie-46r4xa` |
| Basics | Payment reference required, see section 3 | `beautiful-johnson-9wbfyo` |
| QI·46 v0.14 | The COSMO® gate now holds shaming ("Man up"), alcohol or tobacco offered as care, and invented life stories. 0 of 70 voice replies written | `cool-tesla-1meydz` |
| Quantum Intent Engine v167 | "Log Gap": notices a day with widget use but no Log entry. Pattern P239, archetype 104, job 101 | `quantum-engine-widgets-RgFfC` |
| Badges v58 | "The Last Save", 31 year-end badges. The codex claims 1,618; the code holds 1,414 | `quantum-engine-widgets-RgFfC` |
| LOT-01 hardware | Main regulator was set to 1.8 V instead of 3.3 V, so no board would have started. Fixed before any order. All 57 parts fit on paper | `brave-lamport-pfdnh7` |
| CUBIQ R32 | Plan for a first jump test without electronics. The model says the spring is too strong: 28 mJ is enough, not 43 | `tender-turing-832v7t` |
| Self-assembly | Held again. It could not read the live feedback | `fervent-knuth-dkng3v` |
| Diagnostics | Health check, and a new button-lag study | `inspiring-volta-3oqhtp`, `brave-rubin-4r0ix4` |

**Design System and COSMO® Style:** no style guide, color or Tailwind file changed in the window. The Calendar branch adds small alert animations to `index.css`. The live brand site may differ.

**LOT® AI programming language:** no definition was found on master. The nearest thing to a language is the Log's typed commands, which `zmd7zh` now keeps in one registry (`log-commands.ts`).

## 5. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, logged | The engine now notices when a day has widgets but no Log entry |
| Widget | The act is noticed and reflected back | A widget that recorded signals by itself was silenced |
| Subscription | Time gives the record depth | Built: twelve chapters, one a month |
| Design System | One set of rules renders everything | A whole year drawn as twelve marks: `∘ ○ ○ ○ ● ● ● ● ∘ ● ● ●` |
| Style | The rules become a recognizable voice | "A steady voice never asks a person to be harder" |
| Community | A person with a record meets others | Mail shows an initial instead of a surname |

**Today's answer: the chain runs on evidence.** Yesterday's answer was compression: each step keeps less and means more. Today adds the rule that keeps compression honest: **each step may only say what the step before it can prove.** The chapters state what the Log can count, a widget may not invent activity, and the COSMO® voice may not claim a life it did not live. A quiet month still gets its chapter, because absence is also part of the record.

So Coffee comes first because it is the only step that creates evidence. Everything after it is a way of reading.

**LOT® Robot Persons™:** the name is not on master, and no report read today adds it. The nearest match is still COSMO®. Today's gate change fits that reading, since a robot that says "I am a father" is now stopped. The link remains a guess until the live sites can be read.

## 6. Recommended order

1. Decide whether the repository stays public, and who may use the admin tools.
2. Replace the DigitalOcean token. First check whether a successful rebuild would put today's master, with the crash, live.
3. Merge `charming-albattani-rwjcv4`.
4. Merge `youthful-ritchie-zmd7zh`. It conflicts with step 3 in two places in `src/server/routes/api.ts`. Take the `zmd7zh` side in both, as in this run's test build. The weekly story job will then write to members' Logs on Sundays at 18:00 UTC.
5. Rebuild, sign in as a Usership member, and click Log, Settings, System. Type a note and press Ctrl+Enter.
6. Merge the rest one at a time. Text conflicts, checked separately against each of the two branches:

| Branch | Against step 3 | Against step 4 |
|---|---|---|
| LOT-01, Badges v34 (`cool-hypatia-o2u7qr`) | None | None |
| Basics, QI·46, CUBIQ | None | Ledger document only |
| Usership Year | `MonthlyPulseWidget.tsx`: accept the deletion | Ledger document only |
| Calendar | `intentionEngine.ts` | `package.json`, `api.ts` |
| Mail | 2 files | `Logs.tsx` |
| Astrology | 5 files | `Logs.tsx`, `api.ts` |

7. Before releasing the Usership Year, set a start date for current members. Otherwise long-time free users who subscribed recently will show too many months.
8. Pause the routines whose work is waiting, or point them at their newest branch. The Log routine has now rebuilt the same feature three times.

This run added only this report. Nothing was merged, and no product code changed.
