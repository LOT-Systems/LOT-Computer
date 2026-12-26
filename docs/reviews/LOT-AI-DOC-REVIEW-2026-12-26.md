# LOT® AI: Daily Documentation Review · 2026-12-26

*LOT® AI · Self-care, delivered.™*

Window: branches pushed from 2026-12-25 04:08 to 2026-12-26 04:08 UTC. Base: `master` @ `9f2b88c` (2026-11-17, unchanged). Previous review: `claude/practical-galileo-4z5ao3`.

## 1. Bottom line

1. **The two branches to merge have changed.** Merge `claude/charming-albattani-751g3k`, then `claude/youthful-ritchie-8myslq`. They replace yesterday's pair (`rwjcv4` and `zmd7zh`). This run test-merged them in a throwaway copy: server build, client build and the 26 Log tests passed. The app was not opened in a browser.
2. **Three routines restarted from master and left out earlier work.** Today's Calendar, Astrology and Usership Year branches are not upgrades of the previous ones. Choose one version of each before merging (section 3).
3. **The weekly rebuild is due tomorrow, Sunday, December 27, 21:00 UTC, and will probably fail again.** The last 12 runs all failed. The DigitalOcean token was reported as rejected.
4. **LOT® Mail and Basics each fixed a fault that affects people directly:** a private message posted publicly, and a delivery address cut short.
5. **The live papers and brand site were not read.** This environment's network settings block all three sites.

## 2. Sources

| Source | Result |
|---|---|
| institute.lot-systems.com (first node) | Not read. Blocked by network settings |
| lot-systems.com/about | Not read. Blocked |
| brand.lot-systems.com | Not read. Blocked |
| Web search | One search, nothing about LOT® |
| Repository | Master, plus reports or commit notes from the other routine branches in the window |

