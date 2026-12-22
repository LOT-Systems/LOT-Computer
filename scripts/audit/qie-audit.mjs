// QIE dependency audit — widgets · logs · patterns. Read-only. Usage: node scripts/audit/qie-audit.mjs
import { readFileSync } from 'node:fs'
const rd = (p) => readFileSync(p, 'utf8')
const ie = rd('src/client/stores/intentionEngine.ts')
const logs = rd('src/client/components/Logs.tsx')
const qew = rd('src/client/components/QuantumEngineWidgets.tsx')
const jobs = rd('src/server/scheduled-jobs.ts')
const api = rd('src/server/routes/api.ts')

const uniq = (a) => [...new Set(a)]
const all = (re, s, g = 1) => uniq([...s.matchAll(re)].map((m) => m[g]))

// 1. patterns emitted vs labelled
const patterns = all(/^\s+pattern: '([a-z0-9-]+)',/gm, ie)
const dispStart = qew.indexOf('const PATTERN_DISPLAY')
const dispBody = qew.slice(dispStart, qew.indexOf('\n}\n', dispStart))
const dispKeys = [...dispBody.matchAll(/^\s+'([a-z0-9-]+)'\s*:/gm)].map((m) => m[1])
const display = new Set(dispKeys)
const duplicateDisplayKeys = dispKeys.filter((k, i) => dispKeys.indexOf(k) !== i)
const unlabelled = patterns.filter((p) => !display.has(p))

// 2. recordSignal('qos', event) vs Logs.tsx handlers vs api displayableEvents
const sigEvents = all(/recordSignal\('qos',\s*'([a-z0-9_]+)'/g, ie)
const handled = new Set(all(/log\.event === '([a-z0-9_]+)'/g, logs))
const sigNoHandler = sigEvents.filter((e) => !handled.has(e))

// 3. dep map sources
const dm = ie.slice(ie.indexOf('export const WIDGET_DEPENDENCY_MAP'))
const dmBody = dm.slice(0, dm.indexOf('\n}\n'))
const nodes = [...dmBody.matchAll(/^  ([A-Za-z0-9_]+):\s+\[([^\]]*)\]/gm)]
const srcCount = {}
for (const [, , list] of nodes) for (const s of all(/'([a-z]+)'/g, list)) srcCount[s] = (srcCount[s] || 0) + 1
const rareSources = Object.entries(srcCount).filter(([, n]) => n <= 2)

// 4. jobs wired: every shouldRunX has a call in checkAndRunScheduledJobs
const shouldFns = all(/^function (shouldRun[A-Za-z0-9]+)\(/gm, jobs)
const unwired = shouldFns.filter((f) => (jobs.match(new RegExp(`\\b${f}\\(`, 'g')) || []).length < 2)

// 5. events written by scheduled jobs vs api displayableEvents (filter that gates what Logs.tsx can show)
const dispEvStart = api.indexOf('displayableEvents')
const dispEvBody = api.slice(dispEvStart, api.indexOf('\n    ]', dispEvStart))
const displayable = new Set(all(/'([a-z0-9_]+)'/g, dispEvBody))
const jobEvents = all(/create\(\{\s*userId,\s*event:\s*'([a-z0-9_]+)'/g, jobs)
const jobEventsNotDisplayable = jobEvents.filter((e) => !displayable.has(e))
const jobEventsNoHandler = jobEvents.filter((e) => !handled.has(e))

const out = {
  patterns: patterns.length, patternsUnlabelled: unlabelled.length, duplicateDisplayKeys,
  qosSignalEvents: sigEvents.length, signalsWithoutLogHandler: sigNoHandler,
  depNodes: nodes.length, rareDepSources: rareSources, depSourceVocabulary: Object.keys(srcCount).length,
  jobsDefined: shouldFns.length, jobsUnwired: unwired,
  displayableEvents: displayable.size, jobEvents: jobEvents.length, jobEventsNotDisplayable, jobEventsNoHandler,
}
console.log(JSON.stringify(out, null, 2))
if (process.argv.includes('--list-unlabelled')) console.log(unlabelled.join('\n'))