To fix: allow `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in this environment's network access settings.

## 3. Choose a version

Each newer branch was rebuilt from master, so it lacks features the older one has. All six are unmerged.

| Feature | Older branch | Newer branch | Suggestion |
|---|---|---|---|
| Calendar | `dreamy-babbage-04x3pz` (v8): repeating entries, editing, its own data endpoint | `dreamy-babbage-s4nm9w`: no repeats or editing. Its main fix, a separate data endpoint, is already in v8 (checked) | Keep v8 |
| Astrology | `practical-curie-46r4xa` (v9): personal rhythm from the full Log, sky by entry on phones | `practical-curie-c3p58a` (labeled v2): smaller. It corrects the rokuyo day, which v9 already takes from the lunar date (checked) | Keep v9 |
| Usership Year | `elegant-mendel-2zpcyc`: chapters counted from the Log, no AI | `elegant-mendel-ea41r9`: chapters written by AI, with a factual fallback. Widgets open month by month | Your decision. These are two different products |

## 4. Flags for current projects

"Checked" means confirmed in this run by reading the code or GitHub, or by a build. "Reported" means taken from another routine's report.

### New or changed today

| Severity | Issue | Basis | Next step |
|---|---|---|---|
| High | Saves to one account erase each other: theme, privacy, sound and badges share one record. 38 of 48 overlapping saves were lost in a test | Reported | Fixed on `751g3k` |
| High | The server kept only 3 of more than 800 badge ids. The rest lived in one browser | Reported | Fixed on `751g3k` |
| High | `/qi`, `/prayer` and `/story` on master write members' email addresses and journal or question text to the server log | Checked | Fixed on `8myslq`. Consider clearing old server logs |
| Medium | Public profiles are missing the Citizen Index because of two query errors. Fixing them would start publishing each member's total invested and activity | Reported | Decide what should be public first |
| Medium | A second, unrelated P152 and archetype 52 were added on `upbeat-curie-n55rgv`. The main engine line already uses P152 for another pattern and is at P239 | Checked | Do not merge `n55rgv` as numbered |
| Low | At least four reports share the id `LOT-SR-20261225-01` | Checked | Add the project name to report ids, as Calendar does |

### Still open

| Severity | Issue | Basis today | Next step |
|---|---|---|---|
| Critical | System tab crash on master (`dayMs`) and tab buttons that stop working | Reproduced again by other routines | Merge `751g3k` |
| Critical | Weekly rebuild fails | Last 12 runs checked. Token cause reported | Replace the `DIGITALOCEAN_ACCESS_TOKEN` secret |
| Critical | Most background jobs cannot run, because of a wrong file path. 92 broken imports remain after both merges | Checked | Choose which jobs should run. Fixing all at once would also start monthly emails to members |
| High | Any Usership member passes the admin check. A code comment says this is intended | Checked | Decide who may use the admin tools. Neither merge changes it |
| High | Public diagnostic routes reveal more about the server's setup than they should | Checked, also on `751g3k` | Remove them or require admin access. Neither merge fixes this |
| High | A signed-in user can change another person's note if they have its id | Reproduced by the Calendar routine | Fixed on both recommended branches |
| High | `quantum-engine-widgets-RgFfC` has 39 server type errors and dead tab buttons | Reported | `fervent-knuth-jdyxs5` clears the 39 errors. The tab fault remains |
| High | Public repository with documents marked restricted | Public status checked | Make it private, or confirm public is intended |
| High | No crisis-language check outside the unmerged QI·46 engine | Reported, rechecked by QI·46 | Decide what LOT® shows a person in crisis |
| High | One visitor's 100 requests a minute can lock out other visitors | Reproduced locally by the Mail routine. Live site not checked | After merging, set `TRUST_PROXY_HOPS=1` if exactly one proxy fronts the server |
| High | 56 dependency vulnerabilities, 3 critical | Reported, unchanged | Update in a supervised session |
| Medium | Log cleanup can delete real notes containing "log record" or "will be deleted" | Checked on master | Match empty notes only |
| Medium | LOT-01 definition phase ends December 31, 5 days away | Reported | Order the dev kit (about $120) |
| Medium | Field Manual states a public offering at $4.00 per share on January 25, 2027, 30 days away | Checked, `About.tsx:3276` | Confirm or remove |
| Medium | Basics price: $399 on master, $100 on the Basics branch | $399 checked, $100 reported | Your decision |

## 5. What is new

None of this is on master. Test results are as reported by each branch.

| Area | Change | Branch (`claude/…`) |
|---|---|---|
| Widget health | The save and badge fixes above. `/qi`, `/assembly`, `/prayer` and `/story` reach the AI engine again. A paid System tab load makes 41 requests, down from 50 | `charming-albattani-751g3k` |
| Log commands | Continues yesterday's build instead of restarting. Recipe suggestions and generated stories are no longer read as the person's own journal | `youthful-ritchie-8myslq` |
| LOT® Mail v1.4 | `/email` typed in the public chat was posted to everyone. It now opens the private Send step | `determined-turing-6jcurv` |
| Basics | Long addresses no longer lose the apartment number. A failed read says so, instead of showing an empty queue | `beautiful-johnson-vk3fd0` |
| Calendar | Timed alerts, 10-minute standby, time tracking, each step in the Log | `dreamy-babbage-s4nm9w` |
| Astrology | Corrected rokuyo, one shared reading in the member's saved time zone | `practical-curie-c3p58a` |
| Usership Year | Twelve months from a bare screen to the full system, in four seasons: arrive, notice, connect, become | `elegant-mendel-ea41r9` |
| QI·46 v0.15 | The COSMO® gate now holds blame, excused violence, cure promises and guilt. 0 of 70 voice replies written | `cool-tesla-cxvf7n` |
| Badges v59 | "The Arena", 31 badges. The codex claims 1,649; the code holds 1,445 | `quantum-engine-widgets-RgFfC` |
| Self-assembly | Seven jobs that had never worked were repaired. Not run against a database | `fervent-knuth-jdyxs5` |
| LOT-01 hardware | First real circuit board project, all 57 parts placed, no tracks yet. Charger reset fault fixed and antenna replaced. 11 parts wait for vendor drawings | `brave-lamport-lvyqwd` |
| CUBIQ R33 | In simulation, feet that grip make a long jump roll over. The feet should slide a little; the tip that pushes should grip | `tender-turing-jpbbl1` |
| Diagnostics | Sharing one repeated Log calculation cut System opening time by about 30% in a trial. Not built yet | `brave-rubin-1wi870` |

**Design System and COSMO® Style:** no stylesheet, Tailwind or style guide file changed in the window. One proposal affects design: the newer Usership Year tightens the layout over twelve months, using the five existing densities. The live brand site may differ.

**LOT® AI programming language:** still no definition in the repository. The nearest thing is the Log's typed commands, kept in one registry on `8myslq`. That branch also separates what the person wrote from what the machine wrote.

## 6. The puzzle

**Coffee → Widget → Subscription → Design System → Style → Community**

This is an interpretation of the repository, not a published LOT® definition.

| Step | Meaning | What moved today |
|---|---|---|
| Coffee | A small daily act, logged | The person's words are kept apart from the machine's |
| Widget | The act is noticed and reflected back | A widget's save no longer erases another's |
| Subscription | Time gives the record depth | Every monthly chapter is kept. Before, each story replaced the last |
| Design System | One set of rules renders everything | Proposed: density grows with the member, from open to instrument |
| Style | The rules become a recognizable voice | "Presence sends no bill": the voice never claims a debt |
| Community | A person with a record meets others | A private message typed in the public chat stays private |

**Today's answer: each step adds, and none overwrites.** Yesterday's rule was that a step may only say what the step before it can prove. Today's fixes protect that proof. A subscription is worth keeping only if month 12 still contains month 1, and a community is safe only if joining it does not cost a person their own record.

The repository breaks this rule itself: three routines overwrote their own earlier work today. The Log routine did the opposite, continued from the day before, and produced the cleanest result.

**LOT® Robot Persons™:** the name does not appear in the docs or code of master or of any branch read today, so no capability change can be reported. The nearest match is still COSMO®. That link is a guess until the live sites can be read.

## 7. Recommended order

1. Decide whether the repository stays public, and who may use the admin tools.
2. Merge `charming-albattani-751g3k`.
3. Merge `youthful-ritchie-8myslq`. It conflicts in `RecipeWidget.tsx`, `intentionEngine.ts`, `api.ts` and `scheduled-jobs.ts`. Take the `8myslq` side of each conflict, as in this run's test build. On the command line: `git merge -X theirs`. The weekly story and weekly cohort jobs will then write to members' Logs. The only email sender in the scheduled jobs is the monthly one, which stays off after both merges.
4. Replace the DigitalOcean token. A successful rebuild puts master live, so do this after steps 2 and 3, or be ready for the crash to go live if it is not there already.
5. Sign in as a Usership member and click Log, Settings, System. Type a note and press Ctrl+Enter.
6. Merge the rest one at a time. Text conflicts, checked separately against steps 2 and 3 combined:

| Branch | Conflicts |
|---|---|
| Badges v34 (`cool-hypatia-o2u7qr`) | None |
| QI·46, CUBIQ | Ledger document only |
| LOT-01 | `.gitignore` |
| Basics | Ledger document, `public-api.ts` |
| Mail | `Logs.tsx`, `usePunctuationContext.ts` |
| Calendar | v8: 2 files. Newer: 6 files |
| Usership Year | Older: 2 files. Newer: 2 files |
| Astrology | v9: 5 files. Newer: 3 files |

7. Tell each routine to continue from its newest good branch, or pause it. The repository has about 2,370 branches and only 4 are merged into master.

This run added only this report. Nothing was merged, and no product code changed.
