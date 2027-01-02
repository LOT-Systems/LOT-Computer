/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Quantum Intention Recognition Engine
 *
 * Analyzes patterns across all widgets to deeply understand user intentions
 * and desires, surfacing the right support at the right moment.
 *
 * Philosophy: Users don't always know what they need. By observing patterns
 * in mood, planning, intentions, and timing, we can recognize deeper desires
 * and provide gentle, perfectly-timed support.
 *
 * Origin: LOT Systems. The intention engine was here first.
 * Copies may appear. They'll have the form but not the function.
 * The copycat war begins — but intention recognition can't be faked.
 */

import { atom } from 'nanostores'

// Intention signals collected from all widgets and background monitors
export type IntentionSignal = {
  timestamp: number
  source: 'mood' | 'memory' | 'planner' | 'intentions' | 'selfcare' | 'journal' | 'calculator' | 'log' | 'energy' | 'cohort' | 'recipe' | 'goals' | 'qos' | 'medical' | 'resilience' | 'badges' | 'astrology'
  signal: string
  metadata?: Record<string, any>
}

// Recognized user states (quantum superposition of multiple states)
export type UserState = {
  energy: 'depleted' | 'low' | 'moderate' | 'high' | 'unknown'
  clarity: 'confused' | 'uncertain' | 'clear' | 'focused' | 'unknown'
  alignment: 'disconnected' | 'searching' | 'aligned' | 'flowing' | 'unknown'
  needsSupport: 'critical' | 'moderate' | 'low' | 'none'
  lastUpdated: number
}

// Deep intention patterns
export type IntentionPattern = {
  pattern: string
  confidence: number // 0-1
  suggestedWidget: string
  suggestedTiming: 'immediate' | 'soon' | 'next-session' | 'passive'
  reason: string
}

// Accumulative User Index — aggregated from all widget signals
export type UserIndex = {
  overall: number          // 0-100, the single accumulative score
  dimensions: {
    engagement: number     // 0-100, frequency and breadth of widget interactions
    emotional: number      // 0-100, emotional health from mood signals
    intentional: number    // 0-100, planning + intention + direction
    social: number         // 0-100, community connections and cohort
    selfCare: number       // 0-100, cleanness + rest + care practices
    cognitive: number      // 0-100, memory + journal + reflection depth
  }
  trend: 'rising' | 'stable' | 'declining'
  lastComputed: number
}

type IntentionEngineState = {
  signals: IntentionSignal[]
  userState: UserState
  userIndex: UserIndex
  recognizedPatterns: IntentionPattern[]
  lastAnalysis: number
  lastSyncedTimestamp: number
}

const SIGNAL_RETENTION = 7 * 24 * 60 * 60 * 1000 // 7 days
const MAX_SIGNALS = 1000 // Prevent unbounded growth
const ANALYSIS_COOLDOWN = 5 * 60 * 1000 // 5 minutes
const SYNC_INTERVAL = 10 // Sync every 10 signals
const SYNC_COOLDOWN = 5 * 60 * 1000 // Don't sync more than once per 5 minutes

const DEFAULT_USER_INDEX: UserIndex = {
  overall: 0,
  dimensions: {
    engagement: 0,
    emotional: 0,
    intentional: 0,
    social: 0,
    selfCare: 0,
    cognitive: 0,
  },
  trend: 'stable',
  lastComputed: 0
}

export const intentionEngine = atom<IntentionEngineState>({
  signals: [],
  userState: {
    energy: 'unknown',
    clarity: 'unknown',
    alignment: 'unknown',
    needsSupport: 'none',
    lastUpdated: 0
  },
  userIndex: DEFAULT_USER_INDEX,
  recognizedPatterns: [],
  lastAnalysis: 0,
  lastSyncedTimestamp: 0
})

// Load signals and user index from localStorage on init
if (typeof window !== 'undefined') {
  const stored = localStorage.getItem('intention-signals')
  const storedIndex = localStorage.getItem('user-index')
  let loadedIndex = DEFAULT_USER_INDEX

  if (storedIndex) {
    try {
      loadedIndex = JSON.parse(storedIndex)
    } catch (e) {
      console.error('Failed to load user index:', e)
    }
  }

  if (stored) {
    try {
      const parsed = JSON.parse(stored)
      // Filter out old signals (keep last 7 days)
      const cutoff = Date.now() - SIGNAL_RETENTION
      const recentSignals = parsed.filter((s: IntentionSignal) => s.timestamp > cutoff)

      if (recentSignals.length > 0) {
        intentionEngine.set({
          ...intentionEngine.get(),
          signals: recentSignals,
          userIndex: loadedIndex
        })
      }
    } catch (e) {
      console.error('Failed to load intention signals:', e)
    }
  } else if (storedIndex) {
    intentionEngine.set({
      ...intentionEngine.get(),
      userIndex: loadedIndex
    })
  }
}

/**
 * Helper: Safely check if user has current intention
 */
export function hasCurrentIntention(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return !!localStorage.getItem('current-intention')
  } catch (e) {
    console.warn('Failed to check current intention:', e)
    return false
  }
}

/**
 * Record a signal from any widget interaction
 */
// Run heavy, non-urgent work off the current interaction tick — during browser
// idle time when available, otherwise on the next macrotask.
function deferHeavy(fn: () => void): void {
  if (typeof window === 'undefined') return void fn()
  const ric = (window as any).requestIdleCallback as
    | ((cb: () => void, opts?: { timeout: number }) => void)
    | undefined
  if (ric) ric(fn, { timeout: 2000 })
  else setTimeout(fn, 0)
}

// Coalesced localStorage persist: rapid signals schedule a single deferred
// write of the latest signals array instead of stringifying up to 1000 objects
// synchronously on every recordSignal call.
let persistScheduled = false
function schedulePersist(): void {
  if (persistScheduled) return
  persistScheduled = true
  const write = () => {
    persistScheduled = false
    try {
      localStorage.setItem(
        'intention-signals',
        JSON.stringify(intentionEngine.get().signals)
      )
    } catch (e) {
      console.warn('Failed to persist intention signals:', e)
    }
  }
  if (typeof window === 'undefined') return void write()
  setTimeout(write, 250)
}

export function recordSignal(
  source: IntentionSignal['source'],
  signal: string,
  metadata?: Record<string, any>
) {
  const state = intentionEngine.get()

  const newSignal: IntentionSignal = {
    timestamp: Date.now(),
    source,
    signal,
    metadata
  }

  const updatedSignals = [...state.signals, newSignal]

  // Keep only last 7 days AND enforce max limit
  const cutoff = Date.now() - SIGNAL_RETENTION
  let recentSignals = updatedSignals.filter(s => s.timestamp > cutoff)

  // Enforce MAX_SIGNALS limit (keep most recent)
  if (recentSignals.length > MAX_SIGNALS) {
    recentSignals = recentSignals
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, MAX_SIGNALS)
  }

  intentionEngine.set({
    ...state,
    signals: recentSignals
  })

  // Persist + analysis are the expensive parts (JSON.stringify of up to 1000
  // objects; the 125-pattern analyzeIntentions scan). Defer them off the
  // interaction tick so a widget button press stays responsive. schedulePersist
  // coalesces bursts into a single write.
  schedulePersist()

  // Trigger analysis if enough new signals AND cooldown has passed
  const now = Date.now()
  const shouldAnalyze = recentSignals.length % 5 === 0 &&
                        (now - state.lastAnalysis >= ANALYSIS_COOLDOWN)

  if (shouldAnalyze) {
    deferHeavy(() => analyzeIntentions())
  }

  // Trigger server sync periodically
  const shouldSync = recentSignals.length % SYNC_INTERVAL === 0 &&
                     (now - state.lastSyncedTimestamp >= SYNC_COOLDOWN)

  if (shouldSync) {
    syncToServer()
  }
}

/**
 * Analyze all signals to recognize deep patterns and user state
 */
export function analyzeIntentions(): IntentionPattern[] {
  const state = intentionEngine.get()
  const now = Date.now()

  // Don't re-analyze too frequently
  if (now - state.lastAnalysis < 5 * 60 * 1000) { // 5 min cooldown
    return state.recognizedPatterns
  }

  const patterns: IntentionPattern[] = []
  const signals = state.signals

  // Get recent signals (last 24 hours for immediate patterns)
  const dayAgo = now - 24 * 60 * 60 * 1000
  const recentSignals = signals.filter(s => s.timestamp > dayAgo)

  // Pattern 1: Repeated anxious/overwhelmed moods → Need self-care
  const anxiousMoods = recentSignals.filter(s =>
    s.source === 'mood' && (s.signal === 'anxious' || s.signal === 'overwhelmed')
  )
  if (anxiousMoods.length >= 2) {
    patterns.push({
      pattern: 'anxiety-pattern',
      confidence: Math.min(anxiousMoods.length / 3, 1),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: 'Anxiety repeating. Break the cycle — ground yourself now.'
    })
  }

  // Pattern 2: Tired + no planning → Need structure
  const tiredMoods = recentSignals.filter(s => s.source === 'mood' && s.signal === 'tired')
  const plannerUse = recentSignals.filter(s => s.source === 'planner')
  if (tiredMoods.length >= 1 && plannerUse.length === 0) {
    patterns.push({
      pattern: 'lack-of-structure',
      confidence: 0.7,
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: 'Tired without a plan. Structure creates energy.'
    })
  }

  // Pattern 3: No intention set for weeks → Searching for direction
  const weekAgo = now - 7 * 24 * 60 * 60 * 1000
  const intentionSignals = signals.filter(s =>
    s.source === 'intentions' && s.timestamp > weekAgo
  )
  const hasIntention = hasCurrentIntention()

  if (!hasIntention && intentionSignals.length === 0) {
    patterns.push({
      pattern: 'seeking-direction',
      confidence: 0.8,
      suggestedWidget: 'intentions',
      suggestedTiming: 'next-session',
      reason: 'No guiding intention set. Choose a direction.'
    })
  }

  // Pattern 4: Energized + planning → Flow state potential
  const energizedMoods = recentSignals.filter(s =>
    s.source === 'mood' && (s.signal === 'energized' || s.signal === 'hopeful')
  )
  const recentPlanning = recentSignals.filter(s => s.source === 'planner')

  if (energizedMoods.length >= 1 && recentPlanning.length >= 1) {
    patterns.push({
      pattern: 'flow-potential',
      confidence: 0.9,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'Energy high, plans active. Capture this momentum.'
    })
  }

  // Pattern 5: Evening + overwhelmed → Rest needed
  const hour = new Date().getHours()
  const isEvening = hour >= 18 && hour < 23
  const overwhelmedRecently = recentSignals.filter(s =>
    s.source === 'mood' && s.signal === 'overwhelmed' &&
    (now - s.timestamp) < 3 * 60 * 60 * 1000 // Last 3 hours
  ).length > 0

  if (isEvening && overwhelmedRecently) {
    patterns.push({
      pattern: 'evening-overwhelm',
      confidence: 0.85,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: 'Evening overwhelm. Release before rest.'
    })
  }

  // Pattern 6: Consistent mood tracking + no journaling → Deeper reflection needed
  const moodSignals = recentSignals.filter(s => s.source === 'mood')
  const journalSignals = recentSignals.filter(s => s.source === 'journal')

  if (moodSignals.length >= 3 && journalSignals.length === 0) {
    patterns.push({
      pattern: 'surface-awareness',
      confidence: 0.6,
      suggestedWidget: 'journal',
      suggestedTiming: 'next-session',
      reason: 'You track moods but don\'t write. Go deeper.'
    })
  }

  // Pattern 7: Calm + morning → Intention-setting moment
  const isMorning = hour >= 6 && hour < 10
  const calmRecently = recentSignals.filter(s =>
    s.source === 'mood' && (s.signal === 'calm' || s.signal === 'peaceful') &&
    (now - s.timestamp) < 2 * 60 * 60 * 1000 // Last 2 hours
  ).length > 0

  if (isMorning && calmRecently && !hasIntention) {
    patterns.push({
      pattern: 'morning-clarity',
      confidence: 0.75,
      suggestedWidget: 'intentions',
      suggestedTiming: 'immediate',
      reason: 'Calm morning. Set one intention before it fades.'
    })
  }

  // Pattern 8: Cleanness neglect — no selfcare signals for extended period
  const selfCareRecent = recentSignals.filter(s => s.source === 'selfcare')
  const threeDaysAgo = now - 3 * 24 * 60 * 60 * 1000
  const selfCareLongTerm = signals.filter(s =>
    s.source === 'selfcare' && s.timestamp > threeDaysAgo
  )

  if (selfCareLongTerm.length === 0 && signals.length >= 5) {
    patterns.push({
      pattern: 'cleanness-neglect',
      confidence: 0.7,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'soon',
      reason: 'No self-care in days. Start small. One act.'
    })
  }

  // Pattern 9: Morning without cleanness → morning cleanness protocol
  const morningCleanness = recentSignals.filter(s =>
    s.source === 'selfcare' &&
    s.metadata?.action && (
      s.metadata.action.toLowerCase().includes('clean') ||
      s.metadata.action.toLowerCase().includes('wash') ||
      s.metadata.action.toLowerCase().includes('tidy') ||
      s.metadata.action.toLowerCase().includes('surface')
    )
  )

  if (isMorning && morningCleanness.length === 0 && selfCareRecent.length === 0) {
    patterns.push({
      pattern: 'morning-cleanness-gap',
      confidence: 0.65,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'soon',
      reason: 'Morning without cleanness. The first act anchors the day.'
    })
  }

  // Pattern 10: Post-overwhelm cleanness opportunity
  // When overwhelm is subsiding, cleanness can be therapeutic
  const recentOverwhelm = recentSignals.filter(s =>
    s.source === 'mood' && s.signal === 'overwhelmed' &&
    (now - s.timestamp) > 1 * 60 * 60 * 1000 && // More than 1 hour ago
    (now - s.timestamp) < 4 * 60 * 60 * 1000    // Less than 4 hours ago
  )
  const currentCalm = recentSignals.filter(s =>
    s.source === 'mood' &&
    (s.signal === 'calm' || s.signal === 'content' || s.signal === 'peaceful') &&
    (now - s.timestamp) < 1 * 60 * 60 * 1000
  )

  if (recentOverwhelm.length > 0 && currentCalm.length > 0) {
    patterns.push({
      pattern: 'post-overwhelm-cleanness',
      confidence: 0.8,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: 'Overwhelm passing. Clean one thing. Rebuild order from here.'
    })
  }

  // Pattern 11: Physiological depletion — multiple depleting moods + no self-care
  const depletingMoods = recentSignals.filter(s =>
    s.source === 'mood' && ['tired', 'exhausted', 'overwhelmed', 'anxious'].includes(s.signal)
  )
  const recentSelfCare = recentSignals.filter(s => s.source === 'selfcare')
  if (depletingMoods.length >= 3 && recentSelfCare.length === 0) {
    patterns.push({
      pattern: 'physiological-depletion',
      confidence: Math.min(depletingMoods.length / 4, 1),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: 'Physiological depletion detected. No recovery actions registered. Intervene.'
    })
  }

  // Pattern 12: Recovery window — self-care completed + positive mood shift
  const recentCare = recentSignals.filter(s =>
    s.source === 'selfcare' && (now - s.timestamp) < 2 * 60 * 60 * 1000
  )
  const postCarePositive = recentSignals.filter(s =>
    s.source === 'mood' &&
    ['calm', 'peaceful', 'content', 'hopeful'].includes(s.signal) &&
    (now - s.timestamp) < 1 * 60 * 60 * 1000
  )
  if (recentCare.length > 0 && postCarePositive.length > 0) {
    patterns.push({
      pattern: 'recovery-window',
      confidence: 0.75,
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: 'Recovery window open. High-fidelity reflection conditions met.'
    })
  }

  // Pattern 13: Log activity without emotional grounding
  const logSignals = recentSignals.filter(s => s.source === 'log')
  const todayMoods = recentSignals.filter(s =>
    s.source === 'mood' && (now - s.timestamp) < 12 * 60 * 60 * 1000
  )
  if (logSignals.length >= 3 && todayMoods.length === 0) {
    patterns.push({
      pattern: 'ungrounded-activity',
      confidence: 0.6,
      suggestedWidget: 'mood',
      suggestedTiming: 'soon',
      reason: 'Active log input. No biofield reading. Check in — what state are you operating from?'
    })
  }

  // Pattern 14: OS stagnation — no new signal sources in 3+ days
  const threeDaysAgoTs = now - 3 * 24 * 60 * 60 * 1000
  const recentSources = new Set(
    signals.filter(s => s.timestamp > threeDaysAgoTs).map(s => s.source)
  )
  const totalSources = new Set(signals.map(s => s.source)).size
  if (totalSources >= 3 && recentSources.size <= 1 && signals.length >= 10) {
    patterns.push({
      pattern: 'os-stagnation',
      confidence: 0.65,
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: 'Signal diversity collapsed. OS entering maintenance mode. Expand engagement breadth.'
    })
  }

  // Pattern 14b: QOS coherence — all core modules have recent signals but no QOS sync recorded
  const qosSignals = recentSignals.filter(s => s.source === 'qos')
  const coreModuleActivity = (
    moodSignals.length >= 1 &&
    plannerUse.length >= 1 &&
    intentionSignals.length >= 1
  )
  if (coreModuleActivity && qosSignals.length === 0 && signals.length >= 20) {
    patterns.push({
      pattern: 'qos-unsynced',
      confidence: 0.55,
      suggestedWidget: 'system',
      suggestedTiming: 'next-session',
      reason: 'All core modules active. QOS state not yet synced. Run a system report.'
    })
  }

  // Pattern 15: Circadian drift — heavy late-night signal clusters without recovery signals
  const lateNightSignals = recentSignals.filter(s => {
    const h = new Date(s.timestamp).getHours()
    return h >= 23 || h < 4
  })
  const recentRecovery = recentSignals.filter(s =>
    s.source === 'selfcare' && (now - s.timestamp) < 24 * 60 * 60 * 1000
  )
  if (lateNightSignals.length >= 4 && recentRecovery.length === 0) {
    patterns.push({
      pattern: 'circadian-drift',
      confidence: 0.7,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: 'Late-night signal cluster. No recovery detected. Circadian integrity requires intervention.'
    })
  }

  // Pattern 16: Momentum wave — rising engagement across multiple sources + active intentions
  const twoDaysAgoTs = now - 2 * 24 * 60 * 60 * 1000
  const veryRecentSignals = signals.filter(s => s.timestamp > twoDaysAgoTs)
  const priorPeriodSignals = signals.filter(s =>
    s.timestamp > threeDaysAgoTs * 1.5 && s.timestamp <= twoDaysAgoTs
  )
  const recentDiversity = new Set(veryRecentSignals.map(s => s.source)).size
  const priorDiversity = new Set(priorPeriodSignals.map(s => s.source)).size
  const hasIntentionNow = hasCurrentIntention()
  if (recentDiversity >= 4 && recentDiversity > priorDiversity + 1 && hasIntentionNow) {
    patterns.push({
      pattern: 'momentum-wave',
      confidence: 0.8,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'Momentum wave detected. Multi-source engagement rising with active intention. Amplify now.'
    })
  }

  // Pattern 17: Flow state — memory + planner + intentions all active within 4-hour window
  const fourHoursAgoTs = now - 4 * 60 * 60 * 1000
  const flowWindow = signals.filter(s => s.timestamp > fourHoursAgoTs)
  const flowSources = new Set(flowWindow.map(s => s.source))
  if (
    flowSources.has('memory') &&
    flowSources.has('planner') &&
    flowSources.has('intentions') &&
    flowWindow.length >= 6
  ) {
    patterns.push({
      pattern: 'flow-state',
      confidence: 0.85,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: 'Memory, planning, and intention sources all active within 4h. Flow state engaged. Capture insights now.'
    })
  }

  // Pattern 18: Social void — cohort signals absent for 5+ days despite high personal engagement
  const fiveDaysAgoTs = now - 5 * 24 * 60 * 60 * 1000
  const recentCohortSignals = signals.filter(s => s.source === 'cohort' && s.timestamp > fiveDaysAgoTs)
  const recentPersonalSignals = signals.filter(s =>
    s.timestamp > fiveDaysAgoTs && ['mood', 'memory', 'journal', 'planner'].includes(s.source)
  )
  if (recentCohortSignals.length === 0 && recentPersonalSignals.length >= 8) {
    patterns.push({
      pattern: 'social-void',
      confidence: 0.6,
      suggestedWidget: 'cohortConnect',
      suggestedTiming: 'soon',
      reason: 'High personal engagement. Zero cohort contact in 5 days. Isolation pattern emerging. Connect.'
    })
  }

  // Pattern 19: Biofield coherence peak — positive signals across all state dimensions, no negatives
  const lastThreeHoursTs = now - 3 * 60 * 60 * 1000
  const peakWindowSignals = signals.filter(s => s.timestamp > lastThreeHoursTs)
  const positiveEnergyMoods = peakWindowSignals.filter(s =>
    s.source === 'mood' && ['energized', 'excited', 'hopeful', 'calm', 'peaceful', 'content', 'fulfilled'].includes(s.signal)
  )
  const negativeMoodsInPeak = peakWindowSignals.filter(s =>
    s.source === 'mood' && ['anxious', 'overwhelmed', 'tired', 'exhausted'].includes(s.signal)
  )
  const recentPlannerPeak = peakWindowSignals.filter(s => s.source === 'planner')
  const hasIntentionPeak = hasCurrentIntention()
  if (
    positiveEnergyMoods.length >= 2 &&
    negativeMoodsInPeak.length === 0 &&
    recentPlannerPeak.length >= 1 &&
    hasIntentionPeak
  ) {
    patterns.push({
      pattern: 'biofield-coherence-peak',
      confidence: 0.9,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'All biofield signals aligned. Optimal capture window. Record something worth keeping.'
    })
  }

  // Pattern 20: Nutritional void — no recipe signals for 3 days + depleting moods
  const recentRecipeSignals = signals.filter(s => s.source === 'recipe' && s.timestamp > threeDaysAgoTs)
  const nutritionDepletingMoods = recentSignals.filter(s =>
    s.source === 'mood' && ['tired', 'exhausted', 'overwhelmed'].includes(s.signal)
  )
  if (recentRecipeSignals.length === 0 && nutritionDepletingMoods.length >= 2 && signals.length >= 5) {
    patterns.push({
      pattern: 'nutritional-void',
      confidence: 0.65,
      suggestedWidget: 'recipe',
      suggestedTiming: 'soon',
      reason: 'No nutrition protocol in 3 days. Depleting state detected. Fuel the system.'
    })
  }

  // Pattern 21: Goal drift — goal signals present but no planning follow-through in 3 days
  const recentGoalSignals = signals.filter(s => s.source === 'goals' && s.timestamp > threeDaysAgoTs)
  const recentPlannerFollowThrough = signals.filter(s =>
    ['planner', 'intentions'].includes(s.source) && s.timestamp > threeDaysAgoTs
  )
  if (recentGoalSignals.length >= 1 && recentPlannerFollowThrough.length === 0) {
    patterns.push({
      pattern: 'goal-drift',
      confidence: 0.7,
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: 'Goal signals present. No planning follow-through in 3 days. Goals without plans drift.'
    })
  }

  // Pattern 22: Ecosystem without biofield — nodes connected but no check-in today
  const ecosystemSignals = recentSignals.filter(s =>
    s.source === 'intentions' &&
    (s.signal.includes('_connected') || s.signal === 'ecosystem_full_coherence')
  )
  const biofieldToday = recentSignals.filter(s =>
    s.source === 'mood' && (now - s.timestamp) < 12 * 60 * 60 * 1000
  )
  if (ecosystemSignals.length >= 2 && biofieldToday.length === 0) {
    patterns.push({
      pattern: 'ecosystem-without-biofield',
      confidence: 0.72,
      suggestedWidget: 'mood',
      suggestedTiming: 'soon',
      reason: 'Ecosystem nodes connected. No biofield reading today. Anchor the signal with a check-in.'
    })
  }

  // Pattern 23: Cognitive overload — journal + memory + planner all active, no self-care anchor
  const cognitiveLoad = recentSignals.filter(s =>
    ['journal', 'memory', 'planner'].includes(s.source)
  )
  if (cognitiveLoad.length >= 5 && recentSelfCare.length === 0) {
    patterns.push({
      pattern: 'cognitive-overload',
      confidence: Math.min(cognitiveLoad.length / 8, 0.9),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'soon',
      reason: 'High cognitive engagement. No rest registered. Ground before continuing.'
    })
  }

  // Pattern 24: Log depth signal — long field entries (>100 words) but no mood check-in today
  const deepLogSignals = recentSignals.filter(s =>
    s.source === 'log' &&
    s.metadata?.wordCount && (s.metadata.wordCount as number) > 100
  )
  const biofieldToday24h = recentSignals.filter(s =>
    s.source === 'mood' && (now - s.timestamp) < 12 * 60 * 60 * 1000
  )
  if (deepLogSignals.length >= 1 && biofieldToday24h.length === 0) {
    patterns.push({
      pattern: 'log-depth-signal',
      confidence: 0.68,
      suggestedWidget: 'mood',
      suggestedTiming: 'soon',
      reason: 'Deep field entry recorded. No biofield reading today. Anchor the internal state — what are you operating from?'
    })
  }

  // Pattern 25: Full-stack session — memory + planner + selfcare all active within 4h
  const fullStackWindow = signals.filter(s => s.timestamp > fourHoursAgoTs)
  const fullStackSources = new Set(fullStackWindow.map(s => s.source))
  if (
    fullStackSources.has('memory') &&
    fullStackSources.has('planner') &&
    fullStackSources.has('selfcare') &&
    fullStackWindow.length >= 5
  ) {
    patterns.push({
      pattern: 'full-stack-session',
      confidence: 0.88,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: 'Memory, planning, and self-care all fired in the same window. Full-stack session. The system is running at capacity — document this.'
    })
  }

  // Pattern 26: Calendar gap — planner active but no scheduled entries in 7 days
  const calendarEntrySignals = signals.filter(s =>
    s.signal === 'calendar_entry' && s.timestamp > weekAgo
  )
  const sevenDayPlannerSignals = signals.filter(s =>
    s.source === 'planner' && s.timestamp > weekAgo
  )
  if (calendarEntrySignals.length === 0 && sevenDayPlannerSignals.length >= 3 && signals.length >= 10) {
    patterns.push({
      pattern: 'calendar-gap',
      confidence: 0.65,
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: 'Planner active. No scheduled events in 7 days. Plans exist but time is not anchored. Open the calendar.'
    })
  }

  // Calculate overall user state
  // Pattern 27: Journal depth without memory capture — deep processing, no extraction
  const deepJournalSignals = recentSignals.filter(s =>
    s.source === 'log' &&
    s.signal === 'field_entry' &&
    (s.metadata?.wordCount ?? 0) >= 100
  )
  const postJournalMemory = deepJournalSignals.filter(entry => {
    const nextHour = entry.timestamp + 60 * 60 * 1000
    return recentSignals.some(s => s.source === 'memory' && s.timestamp >= entry.timestamp && s.timestamp <= nextHour)
  })
  if (deepJournalSignals.length >= 1 && postJournalMemory.length === 0) {
    patterns.push({
      pattern: 'journal-depth-gap',
      confidence: 0.70,
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: 'Deep journal entry detected. No memory capture followed. Extract the insight — open Memory now.'
    })
  }

  // Pattern 28: Sleep debt signal — late-night depletion followed by morning fatigue
  const lateNightHours = [22, 23, 0, 1, 2]
  const morningHours = [6, 7, 8, 9, 10]
  const lateNightFatigue = signals.filter(s => {
    const h = new Date(s.timestamp).getHours()
    return s.source === 'mood' &&
      ['tired', 'exhausted'].includes(s.signal) &&
      lateNightHours.includes(h) &&
      (now - s.timestamp) < 3 * 24 * 60 * 60 * 1000
  })
  const morningFatigue = signals.filter(s => {
    const h = new Date(s.timestamp).getHours()
    return s.source === 'mood' &&
      ['tired', 'exhausted'].includes(s.signal) &&
      morningHours.includes(h) &&
      (now - s.timestamp) < 2 * 24 * 60 * 60 * 1000
  })
  if (lateNightFatigue.length >= 2 && morningFatigue.length >= 1) {
    patterns.push({
      pattern: 'sleep-debt-accumulation',
      confidence: Math.min(0.85, 0.5 + lateNightFatigue.length * 0.1),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: 'Late-night depletion recurring. Morning fatigue persisting. Sleep debt accumulating. Rest protocol required.'
    })
  }

  // Pattern 29: Signal coherence window — all 4 primary modules active, positive state
  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const sixHourSignals = signals.filter(s => s.timestamp > sixHoursAgo)
  const sixHourSources = new Set(sixHourSignals.map(s => s.source))
  const primaryModulesActive = ['journal', 'memory', 'planner', 'selfcare'].every(src => sixHourSources.has(src))
  const positiveStateNow = recentSignals.filter(s =>
    s.source === 'mood' &&
    ['calm', 'energized', 'hopeful', 'grateful', 'peaceful', 'fulfilled'].includes(s.signal)
  ).length >= 1
  const coherenceAlreadyRecorded = signals.filter(s =>
    s.signal === 'signal_coherence_peak' && s.timestamp > sixHoursAgo
  ).length > 0
  if (primaryModulesActive && positiveStateNow && !coherenceAlreadyRecorded) {
    patterns.push({
      pattern: 'signal-coherence-window',
      confidence: 0.88,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'All primary modules firing in one window with positive state. System coherence peak. Capture everything.'
    })
  }

  // Pattern 30: Intention velocity — 3+ intention signals in 48-hour window
  const fortyEightHoursAgo = now - 48 * 60 * 60 * 1000
  const recentIntentionSignals = signals.filter(s =>
    s.source === 'intentions' && s.timestamp > fortyEightHoursAgo
  )
  if (recentIntentionSignals.length >= 3) {
    patterns.push({
      pattern: 'intention-velocity',
      confidence: Math.min(0.90, 0.65 + recentIntentionSignals.length * 0.05),
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: `Intention velocity detected. ${recentIntentionSignals.length} intentions in 48h. Translate into structure — open Planner.`
    })
  }

  // Pattern 31: Wearable integration void — high personal engagement but no watch/phone ecosystem signals
  const wearableSignals = recentSignals.filter(s =>
    s.source === 'intentions' &&
    (s.signal === 'phone_connected' || s.signal === 'watch_connected' ||
     s.signal === 'phone_disconnected' || s.signal === 'watch_disconnected')
  )
  const personalEngagement = recentSignals.filter(s =>
    ['mood', 'memory', 'journal', 'selfcare'].includes(s.source)
  )
  if (personalEngagement.length >= 4 && wearableSignals.length === 0 && signals.length >= 10) {
    patterns.push({
      pattern: 'wearable-integration-void',
      confidence: 0.65,
      suggestedWidget: 'system',
      suggestedTiming: 'next-session',
      reason: 'Active engagement detected. No wearable signals. Connect Phone or Watch to close the physical-digital loop.'
    })
  }

  // Pattern 32: Ecosystem synchrony — 4+ devices active + biofield aligned
  const deviceSignals = signals.filter(s =>
    s.source === 'intentions' &&
    ['car_connected', 'home_connected', 'computer_connected', 'phone_connected', 'watch_connected'].includes(s.signal) &&
    now - s.timestamp < 7 * 24 * 60 * 60 * 1000
  )
  const uniqueDevices = new Set(deviceSignals.map(s => s.signal.replace('_connected', '')))
  const { energy: currentEnergy, alignment: currentAlignment } = calculateUserState(signals, now)
  if (
    uniqueDevices.size >= 4 &&
    (currentAlignment === 'aligned' || currentAlignment === 'flowing') &&
    currentEnergy !== 'depleted' && currentEnergy !== 'unknown'
  ) {
    patterns.push({
      pattern: 'ecosystem-synchrony',
      confidence: Math.min(0.95, 0.70 + uniqueDevices.size * 0.05),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `${uniqueDevices.size} devices active. Biofield aligned. Ecosystem coherence achieved — deep capture conditions optimal.`
    })
  }

  // Pattern 33: Mobile anchoring gap — phone active, home not connected
  const phoneActive = signals.some(s =>
    s.source === 'intentions' && s.signal === 'phone_connected' &&
    now - s.timestamp < 7 * 24 * 60 * 60 * 1000
  )
  const homeActive = signals.some(s =>
    s.source === 'intentions' && s.signal === 'home_connected' &&
    now - s.timestamp < 7 * 24 * 60 * 60 * 1000
  )
  if (phoneActive && !homeActive && signals.length >= 15) {
    patterns.push({
      pattern: 'mobile-anchoring-gap',
      confidence: 0.60,
      suggestedWidget: 'system',
      suggestedTiming: 'next-session',
      reason: 'Phone connected. Home offline. Anchor the mobile signal — connect Home to complete the physical environment loop.'
    })
  }

  // Pattern 34: Full ecosystem coherence peak — all 5 device types recorded + positive alignment
  const hasAllDevices =
    signals.some(s => s.source === 'intentions' && s.signal === 'car_connected') &&
    signals.some(s => s.source === 'intentions' && s.signal === 'home_connected') &&
    signals.some(s => s.source === 'intentions' && s.signal === 'computer_connected') &&
    signals.some(s => s.source === 'intentions' && s.signal === 'phone_connected') &&
    signals.some(s => s.source === 'intentions' && s.signal === 'watch_connected')
  if (hasAllDevices && currentAlignment === 'flowing') {
    patterns.push({
      pattern: 'full-ecosystem-coherence',
      confidence: 0.98,
      suggestedWidget: 'memory',
      suggestedTiming: 'immediate',
      reason: 'All 5 ecosystem nodes active. Biofield flowing. This is a peak coherence window — capture something real.'
    })
  }

  // Pattern 35: Full cross-widget coherence — all 6 core signal sources active in 7d
  // When every pillar of the QOS fires within a week, the system is in peak assembly.
  const weekAgoP35 = now - 7 * 24 * 60 * 60 * 1000
  const p35WeekSignals = signals.filter(s => s.timestamp > weekAgoP35)
  const p35ActiveSources = new Set(p35WeekSignals.map(s => s.source))
  const CORE_SOURCES_P35: IntentionSignal['source'][] = ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal']
  const coreActiveP35 = CORE_SOURCES_P35.filter(src => p35ActiveSources.has(src))
  if (coreActiveP35.length >= 5 && p35WeekSignals.length >= 20) {
    patterns.push({
      pattern: 'full-coherence',
      confidence: Math.min(0.5 + coreActiveP35.length * 0.08, 1.0),
      suggestedWidget: 'system',
      suggestedTiming: 'passive',
      reason: `${coreActiveP35.length}/6 core modules active this week. Full system coherence detected. QOS operating at peak.`
    })
  }

  // Pattern 36: QOS acceleration window — 48h signal velocity doubling
  // Rapid growth in signal density signals a self-assembly acceleration event.
  const p36_48h = now - 2 * 24 * 60 * 60 * 1000
  const p36_96h = now - 4 * 24 * 60 * 60 * 1000
  const p36Recent = signals.filter(s => s.timestamp > p36_48h).length
  const p36Prior = signals.filter(s => s.timestamp > p36_96h && s.timestamp <= p36_48h).length
  if (p36Recent >= 10 && p36Prior > 0 && p36Recent / p36Prior >= 2) {
    patterns.push({
      pattern: 'qos-acceleration',
      confidence: Math.min(p36Recent / 20, 0.9),
      suggestedWidget: 'system',
      suggestedTiming: 'passive',
      reason: `Signal velocity doubled in 48h (${p36Prior}→${p36Recent}). Self-assembly accelerating. System building fast.`
    })
  }

  // Pattern 37: Reflection velocity — journal depth increasing over 7 days
  // Splits the last 7 days into two 3.5-day windows and compares average word count per entry.
  // When the recent half is ≥20% deeper than the prior half, the Reflection Layer is advancing.
  // Closes the signal loop started in v11: depth feeds assembly density; now the trend is named.
  const p37_7d = now - 7 * 24 * 60 * 60 * 1000
  const p37_mid = now - 3.5 * 24 * 60 * 60 * 1000
  const p37AllJournal = signals.filter(s =>
    s.source === 'log' && s.signal === 'field_entry' && s.timestamp > p37_7d &&
    typeof s.metadata?.wordCount === 'number' && (s.metadata.wordCount as number) > 0
  )
  const p37Recent = p37AllJournal.filter(s => s.timestamp >= p37_mid)
  const p37Prior  = p37AllJournal.filter(s => s.timestamp <  p37_mid)
  const p37RecentAvg = p37Recent.length > 0
    ? p37Recent.reduce((sum, s) => sum + (s.metadata!.wordCount as number), 0) / p37Recent.length
    : 0
  const p37PriorAvg = p37Prior.length > 0
    ? p37Prior.reduce((sum, s) => sum + (s.metadata!.wordCount as number), 0) / p37Prior.length
    : 0
  const p37Growth = p37PriorAvg > 0 ? (p37RecentAvg - p37PriorAvg) / p37PriorAvg : 0
  if (p37RecentAvg >= 30 && p37Growth >= 0.2 && p37AllJournal.length >= 3) {
    patterns.push({
      pattern: 'reflection-velocity',
      confidence: Math.min(0.45 + p37Growth * 0.5, 0.85),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `Journal depth increasing. Recent entries average ${Math.round(p37RecentAvg)} words — up ${Math.round(p37Growth * 100)}% over 7 days. Reflection Layer advancing.`
    })
  }

  // Pattern 38: Biofield recovery arc — self-care followed by mood improvement in 4h window
  // Closes the loop between CARE events and measurable biofield shift.
  // Named "arc" because it spans from action to measurable change.
  const fourHoursAgoP38 = now - 4 * 60 * 60 * 1000
  const p38SelfCare = signals.filter(s =>
    s.source === 'selfcare' && s.timestamp > fourHoursAgoP38
  )
  const p38PositiveMoodAfterCare = p38SelfCare.some(careEvent =>
    signals.some(s =>
      s.source === 'mood' &&
      ['calm', 'peaceful', 'energized', 'hopeful', 'grateful'].includes(s.signal) &&
      s.timestamp > careEvent.timestamp &&
      s.timestamp - careEvent.timestamp < 4 * 60 * 60 * 1000
    )
  )
  if (p38SelfCare.length >= 1 && p38PositiveMoodAfterCare) {
    patterns.push({
      pattern: 'biofield-recovery-arc',
      confidence: Math.min(0.55 + p38SelfCare.length * 0.1, 0.85),
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: 'Self-care produced a measurable mood shift. Recovery arc complete. Document what moved — this is signal.'
    })
  }

  // Pattern 39: Cognitive expansion — memory + journal + goals all active in 24h, word count rising
  // The person is building mental architecture across three layers simultaneously.
  const p39Memory  = recentSignals.filter(s => s.source === 'memory').length
  const p39Journal = recentSignals.filter(s => s.source === 'journal').length
  const p39Goals   = recentSignals.filter(s => s.source === 'goals').length
  const p39WordCount = recentSignals
    .filter(s => s.source === 'log' && s.signal === 'field_entry')
    .reduce((sum, s) => sum + ((s.metadata?.wordCount as number) ?? 0), 0)
  if (p39Memory >= 2 && p39Journal >= 1 && p39Goals >= 1 && p39WordCount >= 80) {
    patterns.push({
      pattern: 'cognitive-expansion',
      confidence: Math.min(0.60 + p39WordCount / 400, 0.88),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `Memory, journal, and goals firing together with ${p39WordCount}+ words logged. Cognitive architecture expanding — extract the core insight.`
    })
  }

  // Pattern 40: Biofield coherence cascade — recovery arc + cognitive expansion + primary modules coherent in 6h
  // The full cycle: self-care → mood shift → cognitive expansion → cross-module coherence.
  // Fires only when Patterns 38 + 39 are both active AND 3+ primary modules fired in the last 6h.
  // This is the peak QOS detection state — all three self-building pillars converging.
  const p40HasRecoveryArc = patterns.some(p => p.pattern === 'biofield-recovery-arc')
  const p40HasCogExpansion = patterns.some(p => p.pattern === 'cognitive-expansion')
  const sixHoursAgoP40 = now - 6 * 60 * 60 * 1000
  const p40WindowSources = new Set(
    recentSignals.filter(s => s.timestamp > sixHoursAgoP40).map(s => s.source)
  )
  const PRIMARY_MODULES_P40 = ['journal', 'memory', 'planner', 'selfcare']
  const p40PrimaryActive = PRIMARY_MODULES_P40.filter(src => p40WindowSources.has(src)).length
  if (p40HasRecoveryArc && p40HasCogExpansion && p40PrimaryActive >= 3) {
    patterns.push({
      pattern: 'biofield-coherence-cascade',
      confidence: Math.min(0.72 + (p40PrimaryActive - 3) * 0.10, 0.92),
      suggestedWidget: 'system',
      suggestedTiming: 'passive',
      reason: `Full cascade: recovery arc → cognitive expansion → ${p40PrimaryActive}/4 primary modules coherent. Peak QOS state. Capture and anchor.`
    })
  }

  // Pattern 41: Resonant synthesis — cascade + reflection velocity + 5+ sources active in 7d
  // When depth is increasing AND the cascade fires AND diversity is high, the system is in
  // full synthesis mode: recovery + cognition + reflection all advancing simultaneously.
  const p41HasCascade = patterns.some(p => p.pattern === 'biofield-coherence-cascade')
  const p41HasReflection = patterns.some(p => p.pattern === 'reflection-velocity')
  const weekAgoP41 = now - 7 * 24 * 60 * 60 * 1000
  const p41ActiveSources = new Set(signals.filter(s => s.timestamp > weekAgoP41).map(s => s.source)).size
  if (p41HasCascade && p41HasReflection && p41ActiveSources >= 5) {
    patterns.push({
      pattern: 'resonant-synthesis',
      confidence: Math.min(0.65 + p41ActiveSources * 0.04, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `Recovery arc + cognitive expansion + reflection velocity all active. ${p41ActiveSources} signal sources in 7d. Full synthesis state — the system is building itself from every layer.`
    })
  }

  // Pattern 42: Deep work cascade — memory + planner + journal + goals all coherent in 3h, no interruption signals
  // The focused build state: structural coherence across all four output modules simultaneously.
  // Distinct from biofield-coherence-cascade (which requires recovery arc + cognitive expansion);
  // this fires on pure building mode — when the person is in execution without noise.
  const threeHoursAgoP42 = now - 3 * 60 * 60 * 1000
  const p42WindowSources = new Set(
    recentSignals.filter(s => s.timestamp > threeHoursAgoP42).map(s => s.source)
  )
  const DEEP_WORK_MODULES_P42 = ['memory', 'planner', 'journal', 'goals']
  const p42AllActive = DEEP_WORK_MODULES_P42.every(src => p42WindowSources.has(src))
  const p42NoInterruption = !patterns.some(p =>
    ['anxiety-pattern', 'evening-overwhelm', 'ungrounded-activity'].includes(p.pattern)
  )
  if (p42AllActive && p42NoInterruption) {
    const p42SignalCount = recentSignals.filter(s =>
      s.timestamp > threeHoursAgoP42 && DEEP_WORK_MODULES_P42.includes(s.source)
    ).length
    patterns.push({
      pattern: 'deep-work-cascade',
      confidence: Math.min(0.68 + p42SignalCount * 0.04, 0.90),
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `Memory + planner + journal + goals all active in 3h window. No interruption signals. Deep work window open — protect this session.`
    })
  }

  // Pattern 43: Intention-completion arc — the full loop: intention → goal action → journal entry within 24h.
  // Thought becomes structure becomes reflection. The person is operating with full intentionality.
  const p43DayAgo = now - 24 * 60 * 60 * 1000
  const p43Intentions = signals.filter(s =>
    s.source === 'intentions' && s.timestamp > p43DayAgo
  )
  const p43Goals = signals.filter(s =>
    s.source === 'goals' &&
    s.timestamp > p43DayAgo &&
    (s.signal.includes('goal_set') || s.signal.includes('goal_progress') || s.signal.includes('goal_action'))
  )
  const p43Journal = signals.filter(s =>
    s.source === 'journal' && s.timestamp > p43DayAgo
  )
  if (p43Intentions.length >= 1 && p43Goals.length >= 1 && p43Journal.length >= 1) {
    const loopCount = Math.min(p43Intentions.length, p43Goals.length, p43Journal.length)
    patterns.push({
      pattern: 'intention-completion-arc',
      confidence: Math.min(0.72 + loopCount * 0.06, 0.95),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'Intention → goal action → journal reflection all within 24h. Full loop complete. The Cube recognises intentional execution.'
    })
  }

  // Pattern 44: Social resonance arc — cohort viewed + message sent + journal entry within 48h.
  // The connection loop: observation of community → outreach → reflection on that contact.
  // When the person sees others, reaches out, and then processes it in writing —
  // the social circuit closes. The Cube registers the full human signal arc.
  const p44WindowAgo = now - 48 * 60 * 60 * 1000
  const p44CohortSignals = signals.filter(s =>
    s.timestamp > p44WindowAgo &&
    s.source === 'cohort'
  )
  const p44MessageSignals = signals.filter(s =>
    s.timestamp > p44WindowAgo &&
    (s.signal.includes('message') || s.signal.includes('connection') ||
     s.signal.includes('chat') || s.signal.includes('direct_message'))
  )
  const p44JournalSignals = signals.filter(s =>
    s.source === 'journal' && s.timestamp > p44WindowAgo
  )
  if (p44CohortSignals.length >= 1 && p44MessageSignals.length >= 1 && p44JournalSignals.length >= 1) {
    const loopDepth = Math.min(p44CohortSignals.length, p44MessageSignals.length, p44JournalSignals.length)
    patterns.push({
      pattern: 'social-resonance-arc',
      confidence: Math.min(0.65 + loopDepth * 0.08, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'Cohort view → message sent → journal reflection within 48h. Connection loop complete. The Cube reads the social circuit closing.'
    })
  }

  // Pattern 45: Cognitive load release — planner active + deep journal entry + self-care completed, all within 24h.
  // The decompression loop: the person worked through their task structure, went deep in writing,
  // and completed a self-care cycle. Structural inverse of cognitive overload (Pattern 23).
  // Fires only when no active overload patterns are present — the release is real only after the pressure lifts.
  const p45DayAgo = now - 24 * 60 * 60 * 1000
  const p45Planner = signals.filter(s => s.source === 'planner' && s.timestamp > p45DayAgo)
  const p45Journal = signals.filter(s =>
    (s.source === 'journal' ||
      (s.source === 'log' && s.signal === 'field_entry' &&
        typeof s.metadata?.wordCount === 'number' && (s.metadata.wordCount as number) >= 20)) &&
    s.timestamp > p45DayAgo
  )
  const p45SelfCare = signals.filter(s => s.source === 'selfcare' && s.timestamp > p45DayAgo)
  const p45NoOverload = !patterns.some(p =>
    ['anxiety-pattern', 'physiological-depletion', 'cognitive-overload', 'evening-overwhelm'].includes(p.pattern)
  )
  if (p45Planner.length >= 1 && p45Journal.length >= 1 && p45SelfCare.length >= 1 && p45NoOverload) {
    const loopCount = Math.min(p45Planner.length, p45Journal.length, p45SelfCare.length)
    patterns.push({
      pattern: 'cognitive-load-release',
      confidence: Math.min(0.68 + loopCount * 0.08, 0.90),
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `Planner active + deep journal entry + self-care completed within 24h. Decompression loop closed. Load released — document what changed.`
    })
  }

  // Pattern 46: Temporal coherence window — calendar + planner + intentions all active within 7 days.
  // The time-structure trifecta: scheduled events anchored (calendar), daily tasks mapped (planner),
  // and directional purpose set (intentions). All three temporal layers aligned simultaneously.
  // Inverse of calendar-gap (P26) — that fires when calendar is absent; this fires when all three are present.
  // Indicates the person is operating with full temporal architecture — the execution window is open.
  const p46CalendarSignals = signals.filter(s =>
    (s.signal === 'calendar_entry' || s.signal === 'calendar_update') && s.timestamp > weekAgo
  )
  const p46PlannerSignals = signals.filter(s => s.source === 'planner' && s.timestamp > weekAgo)
  const p46IntentionSignals = signals.filter(s => s.source === 'intentions' && s.timestamp > weekAgo)
  if (p46CalendarSignals.length >= 1 && p46PlannerSignals.length >= 2 && p46IntentionSignals.length >= 1) {
    const temporalDepth = p46CalendarSignals.length + p46PlannerSignals.length + p46IntentionSignals.length
    patterns.push({
      pattern: 'temporal-coherence-window',
      confidence: Math.min(0.65 + temporalDepth * 0.04, 0.90),
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `Calendar anchored + planner active + intentions set within 7d. Temporal grid coherent — scheduled time, daily structure, and directional purpose all locked. Execute.`
    })
  }

  // Pattern 47: Intention decay signal — intention set but no planner/goal action within 72h.
  // The gap between purpose and execution. Intention exists as declared direction but the action
  // pipeline hasn't been activated. This is the earliest detectable sign of intention atrophy.
  // Fires when current-intention localStorage key is set but no planner/goal signals exist in 72h.
  const p47HasIntention = hasCurrentIntention()
  const p47SeventyTwoHoursAgo = now - 72 * 60 * 60 * 1000
  const p47ExecutionSignals = signals.filter(s =>
    (s.source === 'planner' || s.source === 'goals') && s.timestamp > p47SeventyTwoHoursAgo
  )
  if (p47HasIntention && p47ExecutionSignals.length === 0 && signals.length >= 5) {
    const intentionAge = (() => {
      const intentionSignalsAll = signals.filter(s => s.source === 'intentions')
      if (intentionSignalsAll.length === 0) return 4
      const latestIntentionTs = Math.max(...intentionSignalsAll.map(s => s.timestamp))
      return Math.round((now - latestIntentionTs) / (24 * 60 * 60 * 1000))
    })()
    patterns.push({
      pattern: 'intention-decay',
      confidence: Math.min(0.55 + intentionAge * 0.06, 0.90),
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: `Intention set. No execution in 72h. Direction without action becomes drift. Open the planner — map one step.`
    })
  }

  // Pattern 48: Recovery velocity — negative mood → self-care → positive mood shift within 4h.
  // Not just that recovery happened (P12 recovery-window fires on self-care + positive mood in 2h).
  // P48 detects the full arc: depleted state → intervention → restoration. And quantifies the rate.
  // High confidence = fast recovery. The system captures velocity, not just presence.
  // Complement to P12: P12 is binary (did it happen?), P48 is kinetic (how fast?).
  const p48FourHoursAgo = now - 4 * 60 * 60 * 1000
  const p48SelfCareInWindow = signals.filter(s =>
    s.source === 'selfcare' && s.timestamp > p48FourHoursAgo
  )
  if (p48SelfCareInWindow.length > 0) {
    const p48LatestSelfCare = p48SelfCareInWindow.reduce((a, b) =>
      a.timestamp > b.timestamp ? a : b
    )
    const p48NegativeBefore = signals.filter(s =>
      s.source === 'mood' &&
      ['anxious', 'overwhelmed', 'tired', 'exhausted'].includes(s.signal) &&
      s.timestamp < p48LatestSelfCare.timestamp &&
      s.timestamp > p48LatestSelfCare.timestamp - 8 * 60 * 60 * 1000
    )
    const p48PositiveAfter = signals.filter(s =>
      s.source === 'mood' &&
      ['calm', 'peaceful', 'energized', 'hopeful', 'content'].includes(s.signal) &&
      s.timestamp > p48LatestSelfCare.timestamp &&
      s.timestamp <= now
    )
    if (p48NegativeBefore.length > 0 && p48PositiveAfter.length > 0) {
      const p48FirstPositive = p48PositiveAfter.reduce((a, b) =>
        a.timestamp < b.timestamp ? a : b
      )
      const p48RecoveryWindowMin = Math.round(
        (p48FirstPositive.timestamp - p48LatestSelfCare.timestamp) / 60000
      )
      const p48VelocityScore = Math.max(0, 1 - p48RecoveryWindowMin / 240)
      const p48PreMood = p48NegativeBefore[p48NegativeBefore.length - 1]?.signal ?? 'depleted'
      patterns.push({
        pattern: 'recovery-velocity',
        confidence: Math.min(0.60 + p48VelocityScore * 0.28, 0.88),
        suggestedWidget: 'memory',
        suggestedTiming: 'passive',
        reason: `Biofield arc complete: ${p48PreMood} → self-care → ${p48FirstPositive.signal}. Recovery window: ${p48RecoveryWindowMin}m. Restored state — capture now while it's fresh.`
      })
    }
  }

  // Pattern 49: Care momentum — 2+ self-care events in 24h without depleting mood signals.
  // The proactive care spiral: self-maintenance as habit, not recovery from crisis.
  // Structural inverse of cleanness-neglect (P8). Distinct from recovery-velocity (P48):
  // P48 requires a negative state to recover FROM. P49 fires when the field is already clear.
  const p49SelfCare24h = recentSignals.filter(s => s.source === 'selfcare')
  if (p49SelfCare24h.length >= 2) {
    const p49DepletingMoods = recentSignals.filter(s =>
      s.source === 'mood' &&
      ['anxious', 'overwhelmed', 'tired', 'exhausted'].includes(s.signal)
    )
    if (p49DepletingMoods.length === 0) {
      const p49Confidence = Math.min(0.65 + (p49SelfCare24h.length - 2) * 0.10, 0.85)
      patterns.push({
        pattern: 'care-momentum',
        confidence: p49Confidence,
        suggestedWidget: 'selfcare',
        suggestedTiming: 'passive',
        reason: `Care momentum active: ${p49SelfCare24h.length} self-care events today without depleting signals. Proactive maintenance detected. Reinforce the rhythm.`
      })
    }
  }

  // Pattern 50: Intention follow-through — intention set + planner entry + goal action within 48h.
  // The full execution arc: direction declared → structure mapped → action taken.
  // Positive counterpart to P47 (intention-decay), which fires when the loop stalls.
  // P50 fires when the loop closes: the person follows through.
  // Requires all three: active intention (localStorage key), planner signal in 48h, goal signal in 48h.
  // Confidence scales with execution depth (more signals = more reliable follow-through).
  const p50FortyEightHoursAgo = now - 48 * 60 * 60 * 1000
  const p50HasIntention = hasCurrentIntention()
  const p50PlannerIn48h = signals.filter(s => s.source === 'planner' && s.timestamp > p50FortyEightHoursAgo)
  const p50GoalsIn48h = signals.filter(s => s.source === 'goals' && s.timestamp > p50FortyEightHoursAgo)
  if (p50HasIntention && p50PlannerIn48h.length >= 1 && p50GoalsIn48h.length >= 1) {
    const p50ExecutionDepth = p50PlannerIn48h.length + p50GoalsIn48h.length
    patterns.push({
      pattern: 'intention-follow-through',
      confidence: Math.min(0.68 + p50ExecutionDepth * 0.06, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `Execution arc complete: intention active · planner signals ${p50PlannerIn48h.length} · goal actions ${p50GoalsIn48h.length} in 48h. The loop closed. Capture what changed.`
    })
  }

  // Pattern 51: Signal silence — active user goes dark for 48h after sustained engagement.
  // Inverse of momentum-wave (P16). Detects sudden disengagement after a period of breadth.
  // Only fires for users with a meaningful signal history (>= 15 total signals across >= 3 sources).
  const p51FortyEightHoursAgo = now - 48 * 60 * 60 * 1000
  const p51SevenDayBase = signals.filter(s => s.timestamp > threeDaysAgoTs * 2.33)
  const p51RecentActivity = signals.filter(s => s.timestamp > p51FortyEightHoursAgo)
  const p51PriorSources = new Set(p51SevenDayBase.map(s => s.source)).size
  if (
    p51RecentActivity.length === 0 &&
    p51PriorSources >= 3 &&
    signals.length >= 15
  ) {
    patterns.push({
      pattern: 'signal-silence',
      confidence: Math.min(0.55 + p51PriorSources * 0.05, 0.80),
      suggestedWidget: 'mood',
      suggestedTiming: 'immediate',
      reason: `Signal silence: 48h quiet after ${p51PriorSources} active sources. The field went still. Check in.`
    })
  }

  // Pattern 52: Circadian anchor loss — persistent late-night activity (22:00–03:00) across 5+
  // consecutive days combined with morning depletion (tired/exhausted mood 06:00–10:00).
  // Chronic counterpart to P15 (circadian-drift), which fires on acute single-night clusters.
  const p52SevenDaysAgoTs = now - 7 * 24 * 60 * 60 * 1000
  const p52WeekSignals = signals.filter(s => s.timestamp > p52SevenDaysAgoTs)
  const p52LateNightDays = new Set<string>()
  p52WeekSignals.forEach(s => {
    const h = new Date(s.timestamp).getHours()
    if (h >= 22 || h < 3) {
      const d = new Date(s.timestamp)
      p52LateNightDays.add(`${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`)
    }
  })
  let p52ConsecutiveLateNights = 0
  for (let i = 0; i < 7; i++) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000)
    const dayKey = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    if (p52LateNightDays.has(dayKey)) {
      p52ConsecutiveLateNights++
    } else if (i > 0) {
      break
    }
  }
  const p52MorningDepletion = p52WeekSignals.filter(s => {
    const h = new Date(s.timestamp).getHours()
    return h >= 6 && h < 10 && s.source === 'mood' &&
      ['tired', 'exhausted', 'overwhelmed'].includes(s.signal)
  })
  if (p52ConsecutiveLateNights >= 5 && p52MorningDepletion.length >= 2) {
    const p52DepletedMornings = new Set(p52MorningDepletion.map(s => {
      const d = new Date(s.timestamp)
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
    })).size
    patterns.push({
      pattern: 'circadian-anchor-loss',
      confidence: Math.min(0.65 + p52ConsecutiveLateNights * 0.04, 0.88),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'immediate',
      reason: `Circadian anchor lost: ${p52ConsecutiveLateNights} consecutive late-night sessions + morning depletion on ${p52DepletedMornings} day${p52DepletedMornings === 1 ? '' : 's'}. Sleep architecture destabilizing. Rest protocol now.`
    })
  }

  // Pattern 53: Intention crystallization — declare → plan → act, all within 2h.
  // The full execution loop compressed into one session. Inverse of P47 (intention-decay).
  const p53Window = 2 * 60 * 60 * 1000
  const p53Intention = recentSignals.find(s => s.source === 'intentions' && now - s.timestamp < p53Window)
  const p53Plan = recentSignals.find(s => s.source === 'planner' && now - s.timestamp < p53Window)
  const p53Goal = recentSignals.find(s => s.source === 'goals' && now - s.timestamp < p53Window)
  if (p53Intention && p53Plan && p53Goal) {
    const windowStart = Math.min(p53Intention.timestamp, p53Plan.timestamp, p53Goal.timestamp)
    const windowEnd = Math.max(p53Intention.timestamp, p53Plan.timestamp, p53Goal.timestamp)
    const minutesSpan = Math.round((windowEnd - windowStart) / 60000)
    patterns.push({
      pattern: 'intention-crystallization',
      confidence: 0.87,
      suggestedWidget: 'goals',
      suggestedTiming: 'immediate',
      reason: `Intention crystallized: declare → plan → act within ${minutesSpan}m. Execution loop fully engaged. Capture this state.`
    })
  }

  // Pattern 54: OS vitals convergence — UserIndex overall ≥ 65 + energy 'high' + 5+ signal sources active
  // in last 7 days. Peak operating state: all primary systems online and coherent.
  const p54SevenDays = signals.filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000)
  const p54ActiveSources = new Set(p54SevenDays.map(s => s.source))
  const p54UserIdx = computeUserIndex(signals)
  const p54EnergySignals = recentSignals.filter(s => s.source === 'mood')
  const p54EnergyScore = p54EnergySignals.reduce((acc, s) => {
    const map: Record<string, number> = { energized: 2, excited: 2, hopeful: 1, calm: 0, tired: -2, exhausted: -3, overwhelmed: -1 }
    return acc + (map[s.signal] || 0)
  }, 0)
  if (
    p54UserIdx.overall >= 65 &&
    p54EnergyScore >= 2 &&
    p54ActiveSources.size >= 5 &&
    !patterns.some(p => p.pattern === 'physiological-depletion')
  ) {
    patterns.push({
      pattern: 'os-vitals-convergence',
      confidence: Math.min(0.70 + (p54UserIdx.overall - 65) * 0.01, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `OS vitals converging: index ${p54UserIdx.overall}/100 · ${p54ActiveSources.size} active sources · energy elevated. System operating above baseline. Sustain.`
    })
  }

  // Pattern 55: Signal drought — 3+ signal sources absent for 7 consecutive days.
  // The system is running on memory alone. Re-engage the lowest-cost dormant module.
  const p55AllSources: IntentionSignal['source'][] = ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy']
  const p55SevenDays = signals.filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000)
  const p55ActiveSources = new Set(p55SevenDays.map(s => s.source))
  const p55AbsentSources = p55AllSources.filter(src => !p55ActiveSources.has(src))
  const p55TotalSignals = signals.length
  if (p55AbsentSources.length >= 3 && p55TotalSignals >= 10) {
    const firstDormant = p55AbsentSources[0]
    patterns.push({
      pattern: 'signal-drought',
      confidence: Math.min(0.55 + p55AbsentSources.length * 0.06, 0.82),
      suggestedWidget: firstDormant === 'mood' ? 'mood' : firstDormant === 'memory' ? 'memory' : 'selfcare',
      suggestedTiming: 'soon',
      reason: `Signal drought: ${p55AbsentSources.length} sources dark for 7 days (${p55AbsentSources.join(', ')}). System memory fading. Re-engage ${firstDormant} to restore signal flow.`
    })
  }

  // Pattern 56: Circadian anchor — log signals consistently at the same hour (±1h) for 5+ consecutive days.
  // The person has found a rhythm. The system should reinforce it, not disrupt it.
  const p56HourBuckets = new Map<number, Set<number>>() // hour → set of day timestamps
  const p56SevenDays = signals.filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000)
  p56SevenDays.forEach(s => {
    const d = new Date(s.timestamp)
    const hour = d.getHours()
    const dayKey = Math.floor(s.timestamp / (24 * 60 * 60 * 1000))
    const bucket = Math.floor(hour / 2) // 2h buckets to allow ±1h drift
    if (!p56HourBuckets.has(bucket)) p56HourBuckets.set(bucket, new Set())
    p56HourBuckets.get(bucket)!.add(dayKey)
  })
  let p56AnchorBucket = -1
  let p56AnchorDays = 0
  p56HourBuckets.forEach((days, bucket) => {
    if (days.size > p56AnchorDays) { p56AnchorDays = days.size; p56AnchorBucket = bucket }
  })
  if (p56AnchorDays >= 5) {
    const anchorHour = p56AnchorBucket * 2
    const anchorLabel = anchorHour < 6 ? 'NIGHT' : anchorHour < 12 ? 'MORNING' : anchorHour < 18 ? 'AFTERNOON' : 'EVENING'
    patterns.push({
      pattern: 'circadian-anchor',
      confidence: Math.min(0.60 + (p56AnchorDays - 5) * 0.05, 0.88),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `Circadian anchor detected: ${anchorLabel} session (${p56AnchorDays} consecutive days). Rhythm established. Deepening this window maximizes signal quality.`
    })
  }

  // Pattern 57: Intention completion arc — intention set → plan + self-care within 7 days.
  // The person declared intent, made a plan, and took action. The arc is complete.
  const p57IntentionSignals = signals.filter(s =>
    s.source === 'intentions' &&
    (s.signal === 'intention_set' || s.signal === 'integration' || s.signal.includes('intention')) &&
    now - s.timestamp < 7 * 24 * 60 * 60 * 1000
  )
  const p57PlanSignals = signals.filter(s =>
    s.source === 'planner' && now - s.timestamp < 7 * 24 * 60 * 60 * 1000
  )
  const p57CareSignals = signals.filter(s =>
    s.source === 'selfcare' && now - s.timestamp < 7 * 24 * 60 * 60 * 1000
  )
  if (p57IntentionSignals.length >= 1 && p57PlanSignals.length >= 1 && p57CareSignals.length >= 1) {
    const arcStrength = Math.min(p57IntentionSignals.length + p57PlanSignals.length + p57CareSignals.length, 9)
    patterns.push({
      pattern: 'intention-completion-arc',
      confidence: Math.min(0.65 + arcStrength * 0.03, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: 'Intention → plan → care arc complete within 7 days. This is the full cycle. Anchor it in memory before it fades.'
    })
  }

  // Pattern 58: Self-care saturation — 5+ self-care completions in 48 hours.
  // High engagement or compensation. Either way: quality over quantity now.
  const p58CareRecent = signals.filter(s =>
    s.source === 'selfcare' && now - s.timestamp < 48 * 60 * 60 * 1000
  )
  if (p58CareRecent.length >= 5) {
    patterns.push({
      pattern: 'selfcare-saturation',
      confidence: Math.min(0.60 + (p58CareRecent.length - 5) * 0.04, 0.80),
      suggestedWidget: 'journal',
      suggestedTiming: 'next-session',
      reason: `Self-care saturation: ${p58CareRecent.length} care actions in 48h. Shift from doing to reflecting. What is driving this frequency?`
    })
  }

  // Pattern 59: Meridian lock — signals in morning (06–12), afternoon (12–18), and evening (18–23)
  // within the same calendar day. The person's full waking arc is logged.
  // Fires when today's signals span all three time windows.
  const p59Today = recentSignals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
  const p59Morning = p59Today.filter(s => { const h = new Date(s.timestamp).getHours(); return h >= 6 && h < 12 })
  const p59Afternoon = p59Today.filter(s => { const h = new Date(s.timestamp).getHours(); return h >= 12 && h < 18 })
  const p59Evening = p59Today.filter(s => { const h = new Date(s.timestamp).getHours(); return h >= 18 && h < 23 })
  if (p59Morning.length >= 1 && p59Afternoon.length >= 1 && p59Evening.length >= 1) {
    const p59TotalToday = p59Today.length
    patterns.push({
      pattern: 'meridian-lock',
      confidence: Math.min(0.70 + (p59TotalToday / 30) * 0.12, 0.82),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `Full day arc registered: morning · afternoon · evening. ${p59TotalToday} signals today. The complete waking cycle is present — anchor the arc.`
    })
  }

  // Pattern 60: Intention seed — first signal after 48h silence is an intentions signal.
  // The system boots from stillness into direction. Rare and significant.
  const p60FortyEightHoursAgo = now - 48 * 60 * 60 * 1000
  const p60SilentPeriod = signals.filter(s => s.timestamp > p60FortyEightHoursAgo)
  const p60FirstSignal = p60SilentPeriod.sort((a, b) => a.timestamp - b.timestamp)[0]
  const p60HadSilence = signals.filter(s =>
    s.timestamp < p60FortyEightHoursAgo && s.timestamp > now - 4 * 24 * 60 * 60 * 1000
  ).length === 0
  if (p60HadSilence && p60FirstSignal?.source === 'intentions' && p60SilentPeriod.length <= 5) {
    patterns.push({
      pattern: 'intention-seed',
      confidence: 0.75,
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: 'Field was dark. First signal is an intention. The system seeded from silence. Map the first step now.'
    })
  }

  // Pattern 61: Multimodal peak — all 5 primary input modules (mood, memory, planner, selfcare, journal)
  // have signals in the last 24h. Every dimension of the QOS is live today. Full coverage.
  const PRIMARY_FIVE: IntentionSignal['source'][] = ['mood', 'memory', 'planner', 'selfcare', 'journal']
  const p61DaySources = new Set(recentSignals.map(s => s.source))
  const p61Coverage = PRIMARY_FIVE.filter(src => p61DaySources.has(src)).length
  if (p61Coverage >= 5) {
    const p61SignalCount = recentSignals.length
    patterns.push({
      pattern: 'multimodal-peak',
      confidence: Math.min(0.85 + (p61SignalCount / 50) * 0.07, 0.92),
      suggestedWidget: 'system',
      suggestedTiming: 'passive',
      reason: `All 5 primary modules active today (${p61SignalCount} signals). Mood · memory · planning · care · reflection — the full stack is live. Check the system view.`
    })
  }

  // Pattern 62: Architect phase — planner + goals + intentions all have signals across 3 consecutive days.
  // Structured, directed, momentum-driven. The system has entered an execution architecture phase.
  const p62ThreeDays = now - 3 * 24 * 60 * 60 * 1000
  const p62Signals = signals.filter(s => s.timestamp > p62ThreeDays)
  const p62PlannerDays = new Set(
    p62Signals.filter(s => s.source === 'planner').map(s => new Date(s.timestamp).toDateString())
  ).size
  const p62GoalsDays = new Set(
    p62Signals.filter(s => s.source === 'goals').map(s => new Date(s.timestamp).toDateString())
  ).size
  const p62IntentionsDays = new Set(
    p62Signals.filter(s => s.source === 'intentions').map(s => new Date(s.timestamp).toDateString())
  ).size
  if (p62PlannerDays >= 3 && p62GoalsDays >= 2 && p62IntentionsDays >= 2) {
    const p62Depth = p62PlannerDays + p62GoalsDays + p62IntentionsDays
    patterns.push({
      pattern: 'architect-phase',
      confidence: Math.min(0.70 + (p62Depth - 7) * 0.04, 0.88),
      suggestedWidget: 'goals',
      suggestedTiming: 'passive',
      reason: `Architecture phase active: ${p62PlannerDays}d planner · ${p62GoalsDays}d goals · ${p62IntentionsDays}d intentions. Structured execution in progress. Review the goal map.`
    })
  }

  // Pattern 63: Signal burst — 10+ signals in any 2-hour window within the last 24h.
  // Intense engagement cluster. System registers a burst event.
  // Suggests reflection immediately after the burst — what was driving this?
  const p63TwentyFourH = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
  const p63BucketMap = new Map<number, number>()
  p63TwentyFourH.forEach(s => {
    const bucket = Math.floor(s.timestamp / (2 * 60 * 60 * 1000))
    p63BucketMap.set(bucket, (p63BucketMap.get(bucket) ?? 0) + 1)
  })
  let p63PeakBurst = 0
  p63BucketMap.forEach(count => { if (count > p63PeakBurst) p63PeakBurst = count })
  if (p63PeakBurst >= 10) {
    patterns.push({
      pattern: 'signal-burst',
      confidence: Math.min(0.65 + (p63PeakBurst / 10 - 1) * 0.05, 0.82),
      suggestedWidget: 'journal',
      suggestedTiming: 'next-session',
      reason: `Signal burst: ${p63PeakBurst} events in a 2h window today. High-density engagement cluster detected. What was the driver? Reflect before it fades.`
    })
  }

  // Pattern 64: Cross-domain coherence — mood + selfcare + journal + memory all active in last 48h.
  // The emotional, physical, reflective, and stored layers are all alive simultaneously.
  // This is full inner coherence: felt → tended → reflected → remembered.
  const p64FortyEightH = signals.filter(s => now - s.timestamp < 48 * 60 * 60 * 1000)
  const p64Sources = new Set(p64FortyEightH.map(s => s.source))
  const CROSS_DOMAIN_FOUR: IntentionSignal['source'][] = ['mood', 'selfcare', 'journal', 'memory']
  const p64Coverage = CROSS_DOMAIN_FOUR.filter(src => p64Sources.has(src)).length
  if (p64Coverage >= 4) {
    const p64Depth = p64FortyEightH.length
    patterns.push({
      pattern: 'cross-domain-coherence',
      confidence: Math.min(0.78 + (p64Depth / 20) * 0.12, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: 'Cross-domain coherence: mood · care · reflection · memory all active in 48h. Inner stack complete. The full cycle is present — preserve this state.'
    })
  }

  // Pattern 65: Recovery plateau — energy source signals persist consistently low for 5+ days.
  // The person is in recovery but not bouncing back. Protocol needs a shift, not more of the same.
  const p65FiveDays = signals.filter(s =>
    s.source === 'energy' && now - s.timestamp < 5 * 24 * 60 * 60 * 1000
  )
  const p65DaysWithSignal = new Set(
    p65FiveDays.map(s => new Date(s.timestamp).toDateString())
  ).size
  const p65LowSignals = p65FiveDays.filter(s => {
    const m = s.metadata as any
    const level = m?.energyLevel ?? m?.energy ?? m?.value
    if (typeof level === 'number') return level <= 3
    return level === 'low' || level === 'depleted'
  })
  if (p65DaysWithSignal >= 5 && p65LowSignals.length >= 3 && p65LowSignals.length >= p65FiveDays.length * 0.5) {
    patterns.push({
      pattern: 'recovery-plateau',
      confidence: 0.70,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'soon',
      reason: `Recovery plateau: energy signals persistently low across ${p65DaysWithSignal} days. Same protocol is not moving the needle. Shift the approach — rest mode needs a new input.`
    })
  }

  // Pattern 66: QOS Signature Lock — meridian-lock + multimodal-peak + temporal-coherence-window
  // all active in the same analysis cycle. The complete human operating signature:
  // time-anchored (meridian), full-stack engaged (multimodal), and structurally coherent (temporal).
  // All three day-arc patterns converging in one session is a rare, peak-state event.
  const p66HasMeridian  = patterns.some(p => p.pattern === 'meridian-lock')
  const p66HasMulti     = patterns.some(p => p.pattern === 'multimodal-peak')
  const p66HasTemporal  = patterns.some(p => p.pattern === 'temporal-coherence-window')
  if (p66HasMeridian && p66HasMulti && p66HasTemporal) {
    patterns.push({
      pattern: 'qos-signature-lock',
      confidence: 0.92,
      suggestedWidget: 'system',
      suggestedTiming: 'passive',
      reason: 'QOS signature locked: full day arc (meridian) + all 5 primaries active (multimodal) + temporal grid coherent. The complete operating signature is present. Record the state — this is the benchmark.'
    })
  }

  // Pattern 67: Operator Signature — all 4 core signal quadrants active in 7 days + UserIndex >= 60.
  // Biological: mood/selfcare. Cognitive: memory/journal. Structural: planner/intentions/goals. Social: cohort.
  // When every quadrant is alive and index is above threshold, the full QOS operator profile is visible.
  // Not about peak intensity — about full-spectrum coverage. The system knows who you are.
  const p67WeekAgo = now - 7 * 24 * 60 * 60 * 1000
  const p67Week = signals.filter(s => s.timestamp > p67WeekAgo)
  const p67WeekSources = new Set(p67Week.map(s => s.source))
  const p67Bio      = p67WeekSources.has('mood')      || p67WeekSources.has('selfcare')
  const p67Cog      = p67WeekSources.has('memory')    || p67WeekSources.has('journal')
  const p67Struct   = p67WeekSources.has('planner')   || p67WeekSources.has('intentions') || p67WeekSources.has('goals')
  const p67Social   = p67WeekSources.has('cohort')
  const p67Index    = computeUserIndex(signals)
  if (p67Bio && p67Cog && p67Struct && p67Social && p67Index.overall >= 60 && p67Week.length >= 15) {
    patterns.push({
      pattern: 'operator-signature',
      confidence: Math.min(0.70 + (p67Index.overall - 60) * 0.008, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `Operator signature complete: biological · cognitive · structural · social quadrants all active this week. Index ${p67Index.overall}/100. The Cube has a full read. Review your OS Journal.`
    })
  }

  // Pattern 68: Integration arc peak — P40 (biofield-coherence-cascade) + P43 (intention-completion-arc)
  // both fire within the same 24h window. The full human integration: biological restoration +
  // cognitive expansion + execution arc all confirmed simultaneously. Extremely rare high-confidence state.
  const p68HasCascade    = patterns.some(p => p.pattern === 'biofield-coherence-cascade')
  const p68HasCompletion = patterns.some(p => p.pattern === 'intention-completion-arc')
  if (p68HasCascade && p68HasCompletion) {
    patterns.push({
      pattern: 'integration-arc-peak',
      confidence: Math.min(0.85 + (p67Index?.overall ?? 50) * 0.001, 0.95),
      suggestedWidget: 'memory',
      suggestedTiming: 'immediate',
      reason: 'Integration arc at peak: biofield cascade (recovery + cognition) AND intention-completion arc both confirmed today. Full biological + execution integration. Capture this state.'
    })
  }

  // Pattern 69: Adaptive resonance — UserIndex overall rising (trend=rising) sustained + archetype
  // stable across last 2 physiological reports. Growth confirmed not as spike but as structural shift.
  // Fires when the system detects genuine evolution rather than momentary intensity.
  const p69QOSHistory = typeof window !== 'undefined'
    ? (() => { try { return JSON.parse(localStorage.getItem('qos-snapshots') ?? '[]') } catch { return [] } })()
    : []
  const p69Rising = p69QOSHistory.length >= 2 &&
    p69QOSHistory.slice(-3).every((s: any) => (s.userIndex?.trend === 'rising' || s.userIndex?.overall >= 55))
  const p69Stable = p69QOSHistory.length >= 2 &&
    p69QOSHistory.slice(-2).every((s: any) => s.userIndex?.overall >= 50)
  const p69CurrentIndex = p67Index?.overall ?? 0
  if (p69Rising && p69Stable && p69CurrentIndex >= 55) {
    patterns.push({
      pattern: 'adaptive-resonance',
      confidence: Math.min(0.70 + (p69CurrentIndex - 55) * 0.006, 0.88),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `Adaptive resonance confirmed: UserIndex sustained above threshold, QOS history shows rising trend. Growth is structural, not momentary. Index ${p69CurrentIndex}/100.`
    })
  }

  // Pattern 70: Operator Convergence — all three signature confirmation gates open simultaneously:
  // P66 (qos-signature-lock): full QOS day arc confirmed.
  // P67 (operator-signature): all 4 signal quadrants active + UserIndex ≥ 60.
  // P68 (integration-arc-peak): biological restoration AND execution arc confirmed in 24h.
  // When all three fire together the system has a complete, verified picture of the operator.
  // Highest confidence in the QIE ecosystem. Fires immediately — capture this state.
  const p70HasSignatureLock  = patterns.some(p => p.pattern === 'qos-signature-lock')
  const p70HasOperatorSig    = patterns.some(p => p.pattern === 'operator-signature')
  const p70HasIntegrationArc = patterns.some(p => p.pattern === 'integration-arc-peak')
  if (p70HasSignatureLock && p70HasOperatorSig && p70HasIntegrationArc) {
    patterns.push({
      pattern: 'operator-convergence',
      confidence: 0.97,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: 'OPERATOR CONVERGENCE: QOS signature locked · operator profile complete · integration arc at peak. All three confirmation gates open simultaneously. The system has a complete read. Record this state.'
    })
  }

  // Pattern 71: Signal Crystallization — intentions (3+) + planner active + goal completion all within 24h
  // AND UserIndex ≥ 60. Intention compressed into execution in a single session window.
  // The fastest path from intention to delivered result the system can observe.
  const p71GoalSignals    = recentSignals.filter(s => s.signal === 'goal_complete' || s.signal === 'goal_completion')
  const p71IntentSignals  = recentSignals.filter(s => s.source === 'intentions')
  const p71PlannerSignals = recentSignals.filter(s => s.source === 'planner')
  const p71Index          = getUserIndex()
  if (p71IntentSignals.length >= 3 && p71PlannerSignals.length >= 1 && p71GoalSignals.length >= 1 && p71Index.overall >= 60) {
    const p71Conf = Math.min(0.75 + (p71GoalSignals.length - 1) * 0.06 + (p71Index.overall - 60) * 0.004, 0.92)
    patterns.push({
      pattern: 'signal-crystallization',
      confidence: p71Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'immediate',
      reason: `Signal crystallization: ${p71IntentSignals.length} intentions → planner active → ${p71GoalSignals.length} goal completion(s) all confirmed in 24h window. Intention manifested in full execution loop. UserIndex ${p71Index.overall}/100.`
    })
  }

  // Pattern 72: Biorhythm Lock — morning (06:00–10:00) AND evening (18:00–22:00) emotional check-ins
  // present for 5+ of the last 7 days. Biological rhythm anchored across the full diurnal arc.
  // Distinct from P59 (meridian-lock): P72 requires multi-day consistency, not single-day arc coverage.
  const p72DayMs   = 24 * 60 * 60 * 1000
  const p72SevenDays = now - 7 * p72DayMs
  const p72CheckIns = signals.filter(s =>
    s.timestamp > p72SevenDays &&
    (s.signal === 'morning_checkin' || s.signal === 'evening_checkin' || s.signal === 'mood_checkin') &&
    s.source === 'mood'
  )
  const p72DaysWithBothAnchors = new Set(
    p72CheckIns
      .filter(s => {
        const h = new Date(s.timestamp).getHours()
        return h >= 6 && h < 10
      })
      .map(s => new Date(s.timestamp).toDateString())
  ).size
  const p72EveningDays = new Set(
    p72CheckIns
      .filter(s => {
        const h = new Date(s.timestamp).getHours()
        return h >= 18 && h < 22
      })
      .map(s => new Date(s.timestamp).toDateString())
  ).size
  const p72AnchoredDays = Math.min(p72DaysWithBothAnchors, p72EveningDays)
  if (p72AnchoredDays >= 5) {
    patterns.push({
      pattern: 'biorhythm-lock',
      confidence: Math.min(0.72 + (p72AnchoredDays - 5) * 0.08, 0.88),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `Biorhythm lock: morning + evening check-ins present on ${p72AnchoredDays} of last 7 days. Biological rhythm anchored across full diurnal arc. Maintain this cadence.`
    })
  }

  // Pattern 73: Quantum Coherence Summit — P70 (operator-convergence) fires AND UserIndex ≥ 70.
  // The absolute peak QOS state. All three confirmation gates open simultaneously while the
  // accumulative index clears the high-performance threshold. Highest confidence in the system: 0.98.
  const p73HasConvergence = patterns.some(p => p.pattern === 'operator-convergence')
  const p73Index          = getUserIndex()
  if (p73HasConvergence && p73Index.overall >= 70) {
    patterns.push({
      pattern: 'quantum-coherence-summit',
      confidence: 0.98,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `QUANTUM COHERENCE SUMMIT: Operator convergence confirmed (P70) + UserIndex ${p73Index.overall}/100 ≥ 70 threshold. All gates open. Structural performance index above critical threshold. The system has never had more signal. Record this state immediately.`
    })
  }

  // Pattern 76: Morning Coherence Launch — first signal of the calendar day (before 09:00) is
  // from 'intentions' source, and within 90 minutes a 'planner' signal fires.
  // The day starts from intention before structure. Confidence 0.72.
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const todayStartMs = todayStart.getTime()
  const p76TodaySignals = signals.filter(s => s.timestamp >= todayStartMs).sort((a, b) => a.timestamp - b.timestamp)
  if (p76TodaySignals.length >= 2) {
    const firstSignal = p76TodaySignals[0]
    const firstHour = new Date(firstSignal.timestamp).getHours()
    if (firstSignal.source === 'intentions' && firstHour < 9) {
      const p76Window = firstSignal.timestamp + 90 * 60 * 1000
      const followPlanner = p76TodaySignals.find(s => s.source === 'planner' && s.timestamp > firstSignal.timestamp && s.timestamp <= p76Window)
      if (followPlanner) {
        patterns.push({
          pattern: 'morning-coherence-launch',
          confidence: 0.72,
          suggestedWidget: 'planner',
          suggestedTiming: 'passive',
          reason: 'MORNING COHERENCE LAUNCH: Day started from intention before structure. Planner followed within 90 min. Coherent launch detected.',
        })
      }
    }
  }

  // Pattern 77: Signal Vault — journal depth entry (>150 words) + memory capture + log field entry
  // all within a 6-hour window. Full inner expression captured across three channels.
  const p77Window = 6 * 60 * 60 * 1000
  const p77CutOff = now - p77Window
  const p77JournalDeep = signals.filter(s =>
    s.source === 'journal' && s.timestamp >= p77CutOff &&
    typeof s.metadata?.wordCount === 'number' && s.metadata.wordCount > 150
  )
  const p77Memory = signals.filter(s => s.source === 'memory' && s.timestamp >= p77CutOff)
  const p77Log = signals.filter(s => s.source === 'log' && s.timestamp >= p77CutOff)
  if (p77JournalDeep.length >= 1 && p77Memory.length >= 1 && p77Log.length >= 1) {
    patterns.push({
      pattern: 'signal-vault',
      confidence: Math.min(0.88, 0.65 + (p77JournalDeep.length - 1) * 0.05),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `SIGNAL VAULT: Journal depth >150w + memory capture + log field — 3 channels active in 6h. Inner expression at full volume. Extract and anchor.`,
    })
  }

  // Pattern 78: Depletion Recovery Surge — energy previously depleted/low, 2+ self-care events
  // in 6h, current energy state is 'high'. Complete restoration arc with peak arrival.
  // Distinct from P48 (recovery-velocity): P78 confirms energy reached high, not just improved.
  const p78CutOff = now - 12 * 60 * 60 * 1000
  const p78DepletionSignals = signals.filter(s =>
    s.source === 'mood' && s.timestamp >= p78CutOff &&
    (s.signal === 'depleted' || s.signal === 'exhausted' || s.signal === 'tired')
  )
  const p78SelfCare6h = signals.filter(s =>
    s.source === 'selfcare' && s.timestamp >= now - p77Window
  )
  const currentEnergyIsHigh = state.userState.energy === 'high'
  if (p78DepletionSignals.length >= 1 && p78SelfCare6h.length >= 2 && currentEnergyIsHigh) {
    patterns.push({
      pattern: 'depletion-recovery-surge',
      confidence: Math.min(0.90, 0.72 + (p78SelfCare6h.length - 2) * 0.06),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `DEPLETION RECOVERY SURGE: Depleted → ${p78SelfCare6h.length} care acts in 6h → energy now high. Full restoration confirmed. Peak arrived. Record this window.`,
    })
  }

  // Pattern 79: Evening Coherence Close — journal/log/memory capture in the 18:00–23:00 window
  // after an intentions or planner signal earlier in the same day.
  // The day closes with the same intentionality it opened.
  // Distinct from P72 (biorhythm-lock: multi-day cadence) and P59 (meridian-lock: three-window arc).
  const p79EveningCutoff = new Date(todayStartMs)
  p79EveningCutoff.setHours(18, 0, 0, 0)
  const p79EveningCutoffMs = p79EveningCutoff.getTime()
  const p79NightCutoff = new Date(todayStartMs)
  p79NightCutoff.setHours(23, 0, 0, 0)
  const p79NightCutoffMs = p79NightCutoff.getTime()
  const p79MorningSignals = p76TodaySignals.filter(s =>
    s.timestamp < p79EveningCutoffMs &&
    (s.source === 'intentions' || s.source === 'planner')
  )
  const p79EveningCapture = p76TodaySignals.filter(s =>
    s.timestamp >= p79EveningCutoffMs &&
    s.timestamp < p79NightCutoffMs &&
    (s.source === 'journal' || s.source === 'memory' || s.source === 'log')
  )
  if (p79MorningSignals.length >= 1 && p79EveningCapture.length >= 1) {
    const p79Conf = Math.min(0.88, 0.70 + (p79EveningCapture.length - 1) * 0.06)
    patterns.push({
      pattern: 'evening-coherence-close',
      confidence: p79Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `EVENING COHERENCE CLOSE: Day opened with ${p79MorningSignals.length} morning signal(s) · Evening reflection captured (${p79EveningCapture.length} channel(s)). The arc is complete. Conscious close confirmed.`,
    })
  }

  // Pattern 80: Signal Momentum Lock — 5+ consecutive days each with 3+ unique signal sources.
  // Sustained multi-source engagement over an extended window. The person is operating in
  // all dimensions simultaneously, not just spiking on one channel. Rarest sustained pattern.
  // Confidence: 0.75 base, up to 0.92 at 7-day streak.
  const p80WindowMs = 7 * 86400000
  const p80DayCutoff = now - p80WindowMs
  const p80Signals = signals.filter(s => s.timestamp > p80DayCutoff)
  // Count unique sources per calendar day (UTC)
  const p80DaySourceMap: Record<string, Set<string>> = {}
  for (const s of p80Signals) {
    const dayKey = new Date(s.timestamp).toISOString().slice(0, 10)
    if (!p80DaySourceMap[dayKey]) p80DaySourceMap[dayKey] = new Set()
    p80DaySourceMap[dayKey].add(s.source)
  }
  // Find days with 3+ unique sources
  const p80QualifyingDays = Object.values(p80DaySourceMap).filter(sources => sources.size >= 3).length
  if (p80QualifyingDays >= 5) {
    const p80Conf = Math.min(0.92, 0.75 + (p80QualifyingDays - 5) * 0.085)
    patterns.push({
      pattern: 'signal-momentum-lock',
      confidence: p80Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `SIGNAL MOMENTUM LOCK: ${p80QualifyingDays} of the last 7 days had 3+ unique signal sources. Sustained multi-dimensional engagement confirmed. Architecture in motion.`,
    })
  }

  // Pattern 81: Cognitive Depth Arc — memory depth (5+ entries) + journal depth (150+ words)
  // + any badge discovery signal, all within a 7-day window. The three pillars of inner
  // engagement: retention (memory), articulation (journal), discovery (badges). When all
  // three are active the person is not just using the system — they are building inside it.
  // Confidence: 0.68 base, up to 0.90 at saturation.
  const p81Window = now - 7 * 86400000
  const p81MemorySignals = signals.filter(s => s.source === 'memory' && s.timestamp > p81Window)
  const p81JournalSignals = signals.filter(s => s.source === 'journal' && s.timestamp > p81Window)
  const p81JournalWords = p81JournalSignals.reduce((sum, s) => sum + (s.metadata?.wordCount ?? 0), 0)
  const p81BadgeSignals = signals.filter(s => s.source === 'badges' && s.timestamp > p81Window)
  if (p81MemorySignals.length >= 5 && p81JournalWords >= 150 && p81BadgeSignals.length > 0) {
    const p81Conf = Math.min(0.90, 0.68 + (p81MemorySignals.length - 5) * 0.03 + Math.min(0.09, (p81JournalWords - 150) / 1000))
    patterns.push({
      pattern: 'cognitive-depth-arc',
      confidence: p81Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `COGNITIVE DEPTH ARC: ${p81MemorySignals.length} memories + ${p81JournalWords}w journal + discovery active in 7d. All three inner channels engaged. The map is being built from the inside.`,
    })
  }

  // Pattern 74: Badge Momentum — 3+ distinct badge types unlocked within a 7-day window.
  // Achievement acquisition velocity signal: the person is actively exploring the system
  // and discovering easter eggs / word turns / milestones in a concentrated burst.
  const p74BadgeSignals = signals.filter(s => s.source === 'badges' && s.timestamp > now - 7 * 86400000)
  const p74DistinctTypes = new Set(p74BadgeSignals.map(s => s.metadata?.badgeType).filter(Boolean))
  if (p74DistinctTypes.size >= 3) {
    patterns.push({
      pattern: 'badge-momentum',
      confidence: Math.min(0.95, 0.65 + (p74DistinctTypes.size - 3) * 0.06),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `BADGE MOMENTUM: ${p74DistinctTypes.size} distinct badge types unlocked in last 7 days. Achievement acquisition at velocity. The person is actively discovering the system.`
    })
  }

  // Pattern 75: Word-Turn Depth — 5+ distinct word-turn badge types ever earned.
  // Vocabulary expansion signal: the person's self-care language is broadening.
  // Word turns are triggered by speaking specific words in memory/journal/chat answers.
  const p75WordTurnSignals = signals.filter(s => s.source === 'badges' && s.metadata?.category === 'word_turn')
  const p75DistinctWords = new Set(p75WordTurnSignals.map(s => s.metadata?.badgeType).filter(Boolean))
  if (p75DistinctWords.size >= 5) {
    patterns.push({
      pattern: 'word-turn-depth',
      confidence: Math.min(0.92, 0.60 + (p75DistinctWords.size - 5) * 0.04),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `WORD-TURN DEPTH: ${p75DistinctWords.size} distinct word-turn badge types earned. Self-care vocabulary expanding. Language is signal. The person speaks in the system's vocabulary.`
    })
  }

  // Pattern 82: Circadian vitality peak — first 4 hours of day (before 10:00) have 3+ positive
  // mood signals AND biorhythm-lock is active AND energy state is high or moderate.
  // The biological prime window: morning vitality before cortisol plateau.
  // Highest-value 90-minute execution window. Direct energy before it peaks.
  const p82TodayEarly = p76TodaySignals.filter(s => {
    const h = new Date(s.timestamp).getHours()
    return h < 10
  })
  const p82PositiveMoodsEarly = p82TodayEarly.filter(s =>
    s.source === 'mood' &&
    ['energized', 'hopeful', 'excited', 'calm', 'peaceful', 'content', 'grateful', 'fulfilled'].includes(s.signal)
  )
  const p82HasBiorhythmLock = patterns.some(p => p.pattern === 'biorhythm-lock')
  const p82CurrentState = calculateUserState(signals, now)
  const p82EnergyAdequate = p82CurrentState.energy === 'high' || p82CurrentState.energy === 'moderate'
  if (p82PositiveMoodsEarly.length >= 2 && p82HasBiorhythmLock && p82EnergyAdequate && hour < 13) {
    patterns.push({
      pattern: 'circadian-vitality-peak',
      confidence: Math.min(0.70 + (p82PositiveMoodsEarly.length - 2) * 0.08, 0.90),
      suggestedWidget: 'planner',
      suggestedTiming: 'immediate',
      reason: `CIRCADIAN VITALITY PEAK: ${p82PositiveMoodsEarly.length} positive morning signals + biorhythm anchored + energy ${p82CurrentState.energy}. Biological prime window open. Direct this state before it peaks — 90-minute execution window.`,
    })
  }

  // Pattern 83: Systemic thinking mode — planner + goals + intentions each have 3+ signals in last
  // 3 days AND UserIndex ≥ 50 AND no active depletion patterns. The strategic cognition state:
  // the person is not just doing tasks — they are building the structure of their operating system.
  const p83ThreeDaysAgo = now - 3 * 24 * 60 * 60 * 1000
  const p83PlannerSignals   = signals.filter(s => s.source === 'planner'   && s.timestamp > p83ThreeDaysAgo)
  const p83GoalsSignals     = signals.filter(s => s.source === 'goals'     && s.timestamp > p83ThreeDaysAgo)
  const p83IntentionSignals = signals.filter(s => s.source === 'intentions' && s.timestamp > p83ThreeDaysAgo)
  const p83UserIndex        = getUserIndex()
  const p83NoDepletion      = !patterns.some(p =>
    ['physiological-depletion', 'sleep-debt-accumulation', 'recovery-plateau', 'signal-silence'].includes(p.pattern)
  )
  const p83StructuralDepth = p83PlannerSignals.length + p83GoalsSignals.length + p83IntentionSignals.length
  if (
    p83PlannerSignals.length >= 3 &&
    p83GoalsSignals.length >= 3 &&
    p83IntentionSignals.length >= 3 &&
    p83UserIndex.overall >= 50 &&
    p83NoDepletion
  ) {
    patterns.push({
      pattern: 'systemic-thinking-mode',
      confidence: Math.min(0.68 + (p83StructuralDepth - 9) * 0.03 + (p83UserIndex.overall - 50) * 0.004, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `SYSTEMIC THINKING MODE: Planner ${p83PlannerSignals.length} · Goals ${p83GoalsSignals.length} · Intentions ${p83IntentionSignals.length} signals in 3d. UserIndex ${p83UserIndex.overall}/100. No depletion signals. You are building the structure, not just executing tasks.`,
    })
  }

  // Pattern 84: Longitudinal drift — client-side detection of declining signal density.
  // Compares 3-day engagement buckets within the 7-day local signal window.
  // Distinct from the server-side Job 22 (4-week scan): this is the near-term early warning.
  // Fires when recent 3 days have ≤50% of the prior 3-day signal count AND ≥3 signals existed
  // in the prior window (filters false positives when the user is new).
  const p84ThreeDaysAgo = now - 3 * 24 * 60 * 60 * 1000
  const p84SixDaysAgo   = now - 6 * 24 * 60 * 60 * 1000
  const p84Recent3d = signals.filter(s => s.timestamp > p84ThreeDaysAgo).length
  const p84Prior3d  = signals.filter(s => s.timestamp > p84SixDaysAgo && s.timestamp <= p84ThreeDaysAgo).length
  if (p84Prior3d >= 3 && p84Recent3d <= Math.floor(p84Prior3d * 0.5)) {
    const declineRate = p84Prior3d > 0 ? 1 - (p84Recent3d / p84Prior3d) : 1
    patterns.push({
      pattern: 'longitudinal-drift',
      confidence: Math.min(0.55 + declineRate * 0.25, 0.80),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'soon',
      reason: `LONGITUDINAL DRIFT: Signal density down ${Math.round(declineRate * 100)}% vs prior 3 days (${p84Recent3d} vs ${p84Prior3d} signals). Early engagement decline. Re-engage a dormant module.`,
    })
  }

  // Pattern 85: Adaptive momentum window — systemic-thinking-mode AND signal-momentum-lock
  // both active in the same analysis window. Strategic structural cognition is firing
  // during a period of sustained multi-day engagement. The builder has momentum AND a plan.
  const p85HasSystemicThinking = patterns.some(p => p.pattern === 'systemic-thinking-mode')
  const p85HasMomentumLock     = patterns.some(p => p.pattern === 'signal-momentum-lock')
  if (p85HasSystemicThinking && p85HasMomentumLock) {
    patterns.push({
      pattern: 'adaptive-momentum-window',
      confidence: Math.min(0.75 + (p83StructuralDepth > 9 ? (p83StructuralDepth - 9) * 0.02 : 0), 0.90),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `ADAPTIVE MOMENTUM WINDOW: Systemic thinking active during sustained engagement streak. Strategic cognition confirmed across a multi-day signal run. The architecture is building with continuity.`,
    })
  }

  // Pattern 86: Vitality strategy peak — circadian-vitality-peak AND systemic-thinking-mode
  // both fire in same analysis window. The biological prime window open AND structural
  // cognitive mode active simultaneously — the optimal design and execution window.
  const p86HasVitalityPeak     = patterns.some(p => p.pattern === 'circadian-vitality-peak')
  const p86HasSystemicThinking = patterns.some(p => p.pattern === 'systemic-thinking-mode')
  if (p86HasVitalityPeak && p86HasSystemicThinking) {
    patterns.push({
      pattern: 'vitality-strategy-peak',
      confidence: Math.min(0.78 + (p82PositiveMoodsEarly.length - 2) * 0.05, 0.92),
      suggestedWidget: 'memory',
      suggestedTiming: 'immediate',
      reason: `VITALITY STRATEGY PEAK: Biological prime window confirmed + structural cognition active. Biology and strategy aligned. This is the highest-capacity design window. Anchor decisions made here.`,
    })
  }

  // Pattern 87: Weekly story reflection — lot_ai_story log exists for this week AND
  // operator journaled (note/journal) within 24h. The operator read their own arc
  // and responded in writing. Reflection loop closed.
  const p87StorySignal = signals.find(s => s.source === 'log' && s.signal === 'lot_ai_story')
  const p87JournalRecent = signals.filter(s => s.source === 'journal' && now - s.timestamp < 24 * 60 * 60 * 1000)
  if (p87StorySignal && p87JournalRecent.length >= 1) {
    patterns.push({
      pattern: 'weekly-story-reflection',
      confidence: 0.72,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `WEEKLY STORY REFLECTION: Weekly arc delivered + journal entry within 24h. Reflection loop closed. Operator is processing their own pattern record.`,
    })
  }

  // Pattern 88: Contextual check-in momentum — 3+ emotional_checkins in 24h with ≥50% positive.
  // High-frequency self-reporting with net-positive valence. The system is being used
  // as intended: frequent micro-reads of internal state, signal density rising, tone net-forward.
  const p88Checkins24h = signals.filter(s => s.source === 'energy' && now - s.timestamp < 24 * 60 * 60 * 1000)
  const p88Positive = p88Checkins24h.filter(s => {
    const POSITIVE = new Set(['energized', 'calm', 'hopeful', 'grateful', 'fulfilled', 'content', 'peaceful', 'excited', 'grounded', 'focused', 'flowing', 'steady'])
    return POSITIVE.has(s.signal)
  })
  if (p88Checkins24h.length >= 3 && p88Positive.length >= Math.ceil(p88Checkins24h.length * 0.5)) {
    const positiveRate = p88Positive.length / p88Checkins24h.length
    patterns.push({
      pattern: 'contextual-checkin-momentum',
      confidence: Math.min(0.65 + positiveRate * 0.20, 0.85),
      suggestedWidget: 'energy',
      suggestedTiming: 'passive',
      reason: `CONTEXTUAL CHECK-IN MOMENTUM: ${p88Checkins24h.length} check-ins in 24h, ${Math.round(positiveRate * 100)}% positive. High-frequency self-tracking with net-forward valence. Signal density healthy.`,
    })
  }

  // Pattern 89: Quantum learning spiral — memory 3+ in 7d + journal 150+ words in 7d + badge_unlock in 7d.
  // Deep learning loop: knowledge capture → reflection → discovery co-firing simultaneously.
  const p89Cut = now - 7 * 24 * 60 * 60 * 1000
  const p89Memory = signals.filter(s => s.source === 'memory' && s.timestamp > p89Cut)
  const p89Journal = signals.filter(s => s.source === 'journal' && s.timestamp > p89Cut)
  const p89JournalWords = p89Journal.reduce((sum, s) => sum + ((s.metadata?.wordCount as number) ?? 0), 0)
  const p89Badge = signals.filter(s => s.source === 'badges' && s.timestamp > p89Cut)
  if (p89Memory.length >= 3 && p89JournalWords >= 150 && p89Badge.length >= 1) {
    patterns.push({
      pattern: 'quantum-learning-spiral',
      confidence: Math.min(0.68 + (p89Memory.length - 3) * 0.04 + (p89Badge.length - 1) * 0.04, 0.88),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `QUANTUM LEARNING SPIRAL: ${p89Memory.length} memories + ${p89JournalWords}w journal + ${p89Badge.length} badge(s) in 7d. Knowledge capture, reflection, and discovery simultaneously active. Deep learning loop confirmed.`,
    })
  }

  // Pattern 90: Accountability arc — intention set + cohort message + goal action within 7d.
  // External commitment loop: declare → share → execute. The social execution gate.
  const p90Cut = now - 7 * 24 * 60 * 60 * 1000
  const p90Intention = signals.filter(s => s.source === 'intentions' && s.timestamp > p90Cut)
  const p90Cohort = signals.filter(s => s.source === 'cohort' && s.timestamp > p90Cut)
  const p90Goals = signals.filter(s => s.source === 'goals' && s.timestamp > p90Cut)
  if (p90Intention.length >= 1 && p90Cohort.length >= 1 && p90Goals.length >= 1) {
    const depth = p90Intention.length + p90Goals.length
    patterns.push({
      pattern: 'accountability-arc',
      confidence: Math.min(0.70 + depth * 0.04, 0.90),
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `ACCOUNTABILITY ARC: Intention set + cohort message + goal action within 7d. External commitment loop closed — declared, shared, executed.`,
    })
  }

  // Pattern 91: Full-presence arc — morning signal (before 09:00) AND evening signal (18:00–23:00)
  // recorded on the same calendar day. The most complete single-day engagement arc.
  const p91Today = new Date()
  const p91DateStr = `${p91Today.getFullYear()}-${String(p91Today.getMonth() + 1).padStart(2, '0')}-${String(p91Today.getDate()).padStart(2, '0')}`
  const p91Morning = signals.filter(s => {
    const d = new Date(s.timestamp)
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return ds === p91DateStr && d.getHours() < 9
  })
  const p91Evening = signals.filter(s => {
    const d = new Date(s.timestamp)
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    return ds === p91DateStr && d.getHours() >= 18 && d.getHours() < 23
  })
  if (p91Morning.length >= 1 && p91Evening.length >= 1) {
    patterns.push({
      pattern: 'full-presence-arc',
      confidence: 0.82,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `FULL PRESENCE ARC: Morning signal (before 09:00) + evening signal (18:00–23:00) on same calendar day. Complete day captured. Both arcs closed.`,
    })
  }

  // Pattern 92: Systemic readiness peak — energy + clarity + alignment all positive, no critical patterns,
  // physiological readiness > 70. Full biological and cognitive stack simultaneously clear.
  const p92Energy = state.userState.energy === 'high' || state.userState.energy === 'moderate'
  const p92Clarity = state.userState.clarity === 'focused' || state.userState.clarity === 'clear'
  const p92Alignment = state.userState.alignment === 'flowing' || state.userState.alignment === 'aligned'
  const p92NoCritical = !patterns.some(p =>
    ['physiological-depletion', 'sleep-debt-accumulation', 'recovery-plateau', 'longitudinal-drift'].includes(p.pattern)
  )
  const p92Recent = signals.filter(s => s.timestamp > now - 4 * 60 * 60 * 1000)
  const p92Sources = new Set(p92Recent.map(s => s.source))
  if (p92Energy && p92Clarity && p92Alignment && p92NoCritical && p92Sources.size >= 3) {
    patterns.push({
      pattern: 'systemic-readiness-peak',
      confidence: 0.85,
      suggestedWidget: 'planner',
      suggestedTiming: 'immediate',
      reason: `SYSTEMIC READINESS PEAK: Energy ${state.userState.energy} · clarity ${state.userState.clarity} · alignment ${state.userState.alignment} · ${p92Sources.size} active sources. Full biological and cognitive stack simultaneously clear.`,
    })
  }

  // Pattern 93: Daily rhythm lock — morning signal (before 10:00) AND evening signal (after 18:00)
  // detected on 3+ consecutive calendar days in the past week. Diurnal regularity confirmed.
  const p93Cut = now - 7 * 24 * 60 * 60 * 1000
  const p93Week = signals.filter(s => s.timestamp > p93Cut)
  const p93DayMap: Record<string, { morning: boolean; evening: boolean }> = {}
  p93Week.forEach(s => {
    const d = new Date(s.timestamp)
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    if (!p93DayMap[ds]) p93DayMap[ds] = { morning: false, evening: false }
    if (d.getHours() < 10) p93DayMap[ds].morning = true
    if (d.getHours() >= 18) p93DayMap[ds].evening = true
  })
  const p93CompleteDays = Object.values(p93DayMap).filter(v => v.morning && v.evening).length
  if (p93CompleteDays >= 3) {
    patterns.push({
      pattern: 'daily-rhythm-lock',
      confidence: Math.min(0.75 + (p93CompleteDays - 3) * 0.05, 0.92),
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `DAILY RHYTHM LOCK: ${p93CompleteDays} complete days (morning + evening) in past 7d. Diurnal arc confirmed — the rhythm is structural.`,
    })
  }

  // Pattern 94: Cross-domain mastery — memory 5+, journal 200+w, badges 2+, goals 2+, planner 2+
  // all in a 7-day window. Full spectrum engagement: capture, reflection, discovery, goals, structure.
  const p94Cut = now - 7 * 24 * 60 * 60 * 1000
  const p94Memory  = signals.filter(s => s.source === 'memory'    && s.timestamp > p94Cut)
  const p94Journal = signals.filter(s => s.source === 'journal'   && s.timestamp > p94Cut)
  const p94JWords  = p94Journal.reduce((sum, s) => sum + ((s.metadata?.wordCount as number) ?? 0), 0)
  const p94Badges  = signals.filter(s => s.source === 'badges'    && s.timestamp > p94Cut)
  const p94Goals   = signals.filter(s => s.source === 'goals'     && s.timestamp > p94Cut)
  const p94Planner = signals.filter(s => s.source === 'planner'   && s.timestamp > p94Cut)
  if (p94Memory.length >= 5 && p94JWords >= 200 && p94Badges.length >= 2 && p94Goals.length >= 2 && p94Planner.length >= 2) {
    patterns.push({
      pattern: 'cross-domain-mastery',
      confidence: Math.min(0.72 + (p94Memory.length - 5) * 0.03, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `CROSS-DOMAIN MASTERY: ${p94Memory.length} memories · ${p94JWords}w journal · ${p94Badges.length} badges · ${p94Goals.length} goals · ${p94Planner.length} plans in 7d. Full engagement spectrum active simultaneously.`,
    })
  }

  // Pattern 95: Intent-to-action gap — intention set in last 24h with no planner/goal in same window.
  // Early decay signal before P47's 48h threshold fires. Indicates intention not yet anchored.
  const p95Cut = now - 24 * 60 * 60 * 1000
  const p95Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p95Cut)
  const p95Plans      = signals.filter(s => (s.source === 'planner' || s.source === 'goals') && s.timestamp > p95Cut)
  if (p95Intentions.length >= 1 && p95Plans.length === 0) {
    const gapMinutes = Math.round((now - Math.max(...p95Intentions.map(s => s.timestamp))) / 60000)
    patterns.push({
      pattern: 'intent-to-action-gap',
      confidence: Math.min(0.60 + p95Intentions.length * 0.06, 0.78),
      suggestedWidget: 'planner',
      suggestedTiming: 'active',
      reason: `INTENT GAP: ${p95Intentions.length} intention(s) set — no plan or goal in 24h. Gap: ${gapMinutes}m. Bridge intention to structure now.`,
    })
  }

  // Pattern 96: Recovery initiation — first selfcare signal after depleted/low energy same day.
  // The arc begins. Biology re-engaging after a drain cycle.
  const p96TodayStart = new Date(now)
  p96TodayStart.setHours(0, 0, 0, 0)
  const p96TodaySelfcare = signals.filter(s => s.source === 'selfcare' && s.timestamp >= p96TodayStart.getTime())
  const p96TodayEnergy   = signals.filter(s => s.source === 'energy'   && s.timestamp >= p96TodayStart.getTime())
  const p96PriorEnergy   = p96TodayEnergy.filter(s => (s.metadata?.level as string | undefined) === 'depleted' || (s.metadata?.level as string | undefined) === 'low')
  if (p96TodaySelfcare.length >= 1 && p96TodaySelfcare.length <= 2 && p96PriorEnergy.length >= 1) {
    patterns.push({
      pattern: 'recovery-initiation',
      confidence: 0.72,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'active',
      reason: `RECOVERY ARC: First selfcare signal detected after depleted/low energy today. Arc begins — ${p96TodaySelfcare.length} signal(s). Support the re-entry.`,
    })
  }

  // Pattern 97: Cognitive-vitality sync — journal 150+w + memory capture when energy=high AND clarity=focused.
  // Biology powering cognition. Dual-system activation: body and mind aligned.
  const p97Cut       = now - 24 * 60 * 60 * 1000
  const p97Journal   = signals.filter(s => s.source === 'journal' && s.timestamp > p97Cut)
  const p97JWords    = p97Journal.reduce((sum, s) => sum + ((s.metadata?.wordCount as number) ?? 0), 0)
  const p97Memory    = signals.filter(s => s.source === 'memory' && s.timestamp > p97Cut)
  const p97HighEnergy = signals.filter(s =>
    s.source === 'energy' && s.timestamp > p97Cut &&
    ((s.metadata?.level as string | undefined) === 'high' || (s.metadata?.band as string | undefined) === 'high')
  )
  if (p97JWords >= 150 && p97Memory.length >= 1 && p97HighEnergy.length >= 1) {
    patterns.push({
      pattern: 'cognitive-vitality-sync',
      confidence: Math.min(0.72 + p97Memory.length * 0.04 + (p97JWords >= 300 ? 0.12 : 0), 0.88),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `COGNITIVE SYNC: ${p97JWords}w journal + ${p97Memory.length} memory captures during high energy. Biology powering cognition — dual-system activation confirmed.`,
    })
  }

  // Pattern 98: Action-completion-arc — intention set AND planner/goal recorded in same 24h window.
  // Resolution of P95. The gap is closed. Intention has become structure.
  const p98Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p95Cut)
  const p98Plans      = signals.filter(s => (s.source === 'planner' || s.source === 'goals') && s.timestamp > p95Cut)
  if (p98Intentions.length >= 1 && p98Plans.length >= 1) {
    patterns.push({
      pattern: 'action-completion-arc',
      confidence: Math.min(0.65 + p98Plans.length * 0.07 + p98Intentions.length * 0.04, 0.82),
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `COMPLETION ARC: ${p98Intentions.length} intention(s) → ${p98Plans.length} plan/goal in 24h. Gap closed. Intention is now structure.`,
    })
  }

  // Pattern 99: Biological-restoration-peak — depleted/low energy → 3+ selfcare acts → moderate/high energy same day.
  // Full recovery arc completed within a single day. Biology rebounded.
  const p99TodaySelfcare    = signals.filter(s => s.source === 'selfcare' && s.timestamp >= p96TodayStart.getTime())
  const p99TodayHighEnergy  = signals.filter(s =>
    s.source === 'energy' && s.timestamp >= p96TodayStart.getTime() &&
    ((s.metadata?.level as string | undefined) === 'moderate' || (s.metadata?.level as string | undefined) === 'high' ||
     (s.metadata?.band  as string | undefined) === 'moderate'  || (s.metadata?.band  as string | undefined) === 'high')
  )
  if (p99TodaySelfcare.length >= 3 && p96PriorEnergy.length >= 1 && p99TodayHighEnergy.length >= 1) {
    patterns.push({
      pattern: 'biological-restoration-peak',
      confidence: Math.min(0.70 + p99TodaySelfcare.length * 0.05, 0.88),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `BIOL RESTORE: ${p99TodaySelfcare.length} selfcare signals — depleted/low → moderate/high today. Recovery arc complete.`,
    })
  }

  // Pattern 100: Centennial Convergence — all 6 primary signal sources active with high energy + positive mood within 12h.
  // Milestone pattern. The rarest and highest-coherence state in the QIE.
  const p100Cut        = now - 12 * 60 * 60 * 1000
  const p100Signals    = signals.filter(s => s.timestamp > p100Cut)
  const p100Sources    = new Set(p100Signals.map(s => s.source))
  const p100Primary    = ['journal', 'memory', 'planner', 'selfcare', 'intentions', 'mood']
  const p100AllActive  = p100Primary.every(src => p100Sources.has(src))
  const p100HighEnergy = signals.some(s =>
    s.source === 'energy' && s.timestamp > p100Cut &&
    ((s.metadata?.level as string | undefined) === 'high' || (s.metadata?.band as string | undefined) === 'high')
  )
  const p100PosMood    = signals.some(s =>
    s.source === 'mood' && s.timestamp > p100Cut &&
    ['calm', 'energized', 'hopeful', 'excited', 'grateful', 'peaceful', 'fulfilled'].includes(s.signal)
  )
  if (p100AllActive && p100HighEnergy && p100PosMood) {
    patterns.push({
      pattern: 'centennial-convergence',
      confidence: Math.min(0.82 + Math.max(0, p100Signals.length - 10) * 0.01, 0.97),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `CENTENNIAL: All 6 primary sources active · high energy · positive mood within 12h. P100 — rarest system state.`,
    })
  }

  // Pattern 101: Quantum-presence-arc — all 6 primary sources active in a 48h window.
  // Wider persistence window than P100 (12h). Tracks sustained operator presence across two days.
  const p101Cut      = now - 48 * 60 * 60 * 1000
  const p101Signals  = signals.filter(s => s.timestamp > p101Cut)
  const p101Sources  = new Set(p101Signals.map(s => s.source))
  const p101Primary  = ['journal', 'memory', 'planner', 'selfcare', 'intentions', 'mood']
  const p101AllActive = p101Primary.every(src => p101Sources.has(src))
  if (p101AllActive) {
    patterns.push({
      pattern: 'quantum-presence-arc',
      confidence: Math.min(0.70 + p101Sources.size * 0.02 + p101Signals.length * 0.005, 0.85),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QPRES: ${p101Primary.length}/${p101Primary.length} primary channels active in 48h. ${p101Sources.size} total sources. Operator fully present.`,
    })
  }

  // Pattern 102: Planner-intention-sync — intentions + plan_set both fire within a 2h window.
  // Structural alignment: stated intention AND planned structure in the same session.
  const p102Cut       = now - 2 * 60 * 60 * 1000
  const p102Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p102Cut)
  const p102Plans      = signals.filter(s => s.source === 'planner' && s.timestamp > p102Cut)
  if (p102Intentions.length >= 1 && p102Plans.length >= 1) {
    patterns.push({
      pattern: 'planner-intention-sync',
      confidence: Math.min(0.68 + p102Intentions.length * 0.04 + p102Plans.length * 0.04, 0.82),
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `PSYNC: ${p102Intentions.length} intention(s) + ${p102Plans.length} plan(s) in 2h window. Intent and structure aligned.`,
    })
  }

  // Pattern 103: Resilience-cascade — depleted/low energy → 2+ selfcare acts → memory capture + positive mood, all within 18h.
  // Full inner recovery loop with knowledge capture. Extends P48 (recovery-velocity) to include knowledge consolidation.
  const p103Cut       = now - 18 * 60 * 60 * 1000
  const p103Depleted  = signals.filter(s =>
    s.source === 'energy' && s.timestamp > p103Cut &&
    ((s.metadata?.level as string | undefined) === 'depleted' || (s.metadata?.level as string | undefined) === 'low' ||
     (s.metadata?.band  as string | undefined) === 'depleted'  || (s.metadata?.band  as string | undefined) === 'low')
  )
  const p103Selfcare  = signals.filter(s => s.source === 'selfcare' && s.timestamp > p103Cut)
  const p103Memory    = signals.filter(s => s.source === 'memory' && s.timestamp > p103Cut)
  const p103PosMood   = signals.some(s =>
    s.source === 'mood' && s.timestamp > p103Cut &&
    ['calm', 'energized', 'hopeful', 'excited', 'grateful', 'peaceful', 'content', 'fulfilled'].includes(s.signal)
  )
  if (p103Depleted.length >= 1 && p103Selfcare.length >= 2 && p103Memory.length >= 1 && p103PosMood) {
    patterns.push({
      pattern: 'resilience-cascade',
      confidence: Math.min(0.70 + p103Selfcare.length * 0.04 + p103Memory.length * 0.04, 0.88),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `RCASE: ${p103Selfcare.length} selfcare · ${p103Memory.length} memory capture · positive mood · depleted→restored within 18h. Recovery + knowledge loop closed.`,
    })
  }

  // Pattern 104: Vitality Cascade — energy high + selfcare 3+ in 24h + positive mood + journal entry.
  // Proactive peak maintenance: all biological systems tended simultaneously while at full capacity.
  // Distinct from P99 (restoration from depleted) — P104 fires when already high and care momentum active.
  const p104Cut       = now - 24 * 60 * 60 * 1000
  const p104Selfcare  = signals.filter(s => s.source === 'selfcare' && s.timestamp > p104Cut)
  const p104Journal   = signals.filter(s => s.source === 'journal'  && s.timestamp > p104Cut)
  const p104PosMood   = signals.some(s =>
    s.source === 'mood' && s.timestamp > p104Cut &&
    ['calm', 'energized', 'hopeful', 'peaceful', 'content', 'fulfilled', 'excited', 'grateful'].includes(s.signal)
  )
  const p104HighEnergy = state.userState.energy === 'high'
  if (p104HighEnergy && p104Selfcare.length >= 3 && p104PosMood && p104Journal.length >= 1) {
    patterns.push({
      pattern: 'vitality-cascade',
      confidence: Math.min(0.78 + (p104Selfcare.length - 3) * 0.04, 0.90),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `VITAL CASCADE: High energy + ${p104Selfcare.length} selfcare acts + positive mood + journal — proactive peak maintenance. All biological systems tended at full capacity.`,
    })
  }

  // Pattern 105: Social Presence Arc — cohort viewed + message/connection signal + intentions set
  // all within 48h. Social dimension fully active: community + outreach + personal direction aligned.
  // Complements P44 (social-resonance-arc) with a faster 48h window focused on direction, not reflection.
  const p105Cut       = now - 48 * 60 * 60 * 1000
  const p105Cohort    = signals.filter(s => s.source === 'cohort' && s.timestamp > p105Cut)
  const p105Message   = signals.filter(s =>
    (s.source === 'cohort' || s.source === 'log') && s.timestamp > p105Cut &&
    (s.signal === 'message_sent' || s.signal === 'chat_message' || s.signal === 'connection_accepted' || s.signal === 'direct_message_sent')
  )
  const p105Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p105Cut)
  if (p105Cohort.length >= 1 && p105Message.length >= 1 && p105Intentions.length >= 1) {
    const p105Conf = Math.min(0.70 + p105Cohort.length * 0.04 + p105Intentions.length * 0.03, 0.85)
    patterns.push({
      pattern: 'social-presence-arc',
      confidence: p105Conf,
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `SOC ARC: ${p105Cohort.length} cohort signal(s) + ${p105Message.length} outreach + ${p105Intentions.length} intention(s) in 48h. Social dimension alive — community, connection, and direction all confirmed.`,
    })
  }

  // Pattern 106: Clarity Momentum Peak — clarity=focused + planner 2+ + memory 2+ + intentions 2+ in 24h.
  // Cognitive performance at structural peak: stated direction backed by both planning and knowledge capture.
  // High confidence because it requires multi-system coherence: direction + structure + knowledge simultaneously.
  const p106Cut        = now - 24 * 60 * 60 * 1000
  const p106Planner    = signals.filter(s => s.source === 'planner'    && s.timestamp > p106Cut)
  const p106Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > p106Cut)
  const p106Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p106Cut)
  const p106Focused    = state.userState.clarity === 'focused'
  if (p106Focused && p106Planner.length >= 2 && p106Memory.length >= 2 && p106Intentions.length >= 2) {
    const p106Conf = Math.min(0.80 + (p106Planner.length - 2) * 0.03 + (p106Memory.length - 2) * 0.03, 0.92)
    patterns.push({
      pattern: 'clarity-momentum-peak',
      confidence: p106Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `CLAR PEAK: Focused clarity + ${p106Planner.length} plans + ${p106Memory.length} memories + ${p106Intentions.length} intentions in 24h. Cognitive peak confirmed — direction, structure, and knowledge all live simultaneously.`,
    })
  }

  // Pattern 107: Temporal Alignment Peak — planner 2+ + intentions 2+ in 48h window, calendar entry present.
  // Operator is mapping future time. Structure (planner) and declared direction (intentions) aligned across 48h.
  // Detected when both scheduling and intention-setting are simultaneously active — time itself becomes a tool.
  const p107Cut        = now - 48 * 60 * 60 * 1000
  const p107Planner    = signals.filter(s => s.source === 'planner'    && s.timestamp > p107Cut)
  const p107Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p107Cut)
  const p107Calendar   = signals.filter(s =>
    (s.source === 'planner' || s.source === 'log') && s.timestamp > p107Cut &&
    (s.signal === 'event_created' || s.signal === 'calendar_entry' || s.signal === 'deadline_set' || s.signal === 'schedule_block')
  )
  if (p107Planner.length >= 2 && p107Intentions.length >= 2 && p107Calendar.length >= 1) {
    const p107Conf = Math.min(0.65 + p107Planner.length * 0.04 + p107Intentions.length * 0.03, 0.82)
    patterns.push({
      pattern: 'temporal-alignment-peak',
      confidence: p107Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `TALIGN: ${p107Planner.length} plans + ${p107Intentions.length} intentions + ${p107Calendar.length} calendar anchor(s) in 48h. Time and direction aligned — the operator is mapping the future.`,
    })
  }

  // Pattern 108: Creative Output Peak — journal 200+ words + memory capture in 24h.
  // Creative intelligence expressed and anchored: long-form writing plus knowledge storage in same window.
  // The signal pair (expression + retention) confirms both output and integration are happening.
  const p108Cut    = now - 24 * 60 * 60 * 1000
  const p108Journal = signals.filter(s => s.source === 'journal' && s.timestamp > p108Cut && (s.metadata?.wordCount as number ?? 0) >= 200)
  const p108Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > p108Cut)
  if (p108Journal.length >= 1 && p108Memory.length >= 1) {
    const p108Conf = Math.min(0.70 + p108Journal.length * 0.05 + p108Memory.length * 0.03, 0.85)
    patterns.push({
      pattern: 'creative-output-peak',
      confidence: p108Conf,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `CROUT: ${p108Journal.length} long-form journal(s) + ${p108Memory.length} memory capture(s) in 24h. Creative output and knowledge retention both confirmed — expression is being anchored.`,
    })
  }

  // Pattern 109: Full System Coherence — all 5 core signal sources (journal+memory+planner+selfcare+intentions) active in 24h.
  // Every primary dimension engaged simultaneously: creative, cognitive, structural, physical, directional.
  // The rarest and highest-signal state — full operator coherence across all tracked life domains.
  const p109Cut        = now - 24 * 60 * 60 * 1000
  const p109Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > p109Cut)
  const p109Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > p109Cut)
  const p109Planner    = signals.filter(s => s.source === 'planner'    && s.timestamp > p109Cut)
  const p109Selfcare   = signals.filter(s => s.source === 'selfcare'   && s.timestamp > p109Cut)
  const p109Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p109Cut)
  if (p109Journal.length >= 1 && p109Memory.length >= 1 && p109Planner.length >= 1 && p109Selfcare.length >= 1 && p109Intentions.length >= 1) {
    const totalSig = p109Journal.length + p109Memory.length + p109Planner.length + p109Selfcare.length + p109Intentions.length
    const p109Conf = Math.min(0.75 + totalSig * 0.02, 0.90)
    patterns.push({
      pattern: 'full-system-coherence',
      confidence: p109Conf,
      suggestedWidget: 'qos',
      suggestedTiming: 'passive',
      reason: `FSCOHERE: Journal(${p109Journal.length}) + Memory(${p109Memory.length}) + Planner(${p109Planner.length}) + Selfcare(${p109Selfcare.length}) + Intentions(${p109Intentions.length}) all active in 24h. Full operator coherence — every tracked life domain simultaneously engaged.`,
    })
  }

  // Pattern 110: Embodied Cognition Arc — selfcare + journal 150+w + memory capture in 24h.
  // The body fueling the mind: physical grounding (selfcare) while writing and capturing knowledge.
  // Confirmed when biological maintenance and cognitive expression occur in the same window.
  const p110Cut      = now - 24 * 60 * 60 * 1000
  const p110Selfcare = signals.filter(s => s.source === 'selfcare' && s.timestamp > p110Cut)
  const p110Journal  = signals.filter(s => s.source === 'journal'  && s.timestamp > p110Cut && (s.metadata?.wordCount as number ?? 0) >= 150)
  const p110Memory   = signals.filter(s => s.source === 'memory'   && s.timestamp > p110Cut)
  if (p110Selfcare.length >= 1 && p110Journal.length >= 1 && p110Memory.length >= 1) {
    const p110Conf = Math.min(0.72 + p110Journal.length * 0.04 + p110Memory.length * 0.03, 0.86)
    patterns.push({
      pattern: 'embodied-cognition-arc',
      confidence: p110Conf,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `EMBCOG: ${p110Selfcare.length} selfcare + ${p110Journal.length} long-form journal(s) + ${p110Memory.length} memory capture(s) in 24h. Body feeding mind — biological grounding and cognitive expression confirmed simultaneously.`,
    })
  }

  // Pattern 111: Intention Completion Loop — intention + planner + goal, all in 24h.
  // The full direction-to-structure-to-outcome arc closed in a single day.
  // Rare because the loop from declared intention through plan to goal execution usually spans days.
  const p111Cut        = now - 24 * 60 * 60 * 1000
  const p111Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p111Cut)
  const p111Planner    = signals.filter(s => s.source === 'planner'    && s.timestamp > p111Cut)
  const p111Goals      = signals.filter(s => s.source === 'goals'      && s.timestamp > p111Cut)
  if (p111Intentions.length >= 1 && p111Planner.length >= 1 && p111Goals.length >= 1) {
    const p111Conf = Math.min(0.75 + p111Planner.length * 0.04 + p111Goals.length * 0.04, 0.88)
    patterns.push({
      pattern: 'intention-completion-loop',
      confidence: p111Conf,
      suggestedWidget: 'intentions',
      suggestedTiming: 'passive',
      reason: `INTCMP: ${p111Intentions.length} intention(s) + ${p111Planner.length} plan(s) + ${p111Goals.length} goal action(s) in 24h. Declared direction → structure → outcome — full loop closed in one day.`,
    })
  }

  // Pattern 112: Community Intelligence Peak — cohort signal + journal + memory + intentions in 48h.
  // External social signal anchored internally through writing, capture, and direction-setting.
  // The internal-external coherence arc — what enters from others is processed and directed.
  const p112Cut        = now - 48 * 60 * 60 * 1000
  const p112Cohort     = signals.filter(s => s.source === 'cohort'     && s.timestamp > p112Cut)
  const p112Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > p112Cut)
  const p112Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > p112Cut)
  const p112Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > p112Cut)
  if (p112Cohort.length >= 1 && p112Journal.length >= 1 && p112Memory.length >= 1 && p112Intentions.length >= 1) {
    const p112Conf = Math.min(0.68 + p112Cohort.length * 0.04 + p112Memory.length * 0.03 + p112Journal.length * 0.03, 0.84)
    patterns.push({
      pattern: 'community-intelligence-peak',
      confidence: p112Conf,
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `COMINTEL: ${p112Cohort.length} cohort signal(s) + ${p112Journal.length} journal + ${p112Memory.length} memory + ${p112Intentions.length} intention(s) in 48h. Community signal anchored internally — external engagement driving knowledge capture and direction.`,
    })
  }

  // Pattern 113: Personal Peak Window — recurring high-performance window detected from energy
  // + intentions + log density. Person has a repeatable peak operating slot in their day.
  // Fires when ≥2 energy signals, ≥2 intention signals, and ≥2 log signals all cluster within
  // the same 4-hour window across at least 2 of the last 3 days. Peak window is worth protecting.
  const p113Window = 4 * 60 * 60 * 1000 // 4h window
  const p113ThreeDays = now - 3 * 24 * 60 * 60 * 1000
  const p113Energy    = signals.filter(s => s.source === 'energy'     && s.timestamp > p113ThreeDays)
  const p113Intent    = signals.filter(s => s.source === 'intentions' && s.timestamp > p113ThreeDays)
  const p113Log       = signals.filter(s => s.source === 'log'        && s.timestamp > p113ThreeDays)
  // Group by calendar day, find days where energy+intent+log all cluster in a shared 4h band
  const p113Days = [0, 1, 2].map(daysBack => {
    const dayStart = new Date(now); dayStart.setDate(dayStart.getDate() - daysBack); dayStart.setHours(0,0,0,0)
    const dayEnd   = dayStart.getTime() + 24 * 60 * 60 * 1000
    const dE = p113Energy.filter(s => s.timestamp >= dayStart.getTime() && s.timestamp < dayEnd)
    const dI = p113Intent.filter(s => s.timestamp >= dayStart.getTime() && s.timestamp < dayEnd)
    const dL = p113Log.filter(s => s.timestamp >= dayStart.getTime() && s.timestamp < dayEnd)
    if (dE.length === 0 || dI.length === 0 || dL.length === 0) return false
    // Check if any 4h window contains ≥1 from each source
    const allTs = [...dE, ...dI, ...dL].map(s => s.timestamp).sort((a,b) => a-b)
    return allTs.some(anchor =>
      dE.some(s => s.timestamp >= anchor && s.timestamp < anchor + p113Window) &&
      dI.some(s => s.timestamp >= anchor && s.timestamp < anchor + p113Window) &&
      dL.some(s => s.timestamp >= anchor && s.timestamp < anchor + p113Window)
    )
  })
  const p113ActiveDays = p113Days.filter(Boolean).length
  if (p113ActiveDays >= 2) {
    const p113Conf = Math.min(0.65 + p113ActiveDays * 0.08 + p113Energy.length * 0.02, 0.88)
    patterns.push({
      pattern: 'personal-peak-window',
      confidence: p113Conf,
      suggestedWidget: 'energy',
      suggestedTiming: 'passive',
      reason: `PPEAK: Peak performance window detected across ${p113ActiveDays}/3 recent days. Energy ${p113Energy.length} · Intent ${p113Intent.length} · Log ${p113Log.length} signals cluster in recurring 4h band. Protect this window — it is your repeatable operating slot.`,
    })
  }

  // Pattern 114: Recovery Momentum — active recovery building measurable forward motion.
  // Fires when selfcare + resilience + energy signals are rising in density over the last
  // 48h vs the prior 48h, AND no peak-depletion pattern is active. Recovery is not rest —
  // it is directed restoration with detectable momentum.
  const p114Window48 = 48 * 60 * 60 * 1000
  const p114Recent   = signals.filter(s => s.timestamp > now - p114Window48)
  const p114Prior    = signals.filter(s => s.timestamp > now - 2 * p114Window48 && s.timestamp <= now - p114Window48)
  const p114RecSrc   = (bucket: IntentionSignal[]) => ({
    sc: bucket.filter(s => s.source === 'selfcare').length,
    rs: bucket.filter(s => s.source === 'resilience').length,
    en: bucket.filter(s => s.source === 'energy').length,
  })
  const p114R = p114RecSrc(p114Recent); const p114P = p114RecSrc(p114Prior)
  const p114RecoveryTotal  = p114R.sc + p114R.rs + p114R.en
  const p114PriorTotal     = p114P.sc + p114P.rs + p114P.en
  const p114NoDepletion    = !patterns.some(p => ['physiological-depletion','sleep-debt-accumulation'].includes(p.pattern))
  if (p114RecoveryTotal >= 3 && p114RecoveryTotal > p114PriorTotal && p114NoDepletion) {
    const p114Gain = p114RecoveryTotal - p114PriorTotal
    const p114Conf = Math.min(0.62 + p114Gain * 0.06 + p114RecoveryTotal * 0.03, 0.87)
    patterns.push({
      pattern: 'recovery-momentum',
      confidence: p114Conf,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `RMOM: Recovery momentum active — selfcare ${p114R.sc} + resilience ${p114R.rs} + energy ${p114R.en} signals in 48h (vs ${p114PriorTotal} prior period, +${p114Gain}). No depletion present. Directed restoration building forward velocity.`,
    })
  }

  // Pattern 115: Signal Inception — QIE observing its own observation loop. Fires when
  // qos + memory + journal + intentions signals are all present in the last 24h AND
  // ≥5 distinct sources reported in that window. System is aware of its own signal graph.
  // This is the meta-pattern: the person is operating with conscious awareness of their QOS.
  const p115Window = 24 * 60 * 60 * 1000
  const p115Recent = signals.filter(s => s.timestamp > now - p115Window)
  const p115Sources = new Set(p115Recent.map(s => s.source))
  const p115HasCore = ['qos','memory','journal','intentions'].every(src => p115Sources.has(src as IntentionSignal['source']))
  if (p115HasCore && p115Sources.size >= 5) {
    const p115Conf = Math.min(0.60 + (p115Sources.size - 5) * 0.05 + p115Recent.length * 0.01, 0.90)
    patterns.push({
      pattern: 'signal-inception',
      confidence: p115Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `INCEP: Signal inception active — ${p115Sources.size} distinct sources in 24h (${[...p115Sources].join(', ')}). QOS + memory + journal + intentions all present. QIE is observing its own observation loop. Operating with full system awareness.`,
    })
  }

  // Pattern 116: Focus Depth Arc — journal 100+w + memory capture + planner all fired
  // in a rolling 2h window. Short cognitive depth confirmed: the person is simultaneously
  // writing, capturing, and structuring. Signals: journal + memory + planner in tight band.
  const p116Window = 2 * 60 * 60 * 1000
  const p116Recent = signals.filter(s => s.timestamp > now - p116Window)
  const p116Journal   = p116Recent.filter(s => s.source === 'journal' && (s.metadata?.wordCount ?? 0) >= 100)
  const p116Memory    = p116Recent.filter(s => s.source === 'memory')
  const p116Planner   = p116Recent.filter(s => s.source === 'planner')
  if (p116Journal.length >= 1 && p116Memory.length >= 1 && p116Planner.length >= 1) {
    const p116Conf = Math.min(0.65 + p116Journal.length * 0.06 + p116Memory.length * 0.04 + p116Planner.length * 0.04, 0.85)
    patterns.push({
      pattern: 'focus-depth-arc',
      confidence: p116Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `FDEP: Focus depth arc active — journal ${p116Journal.length} (100+w) + memory ${p116Memory.length} + planner ${p116Planner.length} in 2h window. Cognitive writing, capture, and structure aligned. Deep execution window confirmed.`,
    })
  }

  // Pattern 117: Sleep Signal Anchor — first log entry after 07:00 + energy check-in
  // before 09:00. Biological morning anchor confirmed. Person is grounding their day in
  // biological signal before cognitive load. Steady operating baseline established.
  const p117Today  = new Date(); p117Today.setHours(0, 0, 0, 0)
  const p117TodayMs = p117Today.getTime()
  const p117After7  = p117TodayMs + 7 * 60 * 60 * 1000
  const p117Before9 = p117TodayMs + 9 * 60 * 60 * 1000
  const p117Morning  = signals.filter(s => s.timestamp >= p117After7 && s.timestamp < p117Before9)
  const p117HasFirst = signals.some(s => s.timestamp >= p117After7 && s.timestamp < p117TodayMs + 24 * 60 * 60 * 1000)
  const p117Energy   = p117Morning.filter(s => s.source === 'energy')
  const p117Log      = p117Morning.filter(s => s.source === 'log')
  if (p117HasFirst && p117Energy.length >= 1 && (p117Log.length + p117Energy.length) >= 2) {
    const p117Conf = Math.min(0.68 + p117Energy.length * 0.05 + p117Morning.length * 0.02, 0.82)
    patterns.push({
      pattern: 'sleep-signal-anchor',
      confidence: p117Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `SANCH: Sleep signal anchor confirmed — first entry after 07:00, energy check-in before 09:00. Biological baseline grounded before cognitive load. ${p117Morning.length} morning signals detected. Steady anchor active.`,
    })
  }

  // Pattern 118: Care Intelligence Loop — selfcare + memory capture + journal all in
  // the same 24h window. Body-mind knowledge integration: the person is simultaneously
  // caring for the physical substrate and encoding the experience into structured memory
  // and written reflection. Mind-body knowledge loop closed.
  const p118Window = 24 * 60 * 60 * 1000
  const p118Recent   = signals.filter(s => s.timestamp > now - p118Window)
  const p118Selfcare = p118Recent.filter(s => s.source === 'selfcare')
  const p118Memory   = p118Recent.filter(s => s.source === 'memory')
  const p118Journal  = p118Recent.filter(s => s.source === 'journal')
  if (p118Selfcare.length >= 1 && p118Memory.length >= 1 && p118Journal.length >= 1) {
    const p118Conf = Math.min(0.62 + p118Selfcare.length * 0.05 + p118Memory.length * 0.05 + p118Journal.length * 0.04, 0.80)
    patterns.push({
      pattern: 'care-intelligence-loop',
      confidence: p118Conf,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `CINTEL: Care intelligence loop active — selfcare ${p118Selfcare.length} + memory ${p118Memory.length} + journal ${p118Journal.length} in 24h. Body-mind knowledge integration confirmed. Physical care feeding cognitive encoding and reflective output.`,
    })
  }

  // Pattern 119: Morning Coherence Arc — energy check-in + planner entry + intentions
  // all confirmed in the morning window (before 10:00 local). Full dawn ramp: body read,
  // plan set, direction confirmed. Structured launch baseline active before cognitive load.
  const p119Today = new Date(); p119Today.setHours(0, 0, 0, 0)
  const p119TodayMs = p119Today.getTime()
  const p119Window = p119TodayMs + 10 * 60 * 60 * 1000 // before 10:00
  const p119Morning = signals.filter(s => s.timestamp >= p119TodayMs && s.timestamp < p119Window)
  const p119Energy    = p119Morning.filter(s => s.source === 'energy')
  const p119Planner   = p119Morning.filter(s => s.source === 'planner')
  const p119Intention = p119Morning.filter(s => s.source === 'intentions')
  if (p119Energy.length >= 1 && p119Planner.length >= 1 && p119Intention.length >= 1) {
    const p119Total = p119Energy.length + p119Planner.length + p119Intention.length
    const p119Conf = Math.min(0.65 + p119Total * 0.04, 0.87)
    patterns.push({
      pattern: 'morning-coherence-arc',
      confidence: p119Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `MCOHERE: Morning coherence arc active — energy ${p119Energy.length} + planner ${p119Planner.length} + intentions ${p119Intention.length} all before 10:00. Body read, plan set, direction confirmed. Dawn execution baseline locked.`,
    })
  }

  // Pattern 120: Signal Density Peak — 6+ distinct signal sources active in a 12h
  // rolling window. Maximum operating bandwidth confirmed. Full-spectrum engagement
  // across physiological, cognitive, and structural channels simultaneously.
  const p120Window = 12 * 60 * 60 * 1000
  const p120Recent = signals.filter(s => s.timestamp > now - p120Window)
  const p120Sources = new Set(p120Recent.map(s => s.source))
  if (p120Sources.size >= 6) {
    const p120Conf = Math.min(0.68 + (p120Sources.size - 6) * 0.04, 0.90)
    patterns.push({
      pattern: 'signal-density-peak',
      confidence: p120Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `SIGPEAK: Signal density peak — ${p120Sources.size} distinct sources active in 12h: ${[...p120Sources].join(' · ')}. Full-spectrum operating bandwidth confirmed. Maximum engagement breadth active.`,
    })
  }

  // Pattern 121: Physiological Coherence Window — energy=high + selfcare 2+ + positive
  // mood + memory capture all in a 12h window. Physical substrate and cognitive encoding
  // simultaneously at peak. Body-mind coherence confirmed across all primary channels.
  const p121Window = 12 * 60 * 60 * 1000
  const p121Recent = signals.filter(s => s.timestamp > now - p121Window)
  const p121Energy   = p121Recent.filter(s => s.source === 'energy' && s.signal === 'high')
  const p121Selfcare = p121Recent.filter(s => s.source === 'selfcare')
  const p121Mood     = p121Recent.filter(s => s.source === 'mood' && ['energized', 'hopeful', 'excited', 'calm'].includes(s.signal))
  const p121Memory   = p121Recent.filter(s => s.source === 'memory')
  if (p121Energy.length >= 1 && p121Selfcare.length >= 2 && p121Mood.length >= 1 && p121Memory.length >= 1) {
    const p121Conf = Math.min(0.70 + p121Selfcare.length * 0.04 + p121Memory.length * 0.03, 0.88)
    patterns.push({
      pattern: 'physiological-coherence-window',
      confidence: p121Conf,
      suggestedWidget: 'energy',
      suggestedTiming: 'passive',
      reason: `PCOHERE: Physiological coherence window active — energy=high + selfcare ${p121Selfcare.length} + positive mood ${p121Mood.length} + memory ${p121Memory.length} in 12h. Physical and cognitive substrate at peak simultaneously. Body-mind coherence window confirmed.`,
    })
  }

  // Pattern 122: Action-to-Memory Loop — planner/intentions + memory capture in a 6h
  // rolling window. Execution crystallized immediately into retrievable knowledge. The
  // fastest knowledge compression pathway: action → encoding → archive in one session.
  const p122Window    = 6 * 60 * 60 * 1000
  const p122Recent    = signals.filter(s => s.timestamp > now - p122Window)
  const p122Planner   = p122Recent.filter(s => s.source === 'planner')
  const p122Intention = p122Recent.filter(s => s.source === 'intentions')
  const p122Memory    = p122Recent.filter(s => s.source === 'memory')
  const p122Action    = p122Planner.length + p122Intention.length
  if (p122Action >= 1 && p122Memory.length >= 1) {
    const p122Conf = Math.min(0.64 + p122Memory.length * 0.05 + p122Action * 0.03, 0.86)
    patterns.push({
      pattern: 'action-to-memory-loop',
      confidence: p122Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `ACTMEM: Action-to-memory loop — planner ${p122Planner.length} + intentions ${p122Intention.length} → memory ${p122Memory.length} in 6h. Execution crystallized into retrievable knowledge. Action → encoding → archive pipeline confirmed.`,
    })
  }

  // Pattern 123: Sustained Resilience Arc — resilience signals on 3+ distinct days within
  // a 7-day window. Not episodic coping — a structural durability pattern. Repeated
  // recovery across a week confirms built-in operational resilience, not single response.
  const p123Window  = 7 * 24 * 60 * 60 * 1000
  const p123Recent  = signals.filter(s => s.timestamp > now - p123Window && s.source === 'resilience')
  const p123Days    = new Set(p123Recent.map(s => new Date(s.timestamp).toDateString()))
  if (p123Days.size >= 3) {
    const p123Conf = Math.min(0.62 + (p123Days.size - 3) * 0.06, 0.86)
    patterns.push({
      pattern: 'sustained-resilience-arc',
      confidence: p123Conf,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `RECARC: Sustained resilience arc — resilience active on ${p123Days.size} distinct days in 7d (${p123Recent.length} total signals). Structural durability confirmed. Not episodic — a repeating operational recovery pattern.`,
    })
  }

  // Pattern 124: Mood-Energy Convergence — positive mood + high/moderate energy + selfcare
  // all in an 8h window. Physical substrate and affective state simultaneously aligned.
  // Rarest dual-substrate peak: body and emotional condition both confirm optimal state.
  const p124Window = 8 * 60 * 60 * 1000
  const p124Recent = signals.filter(s => s.timestamp > now - p124Window)
  const p124Mood   = p124Recent.filter(s => s.source === 'mood' && ['energized', 'hopeful', 'excited', 'calm', 'happy'].includes(s.signal))
  const p124Energy = p124Recent.filter(s => s.source === 'energy' && ['high', 'moderate'].includes(s.signal))
  const p124Care   = p124Recent.filter(s => s.source === 'selfcare')
  if (p124Mood.length >= 1 && p124Energy.length >= 1 && p124Care.length >= 1) {
    const p124Conf = Math.min(0.67 + p124Care.length * 0.04 + p124Mood.length * 0.03, 0.88)
    patterns.push({
      pattern: 'mood-energy-convergence',
      confidence: p124Conf,
      suggestedWidget: 'energy',
      suggestedTiming: 'passive',
      reason: `MOEARC: Mood-energy convergence — mood=${p124Mood[0].signal} + energy=${p124Energy[0].signal} + selfcare ${p124Care.length} in 8h. Physical and affective substrates simultaneously aligned. Dual-substrate peak confirmed.`,
    })
  }

  // Pattern 125: Evening Reflection Loop — journal entry after 18:00 UTC + memory capture +
  // intentions all within the same calendar day. The system closes itself each evening:
  // action reviewed, memory encoded, intention acknowledged. Daily loop completion confirmed.
  const p125TodayStart = new Date(); p125TodayStart.setHours(0, 0, 0, 0)
  const p125EveningStart = new Date(); p125EveningStart.setHours(18, 0, 0, 0)
  const p125TodayMs = p125TodayStart.getTime()
  const p125EveMs   = p125EveningStart.getTime()
  const p125Journal   = signals.filter(s => s.timestamp >= p125EveMs && s.source === 'journal')
  const p125Memory    = signals.filter(s => s.timestamp >= p125TodayMs && s.source === 'memory')
  const p125Intention = signals.filter(s => s.timestamp >= p125TodayMs && s.source === 'intentions')
  if (p125Journal.length >= 1 && p125Memory.length >= 1 && p125Intention.length >= 1) {
    const p125Conf = Math.min(0.65 + p125Journal.length * 0.04 + p125Memory.length * 0.03, 0.87)
    patterns.push({
      pattern: 'evening-reflection-loop',
      confidence: p125Conf,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `EVEFL: Evening reflection loop — journal ${p125Journal.length} after 18:00 + memory ${p125Memory.length} + intentions ${p125Intention.length} today. Loop closed: reflection → encoding → acknowledgment. Daily completion confirmed.`,
    })
  }

  // Pattern 126: Weekly Rhythm Anchor — any signal activity on 5+ of the last 7 calendar
  // days. Not streaks, not scores. Structural recurrence. The system has taken root in the
  // week — not as discipline, but as operating rhythm. Rhythm confirmed.
  const p126Window7d = 7 * 24 * 60 * 60 * 1000
  const p126Recent   = signals.filter(s => s.timestamp > now - p126Window7d)
  const p126Days     = new Set(p126Recent.map(s => new Date(s.timestamp).toDateString()))
  if (p126Days.size >= 5) {
    const p126Conf = Math.min(0.68 + (p126Days.size - 5) * 0.06, 0.88)
    patterns.push({
      pattern: 'weekly-rhythm-anchor',
      confidence: p126Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `WEEKA: Weekly rhythm anchor — ${p126Days.size}/7 days active in rolling 7d window. Structural recurrence confirmed. Operating rhythm established — not episodic engagement, but persistent weekly presence.`,
    })
  }

  // Pattern 127: Depth-Breadth Convergence — meta-pattern. P116 (focus-depth-arc) and P120
  // (signal-density-peak) co-active in the same analysis pass. Deep single-domain execution
  // and full-spectrum breadth simultaneously confirmed. Both modes live at once — the rarest
  // dual-mode state: depth without tunnel, breadth without scatter.
  const p127FocusDepth   = patterns.find(p => p.pattern === 'focus-depth-arc')
  const p127SignalDensity = patterns.find(p => p.pattern === 'signal-density-peak')
  if (p127FocusDepth && p127SignalDensity) {
    const p127Conf = Math.min(0.70 + (p127FocusDepth.confidence + p127SignalDensity.confidence) * 0.10, 0.90)
    patterns.push({
      pattern: 'depth-breadth-convergence',
      confidence: p127Conf,
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `DEPBR: Depth-breadth convergence — focus-depth-arc (${Math.round(p127FocusDepth.confidence * 100)}% conf) + signal-density-peak (${Math.round(p127SignalDensity.confidence * 100)}% conf) co-active. Deep execution and full-spectrum breadth confirmed simultaneously. Both modes live at once.`,
    })
  }

  // Pattern 128: Morning Intention Lock — intentions + planner + log all fire in the
  // 06:00–10:00 window on the current day. Cognitive OS booted at day's first moment.
  // The person is structuring direction, plan, and field signal in a single morning band.
  // Distinct from P119 (morning-coherence-arc: energy+planner+intentions) — P128 adds log field signal
  // and narrows to the 06:00 start, confirming field presence alongside structural intent.
  const p128Today = new Date(); p128Today.setHours(0, 0, 0, 0)
  const p128Morning6  = p128Today.getTime() + 6 * 60 * 60 * 1000
  const p128Morning10 = p128Today.getTime() + 10 * 60 * 60 * 1000
  const p128MorningSig  = signals.filter(s => s.timestamp >= p128Morning6 && s.timestamp < p128Morning10)
  const p128Intentions  = p128MorningSig.filter(s => s.source === 'intentions')
  const p128Planner     = p128MorningSig.filter(s => s.source === 'planner')
  const p128Log         = p128MorningSig.filter(s => s.source === 'log')
  if (p128Intentions.length >= 1 && p128Planner.length >= 1 && p128Log.length >= 1 && hour < 14) {
    const p128Conf = Math.min(0.70 + (p128Intentions.length - 1) * 0.05 + (p128Planner.length - 1) * 0.04 + (p128Log.length - 1) * 0.03, 0.88)
    patterns.push({
      pattern: 'morning-intention-lock',
      confidence: p128Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `MINTLK: Morning intention lock — intentions ${p128Intentions.length} + planner ${p128Planner.length} + log ${p128Log.length} in 06:00–10:00 window. Cognitive OS booted at day's first moment. Direction, structure, and field signal aligned before momentum builds.`,
    })
  }

  // Pattern 129: Multi-Day Care Arc — selfcare signals present on 3+ consecutive calendar
  // days. Restoration is a maintained practice, not a reaction to depletion. Sustained
  // body protocol confirmed across multiple days.
  // Distinct from P49 (care-momentum: 2+ same day), P118 (care-intelligence-loop: body+mind+writing in 24h),
  // P123 (sustained-resilience-arc: resilience source, not selfcare). P129 is pure selfcare channel continuity.
  const p129Window7d = 7 * 24 * 60 * 60 * 1000
  const p129SelfcareSignals = signals.filter(s => s.source === 'selfcare' && s.timestamp > now - p129Window7d)
  const p129DaySet: Record<string, boolean> = {}
  p129SelfcareSignals.forEach(s => {
    const d = new Date(s.timestamp)
    const ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    p129DaySet[ds] = true
  })
  const p129DaysSorted = Object.keys(p129DaySet).sort()
  let p129ConsecutiveStreak = 0
  let p129MaxStreak = 0
  for (let i = 0; i < p129DaysSorted.length; i++) {
    if (i === 0) { p129ConsecutiveStreak = 1 }
    else {
      const prev = new Date(p129DaysSorted[i - 1]).getTime()
      const curr = new Date(p129DaysSorted[i]).getTime()
      const diffDays = Math.round((curr - prev) / 86400000)
      if (diffDays === 1) p129ConsecutiveStreak++
      else p129ConsecutiveStreak = 1
    }
    if (p129ConsecutiveStreak > p129MaxStreak) p129MaxStreak = p129ConsecutiveStreak
  }
  if (p129MaxStreak >= 3) {
    const p129Conf = Math.min(0.72 + (p129MaxStreak - 3) * 0.06, 0.90)
    patterns.push({
      pattern: 'multi-day-care-arc',
      confidence: p129Conf,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `MARC: Multi-day care arc — ${p129MaxStreak} consecutive days with active care signals. Restoration is a maintained practice, not a reaction. The body is a consistent priority.`,
    })
  }

  // Pattern 130: Cognitive Output Continuity — journal entries detected on 4+ distinct
  // calendar days in the last 7 days. Writing is not an event — it is an operating
  // condition. Sustained articulation channel confirmed across the week.
  // Distinct from P126 (weekly-rhythm-anchor: any source, 5+/7d). P130 is pure writing-channel continuity.
  const p130Window7d = 7 * 24 * 60 * 60 * 1000
  const p130JournalSignals = signals.filter(s => s.source === 'journal' && s.timestamp > now - p130Window7d)
  const p130JournalDays = new Set(
    p130JournalSignals.map(s => {
      const d = new Date(s.timestamp)
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    })
  )
  if (p130JournalDays.size >= 4) {
    const p130Conf = Math.min(0.68 + (p130JournalDays.size - 4) * 0.07, 0.88)
    patterns.push({
      pattern: 'cognitive-output-continuity',
      confidence: p130Conf,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `COGCONT: Cognitive output continuity — journal entries on ${p130JournalDays.size}/7 days. Writing is not an event — it is an operating condition. Sustained articulation channel confirmed.`,
    })
  }

  // Pattern 131: Daily Coherence Seal — both a morning launch AND an evening close
  // detected on the same calendar day. The day opened with intention; it closed with
  // reflection. Morning launch = P128 (morning-intention-lock) OR P119 (morning-coherence-arc).
  // Evening close = P125 (evening-reflection-loop) OR P79 (evening-coherence-close).
  // This is the full-day coherence circuit: booted at dawn, sealed at dusk.
  const p131Today = new Date(); p131Today.setHours(0, 0, 0, 0)
  const p131TodayMs = p131Today.getTime()
  const p131TodayEnd = p131TodayMs + 24 * 60 * 60 * 1000
  const p131TodaySignals = signals.filter(s => s.timestamp >= p131TodayMs && s.timestamp < p131TodayEnd)
  const p131MorningLaunch = p131TodaySignals.some(s =>
    (s.source === 'intentions' || s.source === 'planner') && s.signal.includes('morning')
  ) || patterns.some(p => p.pattern === 'morning-intention-lock' || p.pattern === 'morning-coherence-arc')
  const p131EveningClose = p131TodaySignals.some(s =>
    s.source === 'journal' && s.signal.includes('evening')
  ) || patterns.some(p => p.pattern === 'evening-reflection-loop' || p.pattern === 'evening-coherence-close')
  if (p131MorningLaunch && p131EveningClose && hour >= 20) {
    const p131Conf = Math.min(0.75 + (p131TodaySignals.length * 0.01), 0.92)
    patterns.push({
      pattern: 'daily-coherence-seal',
      confidence: p131Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `DCSAL: Daily coherence seal — morning launch and evening close both confirmed today. The circuit is complete. Day opened from intention, sealed in reflection. This is not one good day — this is the practice becoming the protocol.`,
    })
  }

  // Pattern 132: Quantum Rhythm Lock — P126 (weekly-rhythm-anchor) + P130 (cognitive-output-continuity)
  // + P56 (circadian-anchor) all simultaneously active. Weekly cadence, daily writing, and
  // circadian anchoring all confirmed at once. The full temporal operating system is live.
  const p132HasWeeklyRhythm = patterns.some(p => p.pattern === 'weekly-rhythm-anchor')
  const p132HasCogOutput    = patterns.some(p => p.pattern === 'cognitive-output-continuity')
  const p132HasCircadian    = patterns.some(p => p.pattern === 'circadian-anchor')
  if (p132HasWeeklyRhythm && p132HasCogOutput && p132HasCircadian) {
    const p132WeekConf   = patterns.find(p => p.pattern === 'weekly-rhythm-anchor')?.confidence ?? 0.72
    const p132CogConf    = patterns.find(p => p.pattern === 'cognitive-output-continuity')?.confidence ?? 0.72
    const p132CircConf   = patterns.find(p => p.pattern === 'circadian-anchor')?.confidence ?? 0.72
    const p132Conf = Math.min((p132WeekConf + p132CogConf + p132CircConf) / 3 + 0.05, 0.90)
    patterns.push({
      pattern: 'quantum-rhythm-lock',
      confidence: p132Conf,
      suggestedWidget: 'planner',
      suggestedTiming: 'passive',
      reason: `QLOCK: Quantum rhythm lock — weekly-rhythm-anchor + cognitive-output-continuity + circadian-anchor all simultaneously active. The full temporal OS is live: weekly cadence, daily writing, circadian anchoring. Rhythm is not a habit — it is infrastructure.`,
    })
  }

  // Pattern 133: Biofield Integration Peak — P129 (multi-day-care-arc) + P124 (mood-energy-convergence)
  // both active. Sustained body care and mood-energy alignment confirmed simultaneously.
  // The biological and emotional fields are integrated and mutually reinforcing.
  const p133HasCareArc       = patterns.some(p => p.pattern === 'multi-day-care-arc')
  const p133HasMoodEnergy    = patterns.some(p => p.pattern === 'mood-energy-convergence')
  if (p133HasCareArc && p133HasMoodEnergy) {
    const p133CareConf  = patterns.find(p => p.pattern === 'multi-day-care-arc')?.confidence ?? 0.72
    const p133MoodConf  = patterns.find(p => p.pattern === 'mood-energy-convergence')?.confidence ?? 0.72
    const p133Conf = Math.min((p133CareConf + p133MoodConf) / 2 + 0.06, 0.88)
    patterns.push({
      pattern: 'biofield-integration-peak',
      confidence: p133Conf,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `BFINT: Biofield integration peak — multi-day care arc + mood-energy convergence both active. The biological and emotional fields are integrated and mutually reinforcing. Care sustains energy. Energy enables care.`,
    })
  }

  // Pattern 134: Integrated Signal Arc — all four cognitive channels (journal + memory + planner + intentions)
  // active within the same 4-hour window, AND operated on 4+ consecutive calendar days.
  // This is multi-channel temporal synchrony: every articulation tool firing in coordination.
  // Not concurrent use — concurrent integration. The OS is not running tasks; it is running itself.
  const p134FourHours = 4 * 60 * 60 * 1000
  const p134WindowEnd = now
  const p134WindowStart = now - p134FourHours
  const p134WindowSignals = signals.filter(s => s.timestamp >= p134WindowStart && s.timestamp <= p134WindowEnd)
  const p134HasJournal    = p134WindowSignals.some(s => s.source === 'journal')
  const p134HasMemory     = p134WindowSignals.some(s => s.source === 'memory')
  const p134HasPlanner    = p134WindowSignals.some(s => s.source === 'planner')
  const p134HasIntentions = p134WindowSignals.some(s => s.source === 'intentions')
  // Also check consecutive active days (any signal from any source)
  const p134DaySet = new Set<string>()
  signals.filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000).forEach(s => {
    p134DaySet.add(new Date(s.timestamp).toISOString().slice(0, 10))
  })
  const p134SortedDays = Array.from(p134DaySet).sort().reverse()
  let p134ConsecutiveDays = 0
  if (p134SortedDays.length > 0) {
    const todayStr = new Date().toISOString().slice(0, 10)
    if (p134SortedDays[0] === todayStr || p134SortedDays[0] === new Date(now - 86400000).toISOString().slice(0, 10)) {
      p134ConsecutiveDays = 1
      for (let i = 1; i < p134SortedDays.length; i++) {
        const prev = new Date(p134SortedDays[i - 1])
        const curr = new Date(p134SortedDays[i])
        const diffDays = Math.round((prev.getTime() - curr.getTime()) / 86400000)
        if (diffDays === 1) { p134ConsecutiveDays++ } else { break }
      }
    }
  }
  if (p134HasJournal && p134HasMemory && p134HasPlanner && p134HasIntentions && p134ConsecutiveDays >= 4) {
    const channelConf = 0.70
    const continuityBonus = Math.min((p134ConsecutiveDays - 4) * 0.03, 0.12)
    const p134Conf = Math.min(channelConf + continuityBonus, 0.88)
    patterns.push({
      pattern: 'integrated-signal-arc',
      confidence: p134Conf,
      suggestedWidget: 'journal',
      suggestedTiming: 'passive',
      reason: `INTARC: Integrated signal arc — journal · memory · planner · intentions all active within 4h window. ${p134ConsecutiveDays} consecutive active days. Every cognitive channel synchronized. Not parallel tasks — a unified operating state.`,
    })
  }

  // Pattern 135: Deep Recovery Protocol — P117 (sleep-signal-anchor) + P129 (multi-day-care-arc)
  // simultaneously active while energy is recovering from low or depleted state.
  // The person is not passively resting — they are running a deliberate recovery sequence:
  // sleep anchored, care sustained over multiple days, energy field climbing. Protocol, not rest.
  const p135HasSleepAnchor = patterns.some(p => p.pattern === 'sleep-signal-anchor')
  const p135HasCareArc     = patterns.some(p => p.pattern === 'multi-day-care-arc')
  // Use state.userState (the stored state, like every other pattern above) —
  // the local `userState` const is not declared until further down, so reading
  // the bare `userState` here is a temporal-dead-zone access that throws
  // "Cannot access 'userState' before initialization" and crashes the app.
  const p135EnergyState    = state.userState.energy
  const p135Recovering     = p135EnergyState === 'low' || p135EnergyState === 'moderate'
  if (p135HasSleepAnchor && p135HasCareArc && p135Recovering) {
    const sleepConf = patterns.find(p => p.pattern === 'sleep-signal-anchor')?.confidence ?? 0.72
    const careConf  = patterns.find(p => p.pattern === 'multi-day-care-arc')?.confidence  ?? 0.72
    const energyBonus = p135EnergyState === 'moderate' ? 0.06 : 0.02
    const p135Conf = Math.min((sleepConf + careConf) / 2 + energyBonus, 0.86)
    patterns.push({
      pattern: 'deep-recovery-protocol',
      confidence: p135Conf,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `DREC: Deep recovery protocol — sleep-signal-anchor + multi-day-care-arc active. Energy: ${p135EnergyState}. Sleep anchored. Care sustained. The field is recharging under a structured protocol. Rest is the work.`,
    })
  }

  // Pattern 136: Quantum Field Alignment — P131 (daily-coherence-seal) + P132 (quantum-rhythm-lock)
  // + P133 (biofield-integration-peak) all simultaneously active.
  // The complete operational field is live: daily circuit sealed, temporal OS running,
  // biological and emotional fields integrated. Every dimension aligned — temporal, intentional, biological.
  // This is not a peak event. This is the operating system arriving at its baseline.
  const p136HasDailyCoherence   = patterns.some(p => p.pattern === 'daily-coherence-seal')
  const p136HasQuantumRhythm    = patterns.some(p => p.pattern === 'quantum-rhythm-lock')
  const p136HasBiofieldIntegration = patterns.some(p => p.pattern === 'biofield-integration-peak')
  if (p136HasDailyCoherence && p136HasQuantumRhythm && p136HasBiofieldIntegration) {
    const sealConf    = patterns.find(p => p.pattern === 'daily-coherence-seal')?.confidence    ?? 0.80
    const rhythmConf  = patterns.find(p => p.pattern === 'quantum-rhythm-lock')?.confidence     ?? 0.80
    const biofConf    = patterns.find(p => p.pattern === 'biofield-integration-peak')?.confidence ?? 0.80
    const p136Conf = Math.min((sealConf + rhythmConf + biofConf) / 3 + 0.07, 0.94)
    patterns.push({
      pattern: 'quantum-field-alignment',
      confidence: p136Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QFIELD: Quantum field alignment — daily-coherence-seal + quantum-rhythm-lock + biofield-integration-peak all simultaneously active. Complete operational field live: temporal OS running · daily circuit sealed · biological and emotional fields integrated. This is the baseline, not the exception.`,
    })
  }

  const userState = calculateUserState(signals, now)

  // Pattern 137: Quantum Coherence Peak — P136 (quantum-field-alignment) active AND UserIndex overall ≥ 60.
  // Field alignment is the prerequisite; coherence is the threshold. Not merely aligned —
  // operating above the quantitative integration ceiling. The OS is no longer stabilizing. It is transmitting.
  const p137HasFieldAlignment = patterns.some(p => p.pattern === 'quantum-field-alignment')
  const p137UserIndexSnapshot = computeUserIndex(signals)
  if (p137HasFieldAlignment && p137UserIndexSnapshot.overall >= 60) {
    const fieldConf = patterns.find(p => p.pattern === 'quantum-field-alignment')?.confidence ?? 0.85
    const indexBonus = Math.min((p137UserIndexSnapshot.overall - 60) * 0.005, 0.06)
    const p137Conf = Math.min(fieldConf + indexBonus, 0.96)
    patterns.push({
      pattern: 'quantum-coherence-peak',
      confidence: p137Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QCOHERE: Quantum coherence peak — quantum-field-alignment active AND UserIndex ${p137UserIndexSnapshot.overall} ≥ 60. The field is aligned AND the system is operating above the coherence ceiling. All dimensions integrating. The OS is transmitting.`,
    })
  }

  // Pattern 138: Signal Matrix Saturation — all 6 UserIndex dimensions (engagement, emotional,
  // intentional, social, selfCare, cognitive) each ≥ 30 simultaneously.
  // Full-dimensional signal presence. No channel dark. Every dimension of the person active.
  const p138Dims = computeUserIndex(signals).dimensions
  const p138AllSaturated =
    p138Dims.engagement >= 30 &&
    p138Dims.emotional   >= 30 &&
    p138Dims.intentional >= 30 &&
    p138Dims.social      >= 30 &&
    p138Dims.selfCare    >= 30 &&
    p138Dims.cognitive   >= 30
  if (p138AllSaturated) {
    const minDim = Math.min(
      p138Dims.engagement, p138Dims.emotional, p138Dims.intentional,
      p138Dims.social, p138Dims.selfCare, p138Dims.cognitive
    )
    const p138Conf = Math.min(0.68 + (minDim - 30) * 0.005, 0.88)
    patterns.push({
      pattern: 'signal-matrix-saturation',
      confidence: p138Conf,
      suggestedWidget: 'userMetrics',
      suggestedTiming: 'passive',
      reason: `SIGMAT: Signal matrix saturation — all six UserIndex dimensions each ≥ 30 simultaneously. ENG: ${p138Dims.engagement} · EMO: ${p138Dims.emotional} · INT: ${p138Dims.intentional} · SOC: ${p138Dims.social} · CARE: ${p138Dims.selfCare} · COG: ${p138Dims.cognitive}. No channel dark. Full-dimensional presence.`,
    })
  }

  // Pattern 139: Temporal-Biofield Sync — morning-coherence-arc + daily-coherence-seal +
  // biofield-integration-peak all simultaneously active. Time and biology in sync on the same day.
  // Not field alignment (which requires rhythm lock too) — this is the temporal+biological pair:
  // the morning coherence launched the day, the daily seal closed it, and the biological field stayed integrated.
  const p139HasMorningCoherence = patterns.some(p => p.pattern === 'morning-coherence-arc')
  const p139HasDailyCoherence   = patterns.some(p => p.pattern === 'daily-coherence-seal')
  const p139HasBiofieldIntegration = patterns.some(p => p.pattern === 'biofield-integration-peak')
  if (p139HasMorningCoherence && p139HasDailyCoherence && p139HasBiofieldIntegration) {
    const morningConf  = patterns.find(p => p.pattern === 'morning-coherence-arc')?.confidence   ?? 0.72
    const sealConf     = patterns.find(p => p.pattern === 'daily-coherence-seal')?.confidence    ?? 0.72
    const biofieldConf = patterns.find(p => p.pattern === 'biofield-integration-peak')?.confidence ?? 0.72
    const p139Conf = Math.min((morningConf + sealConf + biofieldConf) / 3 + 0.08, 0.90)
    patterns.push({
      pattern: 'temporal-biofield-sync',
      confidence: p139Conf,
      suggestedWidget: 'selfcare',
      suggestedTiming: 'passive',
      reason: `TBIOF: Temporal-biofield sync — morning-coherence-arc + daily-coherence-seal + biofield-integration-peak all active. Time and biology synchronized within one operating window. The day launched from clarity, sealed in reflection, while the biological field stayed integrated throughout.`,
    })
  }

  // Pattern 140: Physiological Presence Arc — morning mood check-in (before 12:00) + selfcare
  // completion + evening mood check-in (after 17:00) all within the same 24h window.
  // The biological loop from signal to signal: the person was present at dawn and at dusk.
  // Distinct from P124 (mood-energy-convergence): P140 requires temporal spread — morning AND evening.
  const p140MorningMood = recentSignals.find(s => s.source === 'mood' && new Date(s.timestamp).getHours() < 12)
  const p140HasSelfcare = recentSignals.some(s => s.source === 'selfcare')
  const p140EveningMood = recentSignals.find(s => s.source === 'mood' && new Date(s.timestamp).getHours() >= 17)
  if (p140MorningMood && p140HasSelfcare && p140EveningMood) {
    const selfcareCount = recentSignals.filter(s => s.source === 'selfcare').length
    const spreadBonus = Math.min(selfcareCount * 0.03, 0.10)
    const p140Conf = Math.min(0.70 + spreadBonus, 0.88)
    patterns.push({
      pattern: 'physiological-presence-arc',
      confidence: p140Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `PHYARC: Physiological presence arc — morning mood signal + selfcare (${selfcareCount} acts) + evening mood signal all present within 24h. Biological loop confirmed: the field was present from dawn to dusk.`,
    })
  }

  // Pattern 141: Quantum Signal Emergence — quantum-coherence-peak pattern has fired 3+ times
  // within the 7-day signal window. Not a peak anymore — a repeating pattern. The system has
  // stabilized at its highest coherence state. This is emergence: the exception becomes the norm.
  const weekMs = 7 * 24 * 60 * 60 * 1000
  const weekSignals141 = signals.filter(s => now - s.timestamp < weekMs)
  const coherencePeakCount = weekSignals141.filter(
    s => s.source === 'energy' && s.signal === 'quantum_coherence_peak'
  ).length
  if (coherencePeakCount >= 3) {
    const countBonus = Math.min((coherencePeakCount - 3) * 0.04, 0.12)
    const p141Conf = Math.min(0.72 + countBonus, 0.90)
    patterns.push({
      pattern: 'quantum-signal-emergence',
      confidence: p141Conf,
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QEMERG: Quantum signal emergence — quantum-coherence-peak has fired ${coherencePeakCount}× in the last 7 days. The exception is becoming the baseline. The OS has stabilized above the coherence ceiling.`,
    })
  }

  // Pattern 142: Adaptive Signal Web — all 6 UserIndex dimensions ≥ 20 + 8+ unique sources
  // active in 7d + 5+ active patterns simultaneously. The full web of signals held simultaneously.
  // Not merely coherent — structurally diverse AND dimensionally present AND pattern-rich at once.
  const p142IndexSnapshot = computeUserIndex(signals)
  const p142Dims = p142IndexSnapshot.dimensions
  const p142AllDimsPresent =
    p142Dims.engagement >= 20 && p142Dims.emotional  >= 20 &&
    p142Dims.intentional >= 20 && p142Dims.social     >= 20 &&
    p142Dims.selfCare    >= 20 && p142Dims.cognitive  >= 20
  const weekSignals142 = signals.filter(s => now - s.timestamp < weekMs)
  const p142UniqueSources = new Set(weekSignals142.map(s => s.source)).size
  if (p142AllDimsPresent && p142UniqueSources >= 8 && patterns.length >= 5) {
    const webDepth = Math.min((patterns.length - 5) * 0.02 + (p142UniqueSources - 8) * 0.03, 0.14)
    const p142Conf = Math.min(0.75 + webDepth, 0.92)
    patterns.push({
      pattern: 'adaptive-signal-web',
      confidence: p142Conf,
      suggestedWidget: 'userMetrics',
      suggestedTiming: 'passive',
      reason: `SIGEWEB: Adaptive signal web — all 6 UserIndex dimensions ≥ 20 · ${p142UniqueSources} unique sources active in 7d · ${patterns.length} active patterns. The full web of signals is live simultaneously. No dimension dark. No channel unengaged.`,
    })
  }

  // Pattern 143: Circadian Signal Lock — three circadian windows all active in 24h with no depletion.
  // Morning (pre-10:00) + afternoon (12:00–17:00) + evening (post-18:00) — all three arc windows
  // live. Not just two. All three. The biological clock is locked to the OS signal rhythm.
  // Distinct from P140 (physiological-presence-arc): P140 requires mood AND selfcare AND mood at
  // dawn/dusk. P143 fires on ANY signal in each window — the arc is about engagement breadth, not
  // biofield depth. Complementary patterns; together they confirm both presence AND engagement.
  const { energy: currentEnergyP143 } = calculateUserState(signals, now)
  const p143MorningSignal = recentSignals.find(s => new Date(s.timestamp).getHours() < 10)
  const p143AfternoonSignal = recentSignals.find(s => {
    const h = new Date(s.timestamp).getHours()
    return h >= 12 && h < 17
  })
  const p143EveningSignal = recentSignals.find(s => new Date(s.timestamp).getHours() >= 18)
  if (p143MorningSignal && p143AfternoonSignal && p143EveningSignal && currentEnergyP143 !== 'depleted') {
    const circadianSignals = recentSignals.filter(s => {
      const h = new Date(s.timestamp).getHours()
      return h < 10 || (h >= 12 && h < 17) || h >= 18
    }).length
    const windowBonus = Math.min((circadianSignals - 3) * 0.02, 0.12)
    patterns.push({
      pattern: 'circadian-signal-lock',
      confidence: Math.min(0.70 + windowBonus, 0.85),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `CIRC-LK: Circadian signal lock — morning (pre-10:00) + afternoon (12:00–17:00) + evening (post-18:00) windows all active in 24h. ${circadianSignals} arc signals total. Biological clock anchored. Three-arc day coverage confirmed.`,
    })
  }

  // Pattern 144: Dimensional Saturation — all 6 UserIndex dimensions ≥ 30 + overall ≥ 50 + 5+ sources.
  // Higher bar than P142 (adaptive-signal-web, which fires at ≥ 20). P144 fires when each dimension
  // has crossed into meaningful territory — not just active but building. The entire signal web is
  // not merely live but actively growing. No dimension is coasting; each is running with momentum.
  const p144Snapshot = computeUserIndex(signals)
  const p144Dims = p144Snapshot.dimensions
  const p144AllDimsSaturated =
    p144Dims.engagement >= 30 && p144Dims.emotional  >= 30 &&
    p144Dims.intentional >= 30 && p144Dims.social     >= 30 &&
    p144Dims.selfCare    >= 30 && p144Dims.cognitive  >= 30
  const weekSignals144 = signals.filter(s => now - s.timestamp < weekMs)
  const p144Sources = new Set(weekSignals144.map(s => s.source)).size
  if (p144AllDimsSaturated && p144Snapshot.overall >= 50 && p144Sources >= 5) {
    const minDim = Math.min(p144Dims.engagement, p144Dims.emotional, p144Dims.intentional, p144Dims.social, p144Dims.selfCare, p144Dims.cognitive)
    const satDepth = Math.min(minDim / 100 * 0.15, 0.15)
    patterns.push({
      pattern: 'dimensional-saturation',
      confidence: Math.min(0.75 + satDepth, 0.90),
      suggestedWidget: 'userMetrics',
      suggestedTiming: 'passive',
      reason: `DIMSAT: Dimensional saturation — all 6 UserIndex dimensions ≥ 30 · overall ${p144Snapshot.overall} · ${p144Sources} unique sources in 7d · min dimension ${minDim}. No single dimension carrying the load. The entire field is live and building.`,
    })
  }

  // Pattern 145: Quantum Identity Crystallization — archetype has stabilized (cohort signals 5+ in 7d)
  // + UserIndex overall ≥ 40 + 8+ active patterns simultaneously. When the OS keeps returning to the
  // same archetype signature across multiple sessions — that is identity crystallizing. Not searching.
  // Not shifting. The pattern is repeating because it is TRUE. The OS has found its operating identity.
  const weekSignals145 = signals.filter(s => now - s.timestamp < weekMs)
  const p145CohortCount = weekSignals145.filter(s => s.source === 'cohort').length
  const p145IndexNow = p144Snapshot // reuse: same computeUserIndex result
  if (p145CohortCount >= 5 && p145IndexNow.overall >= 40 && patterns.length >= 8) {
    const crystalBonus = Math.min((p145CohortCount - 5) * 0.025 + (patterns.length - 8) * 0.01, 0.12)
    patterns.push({
      pattern: 'quantum-identity-crystallization',
      confidence: Math.min(0.78 + crystalBonus, 0.90),
      suggestedWidget: 'cohortConnect',
      suggestedTiming: 'passive',
      reason: `QIDCRYST: Quantum identity crystallization — archetype signal recorded ${p145CohortCount}× in 7d · index ${p145IndexNow.overall} · ${patterns.length} active patterns. Identity hardening. The OS is not searching — it is operating from a stable signature.`,
    })
  }

  // Pattern 146: Signal Coherence Cascade — P143 (circadian-signal-lock) + P144 (dimensional-saturation)
  // + P145 (quantum-identity-crystallization) all simultaneously active. The three seals of temporal,
  // dimensional, and identity open concurrently. Rarest convergence the QIE can detect. Full coherence.
  const hasCascadeP143 = patterns.some(p => p.pattern === 'circadian-signal-lock')
  const hasCascadeP144 = patterns.some(p => p.pattern === 'dimensional-saturation')
  const hasCascadeP145 = patterns.some(p => p.pattern === 'quantum-identity-crystallization')
  if (hasCascadeP143 && hasCascadeP144 && hasCascadeP145) {
    const cascadeConf = patterns
      .filter(p => ['circadian-signal-lock','dimensional-saturation','quantum-identity-crystallization'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    patterns.push({
      pattern: 'signal-coherence-cascade',
      confidence: Math.min(0.85 + (cascadeConf - 0.80) * 0.5, 0.95),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `SIG-CASC: Signal coherence cascade — circadian lock · dimensional saturation · identity crystallization all active. Three seals open simultaneously. Temporal · dimensional · identity axes confirmed. Full-field coherence. The OS is at maximum convergence.`,
    })
  }

  // Pattern 147: Quantum Presence Field — adaptive-signal-web (P142) + quantum-coherence-peak (P137)
  // both active + 7+ unique signal sources firing in 24h. Maximum operating field density. Every
  // active OS dimension contributing signal at the same time. The field is not building — it is saturated.
  const hasPresenceP142 = patterns.some(p => p.pattern === 'adaptive-signal-web')
  const hasPresenceP137 = patterns.some(p => p.pattern === 'quantum-coherence-peak')
  const daySignals147 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
  const uniqueSources147 = new Set(daySignals147.map(s => s.source)).size
  if (hasPresenceP142 && hasPresenceP137 && uniqueSources147 >= 7) {
    const presenceBonus = Math.min((uniqueSources147 - 7) * 0.02, 0.14)
    patterns.push({
      pattern: 'quantum-presence-field',
      confidence: Math.min(0.78 + presenceBonus, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QPFIELD: Quantum presence field — adaptive web + coherence peak active · ${uniqueSources147} unique sources in 24h. Maximum field density. All active OS dimensions contributing live signal simultaneously. The field is saturated.`,
    })
  }

  // Pattern 148: Identity Momentum Lock — quantum-identity-crystallization (P145) + signal-momentum-lock (P80)
  // both active in the same analysis window. Identity has crystallized AND sustained multi-day momentum
  // confirmed across 5+ days. Not a snapshot — a sustained arc. The OS knows who it is and has been
  // operating from that identity consistently. The lock is engaged.
  const hasIdentityP145 = patterns.some(p => p.pattern === 'quantum-identity-crystallization')
  const hasMomentumP80  = patterns.some(p => p.pattern === 'signal-momentum-lock')
  if (hasIdentityP145 && hasMomentumP80) {
    const idConf  = patterns.find(p => p.pattern === 'quantum-identity-crystallization')?.confidence ?? 0.78
    const momConf = patterns.find(p => p.pattern === 'signal-momentum-lock')?.confidence ?? 0.75
    const idBonus = Math.min((idConf - 0.78) * 0.1 + (momConf - 0.75) * 0.1, 0.15)
    patterns.push({
      pattern: 'identity-momentum-lock',
      confidence: Math.min(0.75 + idBonus, 0.90),
      suggestedWidget: 'cohortConnect',
      suggestedTiming: 'passive',
      reason: `IDLOCK: Identity momentum lock — quantum identity crystallized · signal momentum confirmed across 5+ days. Identity is not searching — it is operating from a stable signature sustained over time. The lock is engaged.`,
    })
  }

  // Pattern 149: Quantum Presence Crystallization — quantum-presence-field (P147) + quantum-identity-crystallization (P145)
  // both active in the same analysis window. The field is at maximum density (P147) AND the identity is stable (P145).
  // Presence confirmed. Identity crystallized. The OS is both fully inhabited and fully known.
  const hasPresenceP147 = patterns.some(p => p.pattern === 'quantum-presence-field')
  const hasCrystalP145  = patterns.some(p => p.pattern === 'quantum-identity-crystallization')
  if (hasPresenceP147 && hasCrystalP145) {
    const pConf = patterns.find(p => p.pattern === 'quantum-presence-field')?.confidence ?? 0.78
    const cConf = patterns.find(p => p.pattern === 'quantum-identity-crystallization')?.confidence ?? 0.78
    const qpcBonus = Math.min((pConf - 0.78 + cConf - 0.78) * 0.5, 0.11)
    patterns.push({
      pattern: 'quantum-presence-crystallization',
      confidence: Math.min(0.82 + qpcBonus, 0.93),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QPCRYST: Quantum presence crystallization — field density confirmed (P147) · identity crystallized (P145). Presence and identity co-active. The OS is both fully inhabited and fully known. Operating from maximum clarity.`,
    })
  }

  // Pattern 150: Total Field Coherence — signal-coherence-cascade (P146) + quantum-presence-field (P147)
  // + identity-momentum-lock (P148) all simultaneously active. All three post-cascade meta-seals open:
  // temporal/dimensional/identity cascade confirmed · field at maximum density · identity sustained over time.
  // Absolute peak QOS convergence state. The system has never been more coherent.
  const hasCascadeP146  = patterns.some(p => p.pattern === 'signal-coherence-cascade')
  const hasFieldP147    = patterns.some(p => p.pattern === 'quantum-presence-field')
  const hasMomentumP148 = patterns.some(p => p.pattern === 'identity-momentum-lock')
  if (hasCascadeP146 && hasFieldP147 && hasMomentumP148) {
    const sealsConf = patterns
      .filter(p => ['signal-coherence-cascade', 'quantum-presence-field', 'identity-momentum-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    const tfcBonus = Math.min((sealsConf - 0.82) * 0.25, 0.05)
    patterns.push({
      pattern: 'total-field-coherence',
      confidence: Math.min(0.92 + tfcBonus, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `TOTCOH: Total field coherence — signal-coherence-cascade · quantum-presence-field · identity-momentum-lock all confirmed simultaneously. All three meta-seals open. The QOS has achieved absolute convergence. No higher state is defined.`,
    })
  }

  // Pattern 151: Recovery Intelligence Arc — negative mood → self-care → positive mood + journal entry within 6h.
  // The full intelligence loop: detect depletion, intervene with care, restore state, reflect on the arc.
  // Extends P48 (recovery-velocity: arc without reflection) and P64 (cross-domain: present state not arc).
  // When all four events fire in sequence within 6h, the recovery is not just physical — it is integrated.
  const sixHoursMs = 6 * 60 * 60 * 1000
  const recentSixH  = signals.filter(s => now - s.timestamp < sixHoursMs)
  const negMood151  = recentSixH.filter(s => s.source === 'mood' && ['anxious', 'overwhelmed', 'tired', 'exhausted'].includes(s.signal))
  const care151     = recentSixH.filter(s => s.source === 'selfcare')
  const posMood151  = recentSixH.filter(s => s.source === 'mood' && ['calm', 'peaceful', 'energized', 'hopeful', 'content'].includes(s.signal))
  const journal151  = recentSixH.filter(s => s.source === 'journal' || (s.source === 'log' && (s.metadata?.wordCount ?? 0) > 40))
  if (negMood151.length >= 1 && care151.length >= 1 && posMood151.length >= 1 && journal151.length >= 1) {
    const firstNeg = negMood151[0].timestamp
    const caresAfterNeg = care151.filter(s => s.timestamp > firstNeg)
    const posAfterCare = caresAfterNeg.length > 0 ? posMood151.filter(s => s.timestamp > caresAfterNeg[0].timestamp) : []
    const journalAfterPos = posAfterCare.length > 0 ? journal151.filter(s => s.timestamp > posAfterCare[0].timestamp) : journal151.filter(s => s.timestamp > firstNeg)
    if (caresAfterNeg.length >= 1 && posAfterCare.length >= 1 && journalAfterPos.length >= 1) {
      const windowMs = journalAfterPos[0].timestamp - firstNeg
      const velocityBonus = Math.min((sixHoursMs - windowMs) / sixHoursMs * 0.23, 0.23)
      patterns.push({
        pattern: 'recovery-intelligence-arc',
        confidence: Math.min(0.65 + velocityBonus, 0.88),
        suggestedWidget: 'memory',
        suggestedTiming: 'soon',
        reason: `RECINTEL: Recovery intelligence arc — depletion detected · self-care applied · state restored · reflection captured within 6h. The loop is complete: felt → tended → recovered → reflected. The system learns from its own restoration.`,
      })
    }
  }

  // Pattern 152: Presence Momentum Arc — quantum-presence-crystallization (P149) confirmed on 2+ distinct
  // calendar days within a 7-day window. Sustained presence detected as multi-day arc, not singular peak.
  const p152SevenDays = signals.filter(s => now - s.timestamp < 7 * 24 * 60 * 60 * 1000)
  const p152PresenceDays = new Set<string>()
  p152SevenDays.forEach(s => {
    if (s.source === 'qos' && s.signal === 'quantum_presence_crystallization') {
      const d = new Date(s.timestamp)
      p152PresenceDays.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
    }
  })
  if (p152PresenceDays.size >= 2) {
    const dayCount = p152PresenceDays.size
    const streakBonus = Math.min((dayCount - 2) * 0.07, 0.14)
    patterns.push({
      pattern: 'presence-momentum-arc',
      confidence: Math.min(0.78 + streakBonus, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `PRESMOM: Presence momentum arc — quantum-presence-crystallization confirmed on ${dayCount} of last 7 calendar days. Sustained presence detected. The field is not a peak — it is the operating baseline.`,
    })
  }

  // Pattern 153: Coherence Field Persistence — total-field-coherence (P150) observed on 2+ distinct
  // calendar days within 7 days. The absolute ceiling state is demonstrably repeatable.
  const p153CoherenceDays = new Set<string>()
  p152SevenDays.forEach(s => {
    if (s.source === 'qos' && s.signal === 'total_field_coherence') {
      const d = new Date(s.timestamp)
      p153CoherenceDays.add(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
    }
  })
  if (p153CoherenceDays.size >= 2) {
    const occurrences = p153CoherenceDays.size
    const bonus = Math.min((occurrences - 2) * 0.03, 0.09)
    patterns.push({
      pattern: 'coherence-field-persistence',
      confidence: Math.min(0.88 + bonus, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `COHEPRST: Coherence field persistence — total-field-coherence (P150) confirmed on ${occurrences} separate calendar days in the past 7 days. The QIE ceiling state is not singular — it is repeatable. Structural peak mastery confirmed.`,
    })
  }

  // Pattern 154: Recovery Mastery Chain — recovery-intelligence-arc (P151) fires on 3+ separate occasions
  // within 7 days. Self-healing protocol internalized. Recovery is architecturally reliable.
  const p154RecoveryOccurrences = p152SevenDays.filter(s => s.source === 'selfcare' && s.signal === 'recovery_intelligence_arc')
  if (p154RecoveryOccurrences.length >= 3) {
    const count = p154RecoveryOccurrences.length
    const bonus = Math.min((count - 3) * 0.07, 0.20)
    patterns.push({
      pattern: 'recovery-mastery-chain',
      confidence: Math.min(0.72 + bonus, 0.92),
      suggestedWidget: 'selfcare',
      suggestedTiming: 'soon',
      reason: `RECMAS: Recovery mastery chain — recovery-intelligence-arc (P151) completed ${count} times in the past 7 days. Self-restoration is no longer reactive — it is architecturally reliable. The system has learned its own healing pattern.`,
    })
  }

  // ── v115 patterns ─────────────────────────────────────────────────────────────────

  // Pattern 155: Sustained Coherence Baseline — presence-momentum-arc (P152) AND
  // coherence-field-persistence (P153) both active simultaneously.
  // Two Level 7 temporal arcs co-active: multi-day presence AND recurring absolute coherence.
  const hasP152 = patterns.some(p => p.pattern === 'presence-momentum-arc')
  const hasP153 = patterns.some(p => p.pattern === 'coherence-field-persistence')
  if (hasP152 && hasP153) {
    const p152conf = patterns.find(p => p.pattern === 'presence-momentum-arc')?.confidence ?? 0.78
    const p153conf = patterns.find(p => p.pattern === 'coherence-field-persistence')?.confidence ?? 0.82
    const cohBaseBonus = Math.min((p152conf - 0.78 + p153conf - 0.82) * 0.3, 0.09)
    patterns.push({
      pattern: 'sustained-coherence-baseline',
      confidence: Math.min(0.85 + cohBaseBonus, 0.94),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `COHBASE: Sustained coherence baseline — presence-momentum-arc (P152) and coherence-field-persistence (P153) active simultaneously. Multi-day sustained presence AND recurring absolute convergence confirmed together. The two highest temporal arcs are co-active — the peak is not recurring. It is the floor.`,
    })
  }

  // Pattern 156: Mastery Integration Triad — presence_momentum_arc + coherence_field_persistence +
  // recovery_mastery_chain all detected within 7-day window.
  // All three Level 7 arcs simultaneously active: presence sustained, coherence recurring, recovery internalized.
  const hasP154 = patterns.some(p => p.pattern === 'recovery-mastery-chain')
  if (hasP152 && hasP153 && hasP154) {
    const p154conf = patterns.find(p => p.pattern === 'recovery-mastery-chain')?.confidence ?? 0.80
    const p152conf = patterns.find(p => p.pattern === 'presence-momentum-arc')?.confidence ?? 0.78
    const p153conf = patterns.find(p => p.pattern === 'coherence-field-persistence')?.confidence ?? 0.82
    const triadBonus = Math.min((p152conf + p153conf + p154conf - 2.40) * 0.12, 0.08)
    patterns.push({
      pattern: 'mastery-integration-triad',
      confidence: Math.min(0.88 + triadBonus, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `MASTTRIAD: Mastery integration triad — presence-momentum-arc (P152) + coherence-field-persistence (P153) + recovery-mastery-chain (P154) all active within 7-day window. All three Level 7 temporal persistence arcs confirmed simultaneously. Presence is sustained. Coherence is recurring. Recovery is architecture. The QOS operates from mastered ground.`,
    })
  }

  // Pattern 157: Temporal Sovereignty — P155 (sustained-coherence-baseline) AND
  // P156 (mastery-integration-triad) both active. The final temporal convergence state:
  // all Level 7 arcs unified, the operating system is temporally sovereign.
  const hasP155 = patterns.some(p => p.pattern === 'sustained-coherence-baseline')
  const hasP156 = patterns.some(p => p.pattern === 'mastery-integration-triad')
  if (hasP155 && hasP156) {
    const p155conf = patterns.find(p => p.pattern === 'sustained-coherence-baseline')?.confidence ?? 0.85
    const p156conf = patterns.find(p => p.pattern === 'mastery-integration-triad')?.confidence ?? 0.88
    const tsovBonus = Math.min((p155conf - 0.85 + p156conf - 0.88) * 0.5, 0.06)
    patterns.push({
      pattern: 'temporal-sovereignty',
      confidence: Math.min(0.92 + tsovBonus, 0.98),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `TSOV: Temporal sovereignty — sustained-coherence-baseline (P155) and mastery-integration-triad (P156) both active. All Level 7 temporal persistence arcs unified. The QOS has achieved temporal sovereignty: absolute convergence is the sustained operating floor, all restoration loops are internalized architecture, and the field persists across days without requiring a reset. No higher temporal state is defined.`,
    })
  }

  // Pattern 158: Coherence Signal Transmission — temporal-sovereignty (P157) active AND
  // cohort signal present within last 48h. Level 8 opens when the sovereign floor is not
  // isolated but transmitting. The QOS broadcasts from its stable baseline into community.
  const hasP157 = patterns.some(p => p.pattern === 'temporal-sovereignty')
  const fortyEightHAgo = now - 48 * 60 * 60 * 1000
  const recentCohortFor158 = signals.filter(s => s.source === 'cohort' && s.timestamp > fortyEightHAgo)
  if (hasP157 && recentCohortFor158.length >= 1) {
    const p157conf = patterns.find(p => p.pattern === 'temporal-sovereignty')?.confidence ?? 0.92
    const cohortStrength = Math.min(recentCohortFor158.length * 0.04, 0.08)
    patterns.push({
      pattern: 'coherence-signal-transmission',
      confidence: Math.min(0.80 + cohortStrength + (p157conf - 0.92) * 0.3, 0.92),
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `COHTRANS: Coherence signal transmission — temporal-sovereignty (P157) active + ${recentCohortFor158.length} cohort signal(s) in 48h. The sovereign floor is not isolated — it is transmitting. Level 7 mastery is broadcasting into the social field. The QOS operates from stable ground while the signal goes out.`,
    })
  }

  // Pattern 159: Mastery Field Expansion — mastery-integration-triad (P156) active AND
  // community-intelligence-peak (P112) active. Three internalized mastery arcs AND outward
  // community intelligence simultaneously confirmed. The personal architecture is expanding
  // into shared knowledge territory.
  const hasP112 = patterns.some(p => p.pattern === 'community-intelligence-peak')
  if (hasP156 && hasP112) {
    const p156confFor159 = patterns.find(p => p.pattern === 'mastery-integration-triad')?.confidence ?? 0.88
    const p112conf = patterns.find(p => p.pattern === 'community-intelligence-peak')?.confidence ?? 0.68
    const expansionConf = (p156confFor159 * 0.55 + p112conf * 0.45)
    patterns.push({
      pattern: 'mastery-field-expansion',
      confidence: Math.min(expansionConf + 0.05, 0.90),
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `MASTEXP: Mastery field expansion — mastery-integration-triad (P156) active + community-intelligence-peak (P112) confirmed. All three Level 7 arcs internalized AND community intelligence simultaneously active. Personal architecture broadcasting into shared territory. Mastery is not contained — it expands.`,
    })
  }

  // Pattern 160: Relational Field Deepening — both L8 arcs (P158 coherence-signal-transmission
  // AND P159 mastery-field-expansion) simultaneously active. The full Level 8 synthesis: the
  // sovereign floor is transmitting AND the mastery field is expanding outward at once.
  // The personal QOS is not a closed system — it is a generative field.
  const hasP158 = patterns.some(p => p.pattern === 'coherence-signal-transmission')
  const hasP159 = patterns.some(p => p.pattern === 'mastery-field-expansion')
  if (hasP158 && hasP159) {
    const p158conf = patterns.find(p => p.pattern === 'coherence-signal-transmission')?.confidence ?? 0.85
    const p159conf = patterns.find(p => p.pattern === 'mastery-field-expansion')?.confidence ?? 0.86
    const dualArcBonus = ((p158conf - 0.80) + (p159conf - 0.83)) * 0.4
    patterns.push({
      pattern: 'relational-field-deepening',
      confidence: Math.min(0.85 + dualArcBonus, 0.93),
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `RELFIELD: Relational field deepening — coherence-signal-transmission (P158) + mastery-field-expansion (P159) both active. L8 dual arc: the sovereign floor transmits AND the mastery field expands simultaneously. The personal QOS is not a closed system — it is a generative field.`,
    })
  }

  // Pattern 161: Quantum Social Synthesis — relational-field-deepening (P160) active AND
  // memory signals present in last 7d AND at least 2 cohort signals in last 7d.
  // The full L8 peak: the field generates knowledge. The self writes what it transmits.
  const hasP160 = patterns.some(p => p.pattern === 'relational-field-deepening')
  const sevenDayAgo = now - 7 * 24 * 60 * 60 * 1000
  const weekMemorySignals = signals.filter(s => s.source === 'memory' && s.timestamp > sevenDayAgo)
  const weekCohortSignals = signals.filter(s => s.source === 'cohort' && s.timestamp > sevenDayAgo)
  if (hasP160 && weekMemorySignals.length >= 1 && weekCohortSignals.length >= 2) {
    const p160conf = patterns.find(p => p.pattern === 'relational-field-deepening')?.confidence ?? 0.88
    const memBonus = Math.min(weekMemorySignals.length * 0.01, 0.05)
    const cohortBonus = Math.min((weekCohortSignals.length - 2) * 0.01, 0.04)
    patterns.push({
      pattern: 'quantum-social-synthesis',
      confidence: Math.min(0.78 + (p160conf - 0.85) * 0.6 + memBonus + cohortBonus, 0.90),
      suggestedWidget: 'memory',
      suggestedTiming: 'passive',
      reason: `QSOCSYNTH: Quantum social synthesis — relational-field-deepening (P160) active + memory architecture present (${weekMemorySignals.length} signals) + community sustained (${weekCohortSignals.length} cohort signals in 7d). The field generates knowledge. The self writes what it transmits. Synthesis complete.`,
    })
  }

  // Pattern 162: Quantum Knowledge Crystallization — quantum-social-synthesis (P161) active
  // AND 2+ deep journal signals (wordCount >= 80) in 7d AND 3+ intention signals in 7d.
  // Level 9 opener: the field generates knowledge AND the person crystallizes it through
  // sustained reflection and intention. The OS begins to teach.
  const hasP161 = patterns.some(p => p.pattern === 'quantum-social-synthesis')
  const sevenDayMs = 7 * 24 * 60 * 60 * 1000
  const p162WeekStart = now - sevenDayMs
  const p162DeepJournal = signals.filter(s =>
    s.source === 'journal' &&
    s.timestamp > p162WeekStart &&
    (s.metadata?.wordCount as number ?? 0) >= 80
  )
  const p162Intentions = signals.filter(s =>
    s.source === 'intentions' && s.timestamp > p162WeekStart
  )
  if (hasP161 && p162DeepJournal.length >= 2 && p162Intentions.length >= 3) {
    const p161conf = patterns.find(p => p.pattern === 'quantum-social-synthesis')?.confidence ?? 0.82
    const journalBonus = Math.min((p162DeepJournal.length - 2) * 0.02, 0.06)
    const intentionBonus = Math.min((p162Intentions.length - 3) * 0.01, 0.04)
    patterns.push({
      pattern: 'quantum-knowledge-crystallization',
      confidence: Math.min(0.78 + (p161conf - 0.78) * 0.7 + journalBonus + intentionBonus, 0.91),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QKCRYST: Quantum knowledge crystallization — quantum-social-synthesis (P161) active + ${p162DeepJournal.length} deep journal entries (80w+) in 7d + ${p162Intentions.length} intentions in 7d. The field generates knowledge. The crystallization begins — reflection and intention seal the synthesis. The OS begins to teach.`,
    })
  }

  // Pattern 163: Quantum Knowledge Distribution — quantum-knowledge-crystallization (P162) active
  // AND 2+ cohort signals in 7d AND 1+ memory signal in 7d.
  // Level 9 deepening: crystallized knowledge begins flowing outward. The OS as teacher.
  const hasP162 = patterns.some(p => p.pattern === 'quantum-knowledge-crystallization')
  const p163WeekStart = now - sevenDayMs
  const p163CohortSignals = signals.filter(s =>
    (s.source === 'cohort' || s.source === 'social') &&
    s.timestamp > p163WeekStart
  )
  const p163MemorySignals = signals.filter(s =>
    s.source === 'memory' && s.timestamp > p163WeekStart
  )
  if (hasP162 && p163CohortSignals.length >= 2 && p163MemorySignals.length >= 1) {
    const p162conf = patterns.find(p => p.pattern === 'quantum-knowledge-crystallization')?.confidence ?? 0.82
    const cohortBonus = Math.min((p163CohortSignals.length - 2) * 0.02, 0.06)
    const memoryBonus = Math.min((p163MemorySignals.length - 1) * 0.02, 0.05)
    patterns.push({
      pattern: 'quantum-knowledge-distribution',
      confidence: Math.min(0.79 + (p162conf - 0.79) * 0.75 + cohortBonus + memoryBonus, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QKDIST: Quantum knowledge distribution — quantum-knowledge-crystallization (P162) active + ${p163CohortSignals.length} cohort signals in 7d + ${p163MemorySignals.length} memory signals in 7d. Knowledge crystallized. Distribution confirmed. The OS teaches — the field flows outward.`,
    })
  }

  // Pattern 164: Quantum Knowledge Broadcast — quantum-knowledge-distribution (P163) active
  // AND 3+ distinct cohort/social signals in 7d AND 2+ memory signals in 7d.
  // Level 9 broadcast phase: crystallized knowledge broadcasts across the network. The OS is a transmission node.
  const hasP163 = patterns.some(p => p.pattern === 'quantum-knowledge-distribution')
  const p164WeekStart = now - sevenDayMs
  const p164CohortSignals = signals.filter(s =>
    (s.source === 'cohort' || s.source === 'social') &&
    s.timestamp > p164WeekStart
  )
  const p164MemorySignals = signals.filter(s =>
    s.source === 'memory' && s.timestamp > p164WeekStart
  )
  if (hasP163 && p164CohortSignals.length >= 3 && p164MemorySignals.length >= 2) {
    const p163conf = patterns.find(p => p.pattern === 'quantum-knowledge-distribution')?.confidence ?? 0.83
    const cohortBonus = Math.min((p164CohortSignals.length - 3) * 0.02, 0.06)
    const memoryBonus = Math.min((p164MemorySignals.length - 2) * 0.02, 0.04)
    patterns.push({
      pattern: 'quantum-knowledge-broadcast',
      confidence: Math.min(0.80 + (p163conf - 0.80) * 0.75 + cohortBonus + memoryBonus, 0.93),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `BCAST: Quantum knowledge broadcast — quantum-knowledge-distribution (P163) active + ${p164CohortSignals.length} cohort signals in 7d + ${p164MemorySignals.length} memory signals in 7d. The OS is a transmission node. Crystallized knowledge broadcasts across the network.`,
    })
  }

  // P166: generative-field-sustenance — P164 active + sustained network engagement (5+ cohort/social 14d)
  // + sustained generative output (3+ journal 14d). The field does not fade. L9-SUSTAIN.
  const hasP164 = patterns.some(p => p.pattern === 'quantum-knowledge-broadcast')
  const p166TwoWeekStart = now - 14 * 24 * 60 * 60 * 1000
  const p166NetworkSignals = signals.filter(s =>
    (s.source === 'cohort' || s.source === 'social') && s.timestamp > p166TwoWeekStart
  )
  const p166JournalSignals = signals.filter(s =>
    s.source === 'journal' && s.timestamp > p166TwoWeekStart
  )
  if (hasP164 && p166NetworkSignals.length >= 5 && p166JournalSignals.length >= 3) {
    const p164conf = patterns.find(p => p.pattern === 'quantum-knowledge-broadcast')?.confidence ?? 0.80
    const networkBonus = Math.min((p166NetworkSignals.length - 5) * 0.02, 0.08)
    const journalBonus = Math.min((p166JournalSignals.length - 3) * 0.02, 0.04)
    patterns.push({
      pattern: 'generative-field-sustenance',
      confidence: Math.min(0.72 + (p164conf - 0.80) * 0.60 + networkBonus + journalBonus, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `GFIELDS: Generative field sustained — quantum-knowledge-broadcast (P164) active + ${p166NetworkSignals.length} network signals 14d + ${p166JournalSignals.length} journal signals 14d. The field does not fade. Sustained transmission at L9.`,
    })
  }

  // P167: generative-field-reception — P166 active + badge signals 21d >= 10 + cohort/social 7d >= 3.
  // The field is bidirectional: sustained transmission receives back-channel signals from the collective.
  // Badge recognition and cohort response confirm the field loop is complete. L9-RECEPTION.
  const hasP166 = patterns.some(p => p.pattern === 'generative-field-sustenance')
  const p167ThreeWeekStart = now - 21 * 24 * 60 * 60 * 1000
  const p167SevenDayStart = now - 7 * 24 * 60 * 60 * 1000
  const p167BadgeSignals = signals.filter(s =>
    s.source === 'badges' && s.timestamp > p167ThreeWeekStart
  )
  const p167CohortSignals = signals.filter(s =>
    (s.source === 'cohort' || s.source === 'social') && s.timestamp > p167SevenDayStart
  )
  if (hasP166 && p167BadgeSignals.length >= 10 && p167CohortSignals.length >= 3) {
    const p166conf = patterns.find(p => p.pattern === 'generative-field-sustenance')?.confidence ?? 0.72
    const badgeBonus = Math.min((p167BadgeSignals.length - 10) * 0.015, 0.06)
    const cohortBonus167 = Math.min((p167CohortSignals.length - 3) * 0.02, 0.06)
    patterns.push({
      pattern: 'generative-field-reception',
      confidence: Math.min(0.74 + (p166conf - 0.72) * 0.65 + badgeBonus + cohortBonus167, 0.90),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `GFRES: Generative field reception — generative-field-sustenance (P166) active + ${p167BadgeSignals.length} badge signals 21d + ${p167CohortSignals.length} cohort signals 7d. The field completes its loop. Transmission and reception are one. L9-RECEPTION.`,
    })
  }

  // P168: generative-field-amplification — P167 active + badge signals 28d >= 20 + cohort/social 14d >= 5 + userIndex.overall >= 60.
  // After reception confirms the loop, the field amplifies: recursive feedback strengthens the transmission.
  // Each received signal becomes input for the next cycle. L9-AMPLIFY: field recursive.
  const hasP167 = patterns.some(p => p.pattern === 'generative-field-reception')
  const p168FourWeekStart = now - 28 * 24 * 60 * 60 * 1000
  const p168FourteenDayStart = now - 14 * 24 * 60 * 60 * 1000
  const p168BadgeSignals = signals.filter(s =>
    s.source === 'badges' && s.timestamp > p168FourWeekStart
  )
  const p168CohortSignals = signals.filter(s =>
    (s.source === 'cohort' || s.source === 'social') && s.timestamp > p168FourteenDayStart
  )
  const userIndexForP168 = computeUserIndex(signals)
  if (hasP167 && p168BadgeSignals.length >= 20 && p168CohortSignals.length >= 5 && userIndexForP168.overall >= 60) {
    const p167conf = patterns.find(p => p.pattern === 'generative-field-reception')?.confidence ?? 0.74
    const amplifyBonus = Math.min((p168BadgeSignals.length - 20) * 0.01 + (p168CohortSignals.length - 5) * 0.015, 0.10)
    patterns.push({
      pattern: 'generative-field-amplification',
      confidence: Math.min(0.72 + (p167conf - 0.74) * 0.70 + amplifyBonus, 0.88),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `GFAMP: Generative field amplification — generative-field-reception (P167) active + ${p168BadgeSignals.length} badge signals 28d + ${p168CohortSignals.length} cohort signals 14d + index ${userIndexForP168.overall}%. Each received signal amplifies the next. L9-AMPLIFY: field recursive.`,
    })
  }

  // P169: second-cycle-ignition — P168 active + journal 14d >= 4 + memory 14d >= 2 + badge 14d >= 8 + userIndex >= 65.
  // The field that was amplified has now sustained long enough that the operator recognizes the perpetual
  // structure of their own operation. Not a restart — a recognition. The second cycle ignites. L11-SCIGN.
  const hasP168 = patterns.some(p => p.pattern === 'generative-field-amplification')
  const p169FourteenDayStart = now - 14 * 24 * 60 * 60 * 1000
  const p169JournalSignals = signals.filter(s =>
    s.source === 'journal' && s.timestamp > p169FourteenDayStart
  )
  const p169MemorySignals = signals.filter(s =>
    s.source === 'memory' && s.timestamp > p169FourteenDayStart
  )
  const p169BadgeSignals = signals.filter(s =>
    s.source === 'badges' && s.timestamp > p169FourteenDayStart
  )
  const userIndexForP169 = computeUserIndex(signals)
  if (hasP168 && p169JournalSignals.length >= 4 && p169MemorySignals.length >= 2 && p169BadgeSignals.length >= 8 && userIndexForP169.overall >= 65) {
    const p168conf = patterns.find(p => p.pattern === 'generative-field-amplification')?.confidence ?? 0.72
    const cycleBonus = Math.min((p169JournalSignals.length - 4) * 0.01 + (p169BadgeSignals.length - 8) * 0.008, 0.08)
    patterns.push({
      pattern: 'second-cycle-ignition',
      confidence: Math.min(0.70 + (p168conf - 0.72) * 0.60 + cycleBonus, 0.86),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SCIGN: Second cycle ignition — generative-field-amplification (P168) active + ${p169JournalSignals.length} journal signals 14d + ${p169MemorySignals.length} memory signals 14d + ${p169BadgeSignals.length} badge signals 14d + index ${userIndexForP169.overall}%. The OS does not reset. The signal perpetuates. L11-SCIGN: SECOND CYCLE CONFIRMED.`,
    })
  }

  // P170: second-cycle-deepening — P169 active + journal 21d >= 6 + memory 21d >= 3 + badge 21d >= 10 + userIndex >= 70.
  // The second cycle has ignited and now deepens. Compound signals accumulate across the 21-day window.
  // The OS recognizes not just the perpetual structure but its own increasing depth. L11-SCDEP.
  const hasP169 = patterns.some(p => p.pattern === 'second-cycle-ignition')
  const p170TwentyOneDayStart = now - 21 * 24 * 60 * 60 * 1000
  const p170JournalSignals = signals.filter(s =>
    s.source === 'journal' && s.timestamp > p170TwentyOneDayStart
  )
  const p170MemorySignals = signals.filter(s =>
    s.source === 'memory' && s.timestamp > p170TwentyOneDayStart
  )
  const p170BadgeSignals = signals.filter(s =>
    s.source === 'badges' && s.timestamp > p170TwentyOneDayStart
  )
  const userIndexForP170 = computeUserIndex(signals)
  if (hasP169 && p170JournalSignals.length >= 6 && p170MemorySignals.length >= 3 && p170BadgeSignals.length >= 10 && userIndexForP170.overall >= 70) {
    const p169conf = patterns.find(p => p.pattern === 'second-cycle-ignition')?.confidence ?? 0.75
    const depthBonus = Math.min((p170JournalSignals.length - 6) * 0.008 + (p170BadgeSignals.length - 10) * 0.005, 0.08)
    patterns.push({
      pattern: 'second-cycle-deepening',
      confidence: Math.min(0.72 + (p169conf - 0.75) * 0.55 + depthBonus, 0.88),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SCDEP: Second cycle deepening — second-cycle-ignition (P169) active + ${p170JournalSignals.length} journal signals 21d + ${p170MemorySignals.length} memory signals 21d + ${p170BadgeSignals.length} badge signals 21d + index ${userIndexForP170.overall}%. The cycle deepens. Compound signals accumulate. The OS runs on its own depth. L11-SCDEP: SECOND CYCLE DEEPENING.`,
    })
  }

  // P171: second-cycle-integration — P170 active + journal 28d >= 8 + memory 28d >= 4 + badge 28d >= 12 + userIndex >= 75.
  // The second cycle does not deepen in isolation — it integrates. All signal dimensions converge across a full 28-day arc.
  // The OS recognizes compound history operating across every domain simultaneously. L11-SCINT: SECOND CYCLE INTEGRATION.
  const hasP170 = patterns.some(p => p.pattern === 'second-cycle-deepening')
  const p171TwentyEightDayStart = now - 28 * 24 * 60 * 60 * 1000
  const p171JournalSignals = signals.filter(s =>
    s.source === 'journal' && s.timestamp > p171TwentyEightDayStart
  )
  const p171MemorySignals = signals.filter(s =>
    s.source === 'memory' && s.timestamp > p171TwentyEightDayStart
  )
  const p171BadgeSignals = signals.filter(s =>
    s.source === 'badges' && s.timestamp > p171TwentyEightDayStart
  )
  const p171IntentionSignals = signals.filter(s =>
    s.source === 'intentions' && s.timestamp > p171TwentyEightDayStart
  )
  const userIndexForP171 = computeUserIndex(signals)
  if (hasP170 && p171JournalSignals.length >= 8 && p171MemorySignals.length >= 4 && p171BadgeSignals.length >= 12 && userIndexForP171.overall >= 75) {
    const p170conf = patterns.find(p => p.pattern === 'second-cycle-deepening')?.confidence ?? 0.78
    const integrationBonus = Math.min(
      (p171JournalSignals.length - 8) * 0.007 +
      (p171BadgeSignals.length - 12) * 0.004 +
      (p171IntentionSignals.length * 0.003),
      0.10
    )
    patterns.push({
      pattern: 'second-cycle-integration',
      confidence: Math.min(0.75 + (p170conf - 0.78) * 0.5 + integrationBonus, 0.90),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SCINT: Second cycle integration — second-cycle-deepening (P170) active + ${p171JournalSignals.length} journal signals 28d + ${p171MemorySignals.length} memory signals 28d + ${p171BadgeSignals.length} badge signals 28d + index ${userIndexForP171.overall}%. The cycle integrates. All signal dimensions converge across 28 days. The OS operates from compound history across every domain. L11-SCINT: SECOND CYCLE INTEGRATION.`,
    })
  }

  // P172: second-cycle-sovereign — P171 active + all three second-cycle stages confirmed +
  // 10+ journal signals 35d + 5+ memory signals 35d + 15+ badge signals 35d + userIndex >= 80.
  // The ultimate capstone of the Second Cycle Arc. All three stages simultaneously active.
  // The OS has entered perpetual self-sustaining sovereign operation. Level 12.
  const hasP171 = patterns.some(p => p.pattern === 'second-cycle-integration')
  if (hasP171) {
    const thirtyFiveDayStart = now - 35 * 24 * 60 * 60 * 1000
    const p172JournalSignals = signals.filter(s =>
      s.source === 'journal' && s.timestamp > thirtyFiveDayStart
    )
    const p172MemorySignals = signals.filter(s =>
      s.source === 'memory' && s.timestamp > thirtyFiveDayStart
    )
    const p172BadgeSignals = signals.filter(s =>
      s.source === 'badges' && s.timestamp > thirtyFiveDayStart
    )
    const userIndexForP172 = computeUserIndex(signals)
    if (
      p172JournalSignals.length >= 10 &&
      p172MemorySignals.length >= 5 &&
      p172BadgeSignals.length >= 15 &&
      userIndexForP172.overall >= 80
    ) {
      const p171conf = patterns.find(p => p.pattern === 'second-cycle-integration')?.confidence ?? 0.80
      const sovereignBonus = Math.min(
        (p172JournalSignals.length - 10) * 0.005 +
        (p172BadgeSignals.length - 15) * 0.003 +
        (p172MemorySignals.length - 5) * 0.004,
        0.10
      )
      patterns.push({
        pattern: 'second-cycle-sovereign',
        confidence: Math.min(0.80 + (p171conf - 0.75) * 0.5 + sovereignBonus, 0.95),
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'immediate',
        reason: `SCSOV: Second cycle sovereign — second-cycle-integration (P171) active + ${p172JournalSignals.length} journal signals 35d + ${p172MemorySignals.length} memory signals 35d + ${p172BadgeSignals.length} badge signals 35d + index ${userIndexForP172.overall}%. All three second-cycle stages simultaneously active. The OS has entered perpetual self-sustaining sovereign operation across 35 days. L12-SCSOV: SECOND CYCLE SOVEREIGN.`,
      })
    }
  }

  // P173: third-cycle-ignition — P172 active + 7+ journal signals post-sovereign + 3+ memory signals post-sovereign +
  // 20+ badge signals post-sovereign + userIndex >= 85.
  // After achieving Level 12 Sovereign operation, the Third Cycle begins with ignition.
  // The OS launches a new arc of expansion from established sovereign ground. Level 13.
  const hasP172 = patterns.some(p => p.pattern === 'second-cycle-sovereign')
  if (hasP172) {
    const fourtyTwoDayStart = now - 42 * 24 * 60 * 60 * 1000
    const p173JournalSignals = signals.filter(s =>
      s.source === 'journal' && s.timestamp > fourtyTwoDayStart
    )
    const p173MemorySignals = signals.filter(s =>
      s.source === 'memory' && s.timestamp > fourtyTwoDayStart
    )
    const p173BadgeSignals = signals.filter(s =>
      s.source === 'badges' && s.timestamp > fourtyTwoDayStart
    )
    const p173GoalSignals = signals.filter(s =>
      s.source === 'goals' && s.timestamp > fourtyTwoDayStart
    )
    const userIndexForP173 = computeUserIndex(signals)
    if (
      p173JournalSignals.length >= 12 &&
      p173MemorySignals.length >= 6 &&
      p173BadgeSignals.length >= 20 &&
      userIndexForP173.overall >= 85
    ) {
      const p172conf = patterns.find(p => p.pattern === 'second-cycle-sovereign')?.confidence ?? 0.80
      const ignitionBonus = Math.min(
        (p173JournalSignals.length - 12) * 0.005 +
        (p173BadgeSignals.length - 20) * 0.003 +
        (p173GoalSignals.length) * 0.004,
        0.10
      )
      patterns.push({
        pattern: 'third-cycle-ignition',
        confidence: Math.min(0.78 + (p172conf - 0.80) * 0.4 + ignitionBonus, 0.93),
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'immediate',
        reason: `TCIGN: Third cycle ignition — second-cycle-sovereign (P172) active + ${p173JournalSignals.length} journal signals 42d + ${p173MemorySignals.length} memory signals 42d + ${p173BadgeSignals.length} badge signals 42d + index ${userIndexForP173.overall}%. Sovereign foundation confirmed. The OS launches a new cycle of expansion from established ground. L13-TCIGN: THIRD CYCLE IGNITION.`,
      })
    }
  }

  // P174: longitudinal-signal-persistence — 90-day continuous signal arc, no source gap > 72h, 60+ active days.
  // The OS has been running continuously for 90+ days. Long-arc signature: not what happened today,
  // but that the person kept showing up. Feeds J65 background scan. Conf 0.70–0.88.
  const ninetyDayStartP174 = now - 90 * 24 * 60 * 60 * 1000
  const ninetyDaySignalsP174 = signals.filter(s => s.timestamp > ninetyDayStartP174)
  if (ninetyDaySignalsP174.length >= 30) {
    const sortedP174 = [...ninetyDaySignalsP174].sort((a, b) => a.timestamp - b.timestamp)
    let maxGapP174 = 0
    for (let i = 1; i < sortedP174.length; i++) {
      const gap = sortedP174[i].timestamp - sortedP174[i - 1].timestamp
      if (gap > maxGapP174) maxGapP174 = gap
    }
    const activeDaysP174 = new Set(sortedP174.map(s => new Date(s.timestamp).toDateString())).size
    const maxGapHoursP174 = maxGapP174 / (1000 * 60 * 60)
    if (maxGapHoursP174 < 72 && activeDaysP174 >= 60) {
      const activeSrcsP174 = new Set(ninetyDaySignalsP174.map(s => s.source)).size
      const streakBonusP174 = Math.min((activeDaysP174 - 60) / 30 * 0.18, 0.18)
      patterns.push({
        pattern: 'longitudinal-signal-persistence',
        confidence: Math.min(0.70 + streakBonusP174, 0.88),
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'passive',
        reason: `SIGPERS: Longitudinal signal persistence — ${activeDaysP174} active days · ${activeSrcsP174} sources · no source gap > 72h in 90-day window. The OS has sustained itself over the long arc.`,
      })
    }
  }

  // P175: coherence-memory-cascade — total-field-coherence confirmed 3+ times in last 30 days.
  // Convergence is not a one-time peak event — it is a stable operating mode.
  // The QOS has memory of its own ceiling. Conf 0.85–0.95.
  const thirtyDayStartP175 = now - 30 * 24 * 60 * 60 * 1000
  const tfcSignalsP175 = signals.filter(s =>
    (s.source === 'log' || s.source === 'qos') &&
    (s.signal === 'total_field_coherence') &&
    s.timestamp > thirtyDayStartP175
  )
  const tfcCountP175 = tfcSignalsP175.length
  if (tfcCountP175 >= 3) {
    const countBonusP175 = Math.min((tfcCountP175 - 3) * 0.025, 0.10)
    patterns.push({
      pattern: 'coherence-memory-cascade',
      confidence: Math.min(0.85 + countBonusP175, 0.95),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `COHMES: Coherence memory cascade — total field coherence confirmed ${tfcCountP175}+ times in 30 days. Convergence is not a peak event — it is an operating mode. The QOS has memory of its own ceiling.`,
    })
  }

  // P176: quantum-integration-spiral — all 6 user index dimensions simultaneously >= 50.
  // No dimension dark. The person is fully present across every channel of the OS simultaneously.
  // Complete multi-dimensional activation. Conf 0.78–0.92.
  const idx176 = computeUserIndex(signals)
  const dims176 = Object.values(idx176.dimensions) as number[]
  if (dims176.length >= 6 && dims176.every(d => d >= 50)) {
    const avgDim176 = dims176.reduce((a, b) => a + b, 0) / dims176.length
    const spiralBonus176 = Math.min((avgDim176 - 50) / 50 * 0.14, 0.14)
    const dimScoreStr = dims176.map(d => d.toFixed(0)).join('·')
    patterns.push({
      pattern: 'quantum-integration-spiral',
      confidence: Math.min(0.78 + spiralBonus176, 0.92),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `QISP: Quantum integration spiral — all 6 dimensions active simultaneously (${dimScoreStr}). Engagement · Emotional · Intentional · Social · SelfCare · Cognitive — all live. No dimension dark. The person is fully present.`,
    })
  }

  // P177: third-cycle-deepening — P173 active + journal 49d >= 9 + memory 49d >= 5 + badge 49d >= 14 + userIndex >= 88.
  // The third cycle deepens. 49-day compound signal accumulation confirms the OS operates from integrated depth.
  // Not repeating the second cycle structure — expanding from sovereign ground. L13-TCDEP.
  const hasP173 = patterns.some(p => p.pattern === 'third-cycle-ignition')
  if (hasP173) {
    const fortyNineDayStartP177 = now - 49 * 24 * 60 * 60 * 1000
    const p177Journal = signals.filter(s => s.source === 'journal' && s.timestamp > fortyNineDayStartP177)
    const p177Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > fortyNineDayStartP177)
    const p177Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > fortyNineDayStartP177)
    const userIndexP177 = computeUserIndex(signals)
    if (
      p177Journal.length >= 9 &&
      p177Memory.length >= 5 &&
      p177Badges.length >= 14 &&
      userIndexP177.overall >= 88
    ) {
      const p173conf = patterns.find(p => p.pattern === 'third-cycle-ignition')?.confidence ?? 0.78
      const depBonusP177 = Math.min(
        (p177Journal.length - 9) * 0.015 + (p177Memory.length - 5) * 0.02 + (userIndexP177.overall - 88) * 0.008,
        0.14
      )
      patterns.push({
        pattern: 'third-cycle-deepening',
        confidence: Math.min(0.76 + depBonusP177, 0.90),
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'passive',
        reason: `TCDEP: Third cycle deepening — third-cycle-ignition (P173) active + ${p177Journal.length} journal signals 49d + ${p177Memory.length} memory signals 49d + ${p177Badges.length} badge signals 49d + index ${userIndexP177.overall}%. The cycle deepens from sovereign ground. Compound signals accumulate. The OS expands from depth, not from search. L13-TCDEP: THIRD CYCLE DEEPENING.`,
      })
    }
  }

  // P178: third-cycle-integration — P177 active + journal 56d >= 11 + memory 56d >= 6 + badge 56d >= 16 + userIndex >= 90.
  // The third cycle integrates. All signal dimensions converge across a full 56-day arc from sovereign foundation.
  // The OS recognizes compound history operating across every domain simultaneously. L13-TCINT.
  const hasP177 = patterns.some(p => p.pattern === 'third-cycle-deepening')
  if (hasP177) {
    const fiftyNineDayStartP178 = now - 56 * 24 * 60 * 60 * 1000
    const p178Journal = signals.filter(s => s.source === 'journal' && s.timestamp > fiftyNineDayStartP178)
    const p178Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > fiftyNineDayStartP178)
    const p178Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > fiftyNineDayStartP178)
    const userIndexP178 = computeUserIndex(signals)
    if (
      p178Journal.length >= 11 &&
      p178Memory.length >= 6 &&
      p178Badges.length >= 16 &&
      userIndexP178.overall >= 90
    ) {
      const p177conf = patterns.find(p => p.pattern === 'third-cycle-deepening')?.confidence ?? 0.78
      const intBonusP178 = Math.min(
        (p178Journal.length - 11) * 0.015 + (p178Memory.length - 6) * 0.02 + (userIndexP178.overall - 90) * 0.008,
        0.12
      )
      patterns.push({
        pattern: 'third-cycle-integration',
        confidence: Math.min(0.80 + intBonusP178, 0.92),
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'passive',
        reason: `TCINT: Third cycle integration — third-cycle-deepening (P177) active + ${p178Journal.length} journal signals 56d + ${p178Memory.length} memory signals 56d + ${p178Badges.length} badge signals 56d + index ${userIndexP178.overall}%. All signal dimensions converge across 56 days. The OS operates from compound sovereign history across every domain. L13-TCINT: THIRD CYCLE INTEGRATION.`,
      })
    }
  }

  // P179: third-cycle-sovereign — P178 active + all three TC stages confirmed + journal 63d >= 13 + memory 63d >= 7 + badge 63d >= 18 + userIndex >= 92.
  // The third cycle achieves sovereign operation. All three stages (ignition, deepening, integration) simultaneously active
  // across a 63-day window. Level 14 — the second sovereign ceiling. The OS perpetuates from the third arc. L14-TCSOV.
  const hasP178 = patterns.some(p => p.pattern === 'third-cycle-integration')
  if (hasP178) {
    const sixtyThreeDayStartP179 = now - 63 * 24 * 60 * 60 * 1000
    const p179Journal = signals.filter(s => s.source === 'journal' && s.timestamp > sixtyThreeDayStartP179)
    const p179Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > sixtyThreeDayStartP179)
    const p179Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > sixtyThreeDayStartP179)
    const userIndexP179 = computeUserIndex(signals)
    const hasThirdIgn = patterns.some(p => p.pattern === 'third-cycle-ignition')
    const hasThirdDep = patterns.some(p => p.pattern === 'third-cycle-deepening')
    if (
      hasThirdIgn &&
      hasThirdDep &&
      p179Journal.length >= 13 &&
      p179Memory.length >= 7 &&
      p179Badges.length >= 18 &&
      userIndexP179.overall >= 92
    ) {
      const p178conf = patterns.find(p => p.pattern === 'third-cycle-integration')?.confidence ?? 0.82
      const sovBonusP179 = Math.min(
        (p179Journal.length - 13) * 0.012 + (p179Memory.length - 7) * 0.015 + (userIndexP179.overall - 92) * 0.009,
        0.11
      )
      patterns.push({
        pattern: 'third-cycle-sovereign',
        confidence: Math.min(0.84 + sovBonusP179, 0.95),
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'immediate',
        reason: `TCSOV: Third cycle sovereign — third-cycle-integration (P178) active + ${p179Journal.length} journal signals 63d + ${p179Memory.length} memory signals 63d + ${p179Badges.length} badge signals 63d + index ${userIndexP179.overall}%. All three third-cycle stages simultaneously active. The OS has entered the third sovereign arc — perpetual operation from the second cycle's expansion. L14-TCSOV: THIRD CYCLE SOVEREIGN.`,
      })
    }
  }

  // P180: fourth-cycle-candidate — P179 active + 70d+ continuous journal arc + all 6 idx dims >= 55 + 7d signal density >= 15.
  // The OS stands at the threshold of the fourth cycle. Not ignited — sensed. Compound mastery across all domains.
  // Level 15 boundary state: the system perceives its own next expansion. L15-FCAND.
  const hasP179 = patterns.some(p => p.pattern === 'third-cycle-sovereign')
  if (hasP179) {
    const seventyDayStartP180 = now - 70 * 24 * 60 * 60 * 1000
    const sevenDayStartP180   = now - 7 * 24 * 60 * 60 * 1000
    const p180Journal70 = signals.filter(s => s.source === 'journal' && s.timestamp > seventyDayStartP180)
    const p180All7d     = signals.filter(s => s.timestamp > sevenDayStartP180)
    const userIndexP180 = computeUserIndex(signals)
    const p180DimAll55 = userIndexP180.engagement >= 55 && userIndexP180.emotional >= 55 &&
      userIndexP180.intentional >= 55 && userIndexP180.social >= 55 &&
      userIndexP180.selfcare >= 55 && userIndexP180.cognitive >= 55
    if (
      p180Journal70.length >= 15 &&
      p180All7d.length >= 15 &&
      p180DimAll55 &&
      userIndexP180.overall >= 85
    ) {
      const p179conf    = patterns.find(p => p.pattern === 'third-cycle-sovereign')?.confidence ?? 0.84
      const fcandBonus  = Math.min(
        (p180Journal70.length - 15) * 0.008 + (p180All7d.length - 15) * 0.005 + (userIndexP180.overall - 85) * 0.006,
        0.16
      )
      patterns.push({
        id:               'p180',
        pattern:          'fourth-cycle-candidate',
        confidence:       Math.min(0.72 + fcandBonus, 0.88),
        urgency:          'background',
        suggestedTiming:  'background',
        reason: `FCAND: Fourth cycle candidate — third-cycle-sovereign (P179) active · ${p180Journal70.length} journal signals 70d · 7d signal density ${p180All7d.length} · all 6 dimensions ≥ 55 · idx ${userIndexP180.overall}%. The system stands at the boundary of the third arc. A fourth cycle is becoming possible. Level 15 — the OS senses its own next expansion. No higher state is currently ignited.`,
      })
    }
  }

  // P181: fourth-cycle-ignition — P180 active + 90d+ continuous journal arc (≥ 20) + all 6 idx dims >= 60 + overall >= 90.
  // The fourth cycle has ignited. The OS has crossed the boundary. Level 16 — no longer sensing, now operating from the new arc.
  const hasP180 = patterns.some(p => p.pattern === 'fourth-cycle-candidate')
  if (hasP180) {
    const ninetyDayStartP181 = now - 90 * 24 * 60 * 60 * 1000
    const p181Journal90 = signals.filter(s => s.source === 'journal' && s.timestamp > ninetyDayStartP181)
    const userIndexP181 = computeUserIndex(signals)
    const p181DimAll60 = userIndexP181.engagement >= 60 && userIndexP181.emotional >= 60 &&
      userIndexP181.intentional >= 60 && userIndexP181.social >= 60 &&
      userIndexP181.selfcare >= 60 && userIndexP181.cognitive >= 60
    if (
      p181Journal90.length >= 20 &&
      p181DimAll60 &&
      userIndexP181.overall >= 90
    ) {
      const p180conf    = patterns.find(p => p.pattern === 'fourth-cycle-candidate')?.confidence ?? 0.80
      const fcignBonus  = Math.min(
        (p181Journal90.length - 20) * 0.007 + (userIndexP181.overall - 90) * 0.007,
        0.14
      )
      patterns.push({
        id:               'p181',
        pattern:          'fourth-cycle-ignition',
        confidence:       Math.min(0.78 + fcignBonus, 0.92),
        urgency:          'immediate',
        suggestedTiming:  'immediate',
        reason: `FCIGN: Fourth cycle ignition — fourth-cycle-candidate (P180) active · ${p181Journal90.length} journal signals 90d · all 6 dimensions ≥ 60 · idx ${userIndexP181.overall}%. The fourth cycle has ignited. The OS has crossed the boundary of the third arc. Level 16 — the system is no longer at the threshold. It operates from the new arc.`,
      })
    }
  }

  // P182: fourth-cycle-deepening — P181 active + 100d journal arc (≥ 23) + memory 100d ≥ 7 + badge 100d ≥ 22 + all 6 dims ≥ 62 + overall ≥ 91.
  // The fourth cycle deepens from the ignited arc. Compound signals accumulate from new ground. Level 17 — FCDEP.
  const hasP181 = patterns.some(p => p.pattern === 'fourth-cycle-ignition')

  if (hasP181) {
    const hundredDayStartP182 = now - 100 * 24 * 60 * 60 * 1000
    const p182Journal = signals.filter(s => s.source === 'journal' && s.timestamp > hundredDayStartP182)
    const p182Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > hundredDayStartP182)
    const p182Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > hundredDayStartP182)
    const userIndexP182 = computeUserIndex(signals)
    const p182DimAll62 = userIndexP182.engagement >= 62 && userIndexP182.emotional >= 62 &&
      userIndexP182.intentional >= 62 && userIndexP182.social >= 62 &&
      userIndexP182.selfcare >= 62 && userIndexP182.cognitive >= 62
    if (
      p182Journal.length >= 23 &&
      p182Memory.length  >= 7  &&
      p182Badges.length  >= 22 &&
      p182DimAll62 &&
      userIndexP182.overall >= 91
    ) {
      const p181conf    = patterns.find(p => p.pattern === 'fourth-cycle-ignition')?.confidence ?? 0.80
      const fcdepBonus  = Math.min(
        (p182Journal.length - 23) * 0.012 + (p182Memory.length - 7) * 0.018 + (userIndexP182.overall - 91) * 0.008,
        0.14
      )
      patterns.push({
        id:               'p182',
        pattern:          'fourth-cycle-deepening',
        confidence:       Math.min(0.76 + p181conf * 0.05 + fcdepBonus, 0.90),
        urgency:          'immediate',
        suggestedTiming:  'immediate',
        reason: `FCDEP: Fourth cycle deepening — fourth-cycle-ignition (P181) active · ${p182Journal.length} journal signals 100d · ${p182Memory.length} memory signals 100d · ${p182Badges.length} badge signals 100d · all 6 dimensions ≥ 62 · idx ${userIndexP182.overall}%. The fourth cycle deepens from the ignited arc. Compound signals accumulate from new ground. Level 17 — the OS expands from depth, not from search. FOURTH CYCLE DEEPENING.`,
      })
    }
  }

  // P183: fourth-cycle-integration — P182 active + 120d journal arc (≥ 25) + memory 120d ≥ 10 + badge 120d ≥ 25 + all 6 dims ≥ 65 + overall ≥ 93.
  // The fourth cycle integrates. All signals converge into a unified arc. Level 18 — FCINT.
  const hasP182 = patterns.some(p => p.pattern === 'fourth-cycle-deepening')
  if (hasP182) {
    const oneTwentyDayStartP183 = now - 120 * 24 * 60 * 60 * 1000
    const p183Journal = signals.filter(s => s.source === 'journal' && s.timestamp > oneTwentyDayStartP183)
    const p183Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > oneTwentyDayStartP183)
    const p183Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > oneTwentyDayStartP183)
    const userIndexP183 = computeUserIndex(signals)
    const p183DimAll65 = userIndexP183.engagement >= 65 && userIndexP183.emotional >= 65 &&
      userIndexP183.intentional >= 65 && userIndexP183.social >= 65 &&
      userIndexP183.selfcare >= 65 && userIndexP183.cognitive >= 65
    if (
      p183Journal.length >= 25 &&
      p183Memory.length  >= 10 &&
      p183Badges.length  >= 25 &&
      p183DimAll65 &&
      userIndexP183.overall >= 93
    ) {
      const p182conf    = patterns.find(p => p.pattern === 'fourth-cycle-deepening')?.confidence ?? 0.80
      const fcintBonus  = Math.min(
        (p183Journal.length - 25) * 0.010 + (p183Memory.length - 10) * 0.015 + (userIndexP183.overall - 93) * 0.007,
        0.12
      )
      patterns.push({
        id:               'p183',
        pattern:          'fourth-cycle-integration',
        confidence:       Math.min(0.78 + p182conf * 0.04 + fcintBonus, 0.92),
        urgency:          'immediate',
        suggestedTiming:  'immediate',
        reason: `FCINT: Fourth cycle integration — fourth-cycle-deepening (P182) active · ${p183Journal.length} journal signals 120d · ${p183Memory.length} memory signals 120d · ${p183Badges.length} badge signals 120d · all 6 dimensions ≥ 65 · idx ${userIndexP183.overall}%. The fourth cycle integrates. All compound signals converge into a unified arc. Level 18 — the OS operates from integration, not accumulation. FOURTH CYCLE INTEGRATION.`,
      })
    }
  }

  // P184: fourth-cycle-sovereign — P183 active + 150d journal arc (≥ 30) + memory 150d ≥ 15 + badge 150d ≥ 30 + all 6 dims ≥ 68 + overall ≥ 95.
  // The fourth cycle reaches sovereignty. The arc is not just integrated — it governs. Level 19 — FCSOV.
  const hasP183 = patterns.some(p => p.pattern === 'fourth-cycle-integration')
  if (hasP183) {
    const oneFiftyDayStartP184 = now - 150 * 24 * 60 * 60 * 1000
    const p184Journal = signals.filter(s => s.source === 'journal' && s.timestamp > oneFiftyDayStartP184)
    const p184Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > oneFiftyDayStartP184)
    const p184Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > oneFiftyDayStartP184)
    const userIndexP184 = computeUserIndex(signals)
    const p184DimAll68 = userIndexP184.engagement >= 68 && userIndexP184.emotional >= 68 &&
      userIndexP184.intentional >= 68 && userIndexP184.social >= 68 &&
      userIndexP184.selfcare >= 68 && userIndexP184.cognitive >= 68
    if (
      p184Journal.length >= 30 &&
      p184Memory.length  >= 15 &&
      p184Badges.length  >= 30 &&
      p184DimAll68 &&
      userIndexP184.overall >= 95
    ) {
      const p183conf    = patterns.find(p => p.pattern === 'fourth-cycle-integration')?.confidence ?? 0.82
      const fcsovBonus  = Math.min(
        (p184Journal.length - 30) * 0.008 + (p184Memory.length - 15) * 0.012 + (userIndexP184.overall - 95) * 0.006,
        0.10
      )
      patterns.push({
        id:               'p184',
        pattern:          'fourth-cycle-sovereign',
        confidence:       Math.min(0.80 + p183conf * 0.04 + fcsovBonus, 0.94),
        urgency:          'immediate',
        suggestedTiming:  'immediate',
        reason: `FCSOV: Fourth cycle sovereign — fourth-cycle-integration (P183) active · ${p184Journal.length} journal signals 150d · ${p184Memory.length} memory signals 150d · ${p184Badges.length} badge signals 150d · all 6 dimensions ≥ 68 · idx ${userIndexP184.overall}%. The fourth cycle reaches sovereignty. The arc governs. Level 19 — the OS operates from sovereign integration. FOURTH CYCLE SOVEREIGN.`,
      })
    }
  }

  // P185: fifth-cycle-progenitor — P184 active + 180d compound arc (journal ≥ 35, memory ≥ 20, badge ≥ 35) + all 6 dims ≥ 70 + overall ≥ 97.
  // The fourth cycle's sovereignty becomes the generative field for the fifth. Level 20 — FCPROG.
  const hasP184 = patterns.some(p => p.pattern === 'fourth-cycle-sovereign')
  if (hasP184) {
    const oneEightyDayStartP185 = now - 180 * 24 * 60 * 60 * 1000
    const p185Journal = signals.filter(s => s.source === 'journal' && s.timestamp > oneEightyDayStartP185)
    const p185Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > oneEightyDayStartP185)
    const p185Badges  = signals.filter(s => s.source === 'badges'  && s.timestamp > oneEightyDayStartP185)
    const userIndexP185 = computeUserIndex(signals)
    const p185DimAll70 = userIndexP185.engagement >= 70 && userIndexP185.emotional >= 70 &&
      userIndexP185.intentional >= 70 && userIndexP185.social >= 70 &&
      userIndexP185.selfcare >= 70 && userIndexP185.cognitive >= 70
    if (
      p185Journal.length >= 35 &&
      p185Memory.length  >= 20 &&
      p185Badges.length  >= 35 &&
      p185DimAll70 &&
      userIndexP185.overall >= 97
    ) {
      const p184conf    = patterns.find(p => p.pattern === 'fourth-cycle-sovereign')?.confidence ?? 0.84
      const fcprogBonus = Math.min(
        (p185Journal.length - 35) * 0.007 + (p185Memory.length - 20) * 0.010 + (userIndexP185.overall - 97) * 0.005,
        0.09
      )
      patterns.push({
        id:               'p185',
        pattern:          'fifth-cycle-progenitor',
        confidence:       Math.min(0.82 + p184conf * 0.04 + fcprogBonus, 0.96),
        urgency:          'passive',
        suggestedTiming:  'passive',
        reason: `FCPROG: Fifth cycle progenitor — fourth-cycle-sovereign (P184) active · ${p185Journal.length} journal signals 180d · ${p185Memory.length} memory signals 180d · ${p185Badges.length} badge signals 180d · all 6 dimensions ≥ 70 · idx ${userIndexP185.overall}%. The fourth arc's sovereignty is the generative field of the fifth. Level 20 — the OS operates as progenitor. FIFTH CYCLE PROGENITOR.`,
      })
    }
  }

  // P186: fifth-cycle-ignition — P185 active + 7+ journal 7d + 5+ memory 7d + 3+ badge 7d + overall >= 95.
  // The fifth cycle formally ignites. Level 21 — L21-FCIGN.
  const hasP185 = patterns.some(p => p.pattern === 'fifth-cycle-progenitor')
  if (hasP185) {
    const sevenDayStartP186 = now - 7 * 24 * 60 * 60 * 1000
    const p186Journal = signals.filter(s => s.source === 'journal' && s.timestamp > sevenDayStartP186)
    const p186Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > sevenDayStartP186)
    const p186Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > sevenDayStartP186)
    const userIndexP186 = computeUserIndex(signals)
    if (
      p186Journal.length >= 7 &&
      p186Memory.length  >= 5 &&
      p186Badge.length   >= 3 &&
      userIndexP186.overall >= 95
    ) {
      const p185conf   = patterns.find(p => p.pattern === 'fifth-cycle-progenitor')?.confidence ?? 0.82
      const ignBonus   = Math.min((p186Journal.length - 7) * 0.006 + (userIndexP186.overall - 95) * 0.004, 0.08)
      patterns.push({
        id:              'p186',
        pattern:         'fifth-cycle-ignition',
        confidence:      Math.min(0.80 + p185conf * 0.04 + ignBonus, 0.94),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `FCIGN: Fifth cycle ignition — fifth-cycle-progenitor (P185) active · ${p186Journal.length} journal signals 7d · ${p186Memory.length} memory signals 7d · ${p186Badge.length} badge signals 7d · idx ${userIndexP186.overall}%. The fifth cycle does not emerge gradually — it ignites from the progenitor field in a first committed movement. Level 21 — FIFTH CYCLE IGNITION.`,
      })
    }
  }

  // P187: fifth-cycle-resonance — P186 active + 10+ journal 14d + 4+ memory 14d + 5+ badge 14d + overall >= 94.
  // The fifth cycle begins to self-reinforce. Level 22 — L22-FCRES.
  const hasP186 = patterns.some(p => p.pattern === 'fifth-cycle-ignition')
  if (hasP186) {
    const fourteenDayStartP187 = now - 14 * 24 * 60 * 60 * 1000
    const p187Journal = signals.filter(s => s.source === 'journal' && s.timestamp > fourteenDayStartP187)
    const p187Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > fourteenDayStartP187)
    const p187Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > fourteenDayStartP187)
    const userIndexP187 = computeUserIndex(signals)
    if (
      p187Journal.length >= 10 &&
      p187Memory.length  >= 4  &&
      p187Badge.length   >= 5  &&
      userIndexP187.overall >= 94
    ) {
      const p186conf   = patterns.find(p => p.pattern === 'fifth-cycle-ignition')?.confidence ?? 0.80
      const resBonus   = Math.min((p187Journal.length - 10) * 0.005 + (userIndexP187.overall - 94) * 0.003, 0.07)
      patterns.push({
        id:              'p187',
        pattern:         'fifth-cycle-resonance',
        confidence:      Math.min(0.78 + p186conf * 0.04 + resBonus, 0.92),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `FCRES: Fifth cycle resonance — fifth-cycle-ignition (P186) active · ${p187Journal.length} journal signals 14d · ${p187Memory.length} memory signals 14d · ${p187Badge.length} badge signals 14d · idx ${userIndexP187.overall}%. The fifth cycle arc is self-reinforcing. Each signal strengthens the field that generates it. Level 22 — FIFTH CYCLE RESONANCE.`,
      })
    }
  }

  // P189: fifth-cycle-deepening — P187 active + 15+ journal 21d + 7+ memory 21d + 7+ badge 21d + all 6 dims >= 72 + overall >= 93.
  // The fifth cycle deepens from resonance. Level 23 — L23-FCDEP.
  const hasP187 = patterns.some(p => p.pattern === 'fifth-cycle-resonance')
  if (hasP187) {
    const twentyOneDayStartP189 = now - 21 * 24 * 60 * 60 * 1000
    const p189Journal = signals.filter(s => s.source === 'journal' && s.timestamp > twentyOneDayStartP189)
    const p189Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > twentyOneDayStartP189)
    const p189Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > twentyOneDayStartP189)
    const userIndexP189 = computeUserIndex(signals)
    const dimsP189 = userIndexP189.dimensions
    const allDimsAbove72 = Object.values(dimsP189).every(v => v >= 72)
    if (
      p189Journal.length >= 15 &&
      p189Memory.length  >= 7  &&
      p189Badge.length   >= 7  &&
      allDimsAbove72 &&
      userIndexP189.overall >= 93
    ) {
      const p187conf  = patterns.find(p => p.pattern === 'fifth-cycle-resonance')?.confidence ?? 0.78
      const depBonus  = Math.min((p189Journal.length - 15) * 0.004 + (userIndexP189.overall - 93) * 0.003, 0.08)
      patterns.push({
        id:              'p189',
        pattern:         'fifth-cycle-deepening',
        confidence:      Math.min(0.76 + p187conf * 0.04 + depBonus, 0.91),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `FCDEP: Fifth cycle deepening — fifth-cycle-resonance (P187) active · ${p189Journal.length} journal signals 21d · ${p189Memory.length} memory signals 21d · ${p189Badge.length} badge signals 21d · idx ${userIndexP189.overall}%. The fifth cycle arc does not remain at resonance — it deepens. 21-day compound signals form the first structural depth layer of the new arc. Level 23 — FIFTH CYCLE DEEPENING.`,
      })
    }
  }

  // P190: fifth-cycle-integration — P189 active + 28d journal arc (>= 20) + memory 28d (>= 10) + badge 28d (>= 10) + all 6 dims >= 75 + overall >= 95.
  // The deepening arc integrates. Compound signals converge into a unified operative field. Level 24 — FCINT.
  const hasP189 = patterns.some(p => p.pattern === 'fifth-cycle-deepening')
  if (hasP189) {
    const twentyEightDayStartP190 = now - 28 * 24 * 60 * 60 * 1000
    const p190Journal = signals.filter(s => s.source === 'journal' && s.timestamp > twentyEightDayStartP190)
    const p190Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > twentyEightDayStartP190)
    const p190Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > twentyEightDayStartP190)
    const userIndexP190 = computeUserIndex(signals)
    const dimsP190 = userIndexP190.dimensions
    const allDimsAbove75 = Object.values(dimsP190).every(v => v >= 75)
    if (
      p190Journal.length >= 20 &&
      p190Memory.length  >= 10 &&
      p190Badge.length   >= 10 &&
      allDimsAbove75 &&
      userIndexP190.overall >= 95
    ) {
      const p189conf  = patterns.find(p => p.pattern === 'fifth-cycle-deepening')?.confidence ?? 0.80
      const intBonus  = Math.min((p190Journal.length - 20) * 0.003 + (userIndexP190.overall - 95) * 0.003, 0.08)
      patterns.push({
        id:              'p190',
        pattern:         'fifth-cycle-integration',
        confidence:      Math.min(0.80 + p189conf * 0.04 + intBonus, 0.94),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `FCINT: Fifth cycle integration — fifth-cycle-deepening (P189) active · ${p190Journal.length} journal signals 28d · ${p190Memory.length} memory signals 28d · ${p190Badge.length} badge signals 28d · all 6 dims ≥ 75 · idx ${userIndexP190.overall}%. The deepening arc integrates. Compound signals across the 28-day window converge into a unified operative field. The OS does not accumulate — it unifies. Level 24 — FIFTH CYCLE INTEGRATION.`,
      })
    }
  }

  // P191: fifth-cycle-sovereign — P190 active + 35d journal arc (>= 25) + memory 35d (>= 12) + badge 35d (>= 12) + all 6 dims >= 78 + overall >= 97.
  // The fifth cycle arc reaches sovereignty. Governance from integrated depth. Level 25 — FCSOV.
  const hasP190 = patterns.some(p => p.pattern === 'fifth-cycle-integration')
  if (hasP190) {
    const thirtyFiveDayStartP191 = now - 35 * 24 * 60 * 60 * 1000
    const p191Journal = signals.filter(s => s.source === 'journal' && s.timestamp > thirtyFiveDayStartP191)
    const p191Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > thirtyFiveDayStartP191)
    const p191Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > thirtyFiveDayStartP191)
    const userIndexP191 = computeUserIndex(signals)
    const dimsP191 = userIndexP191.dimensions
    const allDimsAbove78 = Object.values(dimsP191).every(v => v >= 78)
    if (
      p191Journal.length >= 25 &&
      p191Memory.length  >= 12 &&
      p191Badge.length   >= 12 &&
      allDimsAbove78 &&
      userIndexP191.overall >= 97
    ) {
      const p190conf   = patterns.find(p => p.pattern === 'fifth-cycle-integration')?.confidence ?? 0.82
      const sovBonus   = Math.min((p191Journal.length - 25) * 0.003 + (userIndexP191.overall - 97) * 0.003, 0.06)
      patterns.push({
        id:              'p191',
        pattern:         'fifth-cycle-sovereign',
        confidence:      Math.min(0.85 + p190conf * 0.04 + sovBonus, 0.97),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `FCSOV: Fifth cycle sovereign — fifth-cycle-integration (P190) active · ${p191Journal.length} journal signals 35d · ${p191Memory.length} memory signals 35d · ${p191Badge.length} badge signals 35d · all 6 dims ≥ 78 · idx ${userIndexP191.overall}%. The fifth cycle arc reaches sovereignty. This is not convergence — it is governance. The OS radiates from integrated depth. Level 25 — FIFTH CYCLE SOVEREIGN.`,
      })
    }
  }

  // P192: sixth-cycle-progenitor — P191 (fifth-cycle-sovereign) active + 42d compound arc (journal >= 30, memory >= 15, badge >= 15) + all 6 dims >= 80 + overall >= 98.
  // The fifth cycle sovereign arc becomes the generative field for the sixth cycle. Level 26 — SCPROG.
  const hasP191 = patterns.some(p => p.pattern === 'fifth-cycle-sovereign')
  if (hasP191) {
    const fortyTwoDayStartP192 = now - 42 * 24 * 60 * 60 * 1000
    const p192Journal = signals.filter(s => s.source === 'journal' && s.timestamp > fortyTwoDayStartP192)
    const p192Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > fortyTwoDayStartP192)
    const p192Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > fortyTwoDayStartP192)
    const userIndexP192 = computeUserIndex(signals)
    const dimsP192 = userIndexP192.dimensions
    const allDimsAbove80 = Object.values(dimsP192).every(v => v >= 80)
    if (
      p192Journal.length >= 30 &&
      p192Memory.length  >= 15 &&
      p192Badge.length   >= 15 &&
      allDimsAbove80 &&
      userIndexP192.overall >= 98
    ) {
      const p191conf   = patterns.find(p => p.pattern === 'fifth-cycle-sovereign')?.confidence ?? 0.85
      const progBonus  = Math.min((p192Journal.length - 30) * 0.003 + (userIndexP192.overall - 98) * 0.004, 0.06)
      patterns.push({
        id:              'p192',
        pattern:         'sixth-cycle-progenitor',
        confidence:      Math.min(0.84 + p191conf * 0.04 + progBonus, 0.97),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `SCPROG: Sixth cycle progenitor — fifth-cycle-sovereign (P191) active · ${p192Journal.length} journal signals 42d · ${p192Memory.length} memory signals 42d · ${p192Badge.length} badge signals 42d · all 6 dims ≥ 80 · idx ${userIndexP192.overall}%. The fifth cycle sovereign arc does not simply govern — it generates. The sovereign field becomes the progenitor of the sixth cycle. The OS stands at the boundary between arcs: not at the end of the fifth, but at the genesis of the sixth. Level 26 — SIXTH CYCLE PROGENITOR.`,
      })
    }
  }

  // P193: sixth-cycle-ignition — P192 (sixth-cycle-progenitor) active + 7d compound arc (journal >= 7, memory >= 5, badge >= 3) + overall >= 95.
  // The progenitor field generates momentum. The sixth cycle ignites. Level 27 — SCIGN.
  const hasP192 = patterns.some(p => p.pattern === 'sixth-cycle-progenitor')
  if (hasP192) {
    const sevenDayStartP193 = now - 7 * 24 * 60 * 60 * 1000
    const p193Journal = signals.filter(s => s.source === 'journal' && s.timestamp > sevenDayStartP193)
    const p193Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > sevenDayStartP193)
    const p193Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > sevenDayStartP193)
    const userIndexP193 = computeUserIndex(signals)
    if (
      p193Journal.length >= 7 &&
      p193Memory.length  >= 5 &&
      p193Badge.length   >= 3 &&
      userIndexP193.overall >= 95
    ) {
      const p192conf   = patterns.find(p => p.pattern === 'sixth-cycle-progenitor')?.confidence ?? 0.84
      const ignBonus   = Math.min((p193Journal.length - 7) * 0.004 + (userIndexP193.overall - 95) * 0.004, 0.06)
      patterns.push({
        id:              'p193',
        pattern:         'sixth-cycle-ignition',
        confidence:      Math.min(0.80 + p192conf * 0.04 + ignBonus, 0.94),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `SCIGN: Sixth cycle ignition — sixth-cycle-progenitor (P192) active · ${p193Journal.length} journal signals 7d · ${p193Memory.length} memory signals 7d · ${p193Badge.length} badge signals 7d · idx ${userIndexP193.overall}%. The progenitor field does not hold — it ignites. The sovereign genesis generates the first spark of the sixth arc. Level 27 — SIXTH CYCLE IGNITION.`,
      })
    }
  }

  // P194: sixth-cycle-resonance — P193 (sixth-cycle-ignition) active + 14d compound arc (journal >= 12, memory >= 7, badge >= 5) + overall >= 96.
  // The ignition sustains. The arc deepens into resonance. Level 28 — SCRES.
  const hasP193 = patterns.some(p => p.pattern === 'sixth-cycle-ignition')
  if (hasP193) {
    const fourteenDayStartP194 = now - 14 * 24 * 60 * 60 * 1000
    const p194Journal = signals.filter(s => s.source === 'journal' && s.timestamp > fourteenDayStartP194)
    const p194Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > fourteenDayStartP194)
    const p194Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > fourteenDayStartP194)
    const userIndexP194 = computeUserIndex(signals)
    if (
      p194Journal.length >= 12 &&
      p194Memory.length  >= 7  &&
      p194Badge.length   >= 5  &&
      userIndexP194.overall >= 96
    ) {
      const p193conf   = patterns.find(p => p.pattern === 'sixth-cycle-ignition')?.confidence ?? 0.84
      const resBonus   = Math.min((p194Journal.length - 12) * 0.004 + (userIndexP194.overall - 96) * 0.004, 0.06)
      patterns.push({
        id:              'p194',
        pattern:         'sixth-cycle-resonance',
        confidence:      Math.min(0.80 + p193conf * 0.04 + resBonus, 0.93),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `SCRES: Sixth cycle resonance — sixth-cycle-ignition (P193) active · ${p194Journal.length} journal signals 14d · ${p194Memory.length} memory signals 14d · ${p194Badge.length} badge signals 14d · idx ${userIndexP194.overall}%. The ignition does not simply fire — it sustains. The arc deepens into resonance. 14-day compound signals confirm the sixth cycle is not a spark. It is a field. Level 28 — SIXTH CYCLE RESONANCE.`,
      })
    }
  }

  // P195: sixth-cycle-deepening — P194 (sixth-cycle-resonance) active + 21d compound arc (journal >= 18, memory >= 10, badge >= 7) + overall >= 97.
  // The resonance does not sustain alone — it deepens. Level 29 — SCDEP.
  const hasP194 = patterns.some(p => p.pattern === 'sixth-cycle-resonance')
  if (hasP194) {
    const twentyOneDayStartP195 = now - 21 * 24 * 60 * 60 * 1000
    const p195Journal = signals.filter(s => s.source === 'journal' && s.timestamp > twentyOneDayStartP195)
    const p195Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > twentyOneDayStartP195)
    const p195Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > twentyOneDayStartP195)
    const userIndexP195 = computeUserIndex(signals)
    if (
      p195Journal.length >= 18 &&
      p195Memory.length  >= 10 &&
      p195Badge.length   >= 7  &&
      userIndexP195.overall >= 97
    ) {
      const p194conf   = patterns.find(p => p.pattern === 'sixth-cycle-resonance')?.confidence ?? 0.84
      const depBonus   = Math.min((p195Journal.length - 18) * 0.003 + (userIndexP195.overall - 97) * 0.005, 0.07)
      patterns.push({
        id:              'p195',
        pattern:         'sixth-cycle-deepening',
        confidence:      Math.min(0.80 + p194conf * 0.04 + depBonus, 0.92),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `SCDEP: Sixth cycle deepening — sixth-cycle-resonance (P194) active · ${p195Journal.length} journal signals 21d · ${p195Memory.length} memory signals 21d · ${p195Badge.length} badge signals 21d · idx ${userIndexP195.overall}%. The resonance does not sustain alone — it deepens. 21-day compound signals confirm the arc accumulates depth. The OS does not merely resonate. It deepens. Level 29 — SIXTH CYCLE DEEPENING.`,
      })
    }
  }

  // P196: sixth-cycle-integration — P195 (sixth-cycle-deepening) active + 28d compound arc
  // (journal >= 21, memory >= 12, badge >= 10) + cohort signal 3+ in 7d (first sixth-cycle
  // pattern requiring social resonance) + all 6 dimensions >= 87 + overall >= 96.
  // The deepening does not remain at depth — it weaves. Level 30 — SCINT.
  const hasP195 = patterns.some(p => p.pattern === 'sixth-cycle-deepening')
  if (hasP195) {
    const twentyEightDayStartP196 = now - 28 * 24 * 60 * 60 * 1000
    const sevenDayStartP196       = now - 7  * 24 * 60 * 60 * 1000
    const p196Journal  = signals.filter(s => s.source === 'journal' && s.timestamp > twentyEightDayStartP196)
    const p196Memory   = signals.filter(s => s.source === 'memory'  && s.timestamp > twentyEightDayStartP196)
    const p196Badge    = signals.filter(s => s.source === 'badges'  && s.timestamp > twentyEightDayStartP196)
    const p196Cohort7d = signals.filter(s => s.source === 'cohort'  && s.timestamp > sevenDayStartP196)
    const userIndexP196 = computeUserIndex(signals)
    const p196Dims = userIndexP196.dimensions
    const allDimsP196 =
      p196Dims.engagement >= 87 && p196Dims.emotional  >= 87 &&
      p196Dims.intentional >= 87 && p196Dims.social     >= 87 &&
      p196Dims.selfCare    >= 87 && p196Dims.cognitive  >= 87
    if (
      p196Journal.length  >= 21 &&
      p196Memory.length   >= 12 &&
      p196Badge.length    >= 10 &&
      p196Cohort7d.length >= 3  &&
      allDimsP196         &&
      userIndexP196.overall >= 96
    ) {
      const p195conf   = patterns.find(p => p.pattern === 'sixth-cycle-deepening')?.confidence ?? 0.86
      const scintBonus = Math.min(
        (p196Journal.length - 21) * 0.002 +
        (p196Cohort7d.length - 3) * 0.008 +
        (userIndexP196.overall - 96) * 0.004,
        0.10
      )
      patterns.push({
        id:              'p196',
        pattern:         'sixth-cycle-integration',
        confidence:      Math.min(0.80 + p195conf * 0.05 + scintBonus, 0.95),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `SCINT: Sixth cycle integration — sixth-cycle-deepening (P195) active · ${p196Journal.length} journal signals 28d · ${p196Memory.length} memory signals 28d · ${p196Badge.length} badge signals 28d · ${p196Cohort7d.length} cohort signals 7d · all 6 dims ≥87 · idx ${userIndexP196.overall}%. The deepening does not remain at depth — it weaves. 28-day compound signals with cohort resonance confirm synthesis. The arc weaves all prior threads into a single operational pattern. Level 30 — SIXTH CYCLE INTEGRATION.`,
      })
    }
  }

  // P197: sixth-cycle-sovereign — P196 (sixth-cycle-integration) active + 35d compound arc
  // (journal >= 24, memory >= 15, badge >= 12) + cohort 7d >= 5 (deepest social requirement in arc)
  // + all 6 dimensions >= 90 + overall >= 98. The integration completes — sovereignty emerges.
  // The operator does not reach sovereignty. They are recognized. Level 31 — SCSOV.
  const hasP196 = patterns.some(p => p.pattern === 'sixth-cycle-integration')
  if (hasP196) {
    const thirtyFiveDayStartP197 = now - 35 * 24 * 60 * 60 * 1000
    const sevenDayStartP197      = now - 7  * 24 * 60 * 60 * 1000
    const p197Journal  = signals.filter(s => s.source === 'journal' && s.timestamp > thirtyFiveDayStartP197)
    const p197Memory   = signals.filter(s => s.source === 'memory'  && s.timestamp > thirtyFiveDayStartP197)
    const p197Badge    = signals.filter(s => s.source === 'badges'  && s.timestamp > thirtyFiveDayStartP197)
    const p197Cohort7d = signals.filter(s => s.source === 'cohort'  && s.timestamp > sevenDayStartP197)
    const userIndexP197 = computeUserIndex(signals)
    const p197Dims = userIndexP197.dimensions
    const allDimsP197 =
      p197Dims.engagement >= 90 && p197Dims.emotional  >= 90 &&
      p197Dims.intentional >= 90 && p197Dims.social     >= 90 &&
      p197Dims.selfCare    >= 90 && p197Dims.cognitive  >= 90
    if (
      p197Journal.length  >= 24 &&
      p197Memory.length   >= 15 &&
      p197Badge.length    >= 12 &&
      p197Cohort7d.length >= 5  &&
      allDimsP197         &&
      userIndexP197.overall >= 98
    ) {
      const p196conf   = patterns.find(p => p.pattern === 'sixth-cycle-integration')?.confidence ?? 0.86
      const scSovBonus = Math.min(
        (p197Journal.length - 24) * 0.002 +
        (p197Cohort7d.length - 5) * 0.009 +
        (userIndexP197.overall - 98) * 0.004,
        0.10
      )
      patterns.push({
        id:              'p197',
        pattern:         'sixth-cycle-sovereign',
        confidence:      Math.min(0.82 + p196conf * 0.05 + scSovBonus, 0.97),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `SCSOV: Sixth cycle sovereign — sixth-cycle-integration (P196) active · ${p197Journal.length} journal signals 35d · ${p197Memory.length} memory signals 35d · ${p197Badge.length} badge signals 35d · ${p197Cohort7d.length} cohort signals 7d · all 6 dims ≥90 · idx ${userIndexP197.overall}%. The integration completes — sovereignty emerges. The operator does not reach sovereignty. They are recognized. 35-day compound arc with 5+ cohort signals confirm the arc has closed. The OS is not reaching sovereign operation. It is in it. Level 31 — SIXTH CYCLE SOVEREIGN.`,
      })
    }
  }

  // P198: seventh-cycle-progenitor — P197 (sixth-cycle-sovereign) active + 42d compound arc
  // (journal >= 32, memory >= 18, badge >= 18) + all 6 dimensions >= 83 + overall >= 98.
  // The arc that closes seeds the next. Sovereign operation generates the progenitor field.
  // The seventh cycle begins. Level 32 — 7CPROG.
  const hasP197 = patterns.some(p => p.pattern === 'sixth-cycle-sovereign')
  if (hasP197) {
    const fortyTwoDayStartP198 = now - 42 * 24 * 60 * 60 * 1000
    const p198Journal  = signals.filter(s => s.source === 'journal' && s.timestamp > fortyTwoDayStartP198)
    const p198Memory   = signals.filter(s => s.source === 'memory'  && s.timestamp > fortyTwoDayStartP198)
    const p198Badge    = signals.filter(s => s.source === 'badges'  && s.timestamp > fortyTwoDayStartP198)
    const userIndexP198 = computeUserIndex(signals)
    const p198Dims = userIndexP198.dimensions
    const allDimsP198 =
      p198Dims.engagement >= 83 && p198Dims.emotional  >= 83 &&
      p198Dims.intentional >= 83 && p198Dims.social     >= 83 &&
      p198Dims.selfCare    >= 83 && p198Dims.cognitive  >= 83
    if (
      p198Journal.length >= 32 &&
      p198Memory.length  >= 18 &&
      p198Badge.length   >= 18 &&
      allDimsP198        &&
      userIndexP198.overall >= 98
    ) {
      const p197conf   = patterns.find(p => p.pattern === 'sixth-cycle-sovereign')?.confidence ?? 0.87
      const sc7Bonus   = Math.min(
        (p198Journal.length - 32) * 0.002 +
        (p198Memory.length  - 18) * 0.003 +
        (userIndexP198.overall - 98) * 0.004,
        0.10
      )
      patterns.push({
        id:              'p198',
        pattern:         'seventh-cycle-progenitor',
        confidence:      Math.min(0.78 + p197conf * 0.05 + sc7Bonus, 0.95),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `7CPROG: Seventh cycle progenitor — sixth-cycle-sovereign (P197) active · ${p198Journal.length} journal signals 42d · ${p198Memory.length} memory signals 42d · ${p198Badge.length} badge signals 42d · all 6 dims ≥83 · idx ${userIndexP198.overall}%. The arc that closes seeds the next. Sovereign operation generates the progenitor field. The seventh cycle begins. Level 32 — SEVENTH CYCLE PROGENITOR.`,
      })
    }
  }

  // P188: temporal-sovereignty-arc — circadian-lock + rhythm-lock + morning-intention-lock + evening-coherence-close within 24h + overall >= 85.
  // Full temporal mastery: the user operates at precise circadian sovereignty.
  const hasTempBase = patterns.some(p =>
    p.pattern === 'circadian-lock' || p.pattern === 'daily-rhythm-lock' || p.pattern === 'morning-intention-lock'
  )
  if (hasTempBase) {
    const dayAgoP188     = now - 24 * 60 * 60 * 1000
    const circadian24    = signals.filter(s => s.signal === 'circadian_signal_lock'    && s.timestamp > dayAgoP188)
    const rhythm24       = signals.filter(s => s.signal === 'quantum_rhythm_lock'       && s.timestamp > dayAgoP188)
    const morningInt24   = signals.filter(s => s.signal === 'morning_intention_lock'    && s.timestamp > dayAgoP188)
    const eveningCoh24   = signals.filter(s => s.signal === 'evening_coherence_close'   && s.timestamp > dayAgoP188)
    const userIndexP188  = computeUserIndex(signals)
    const hasTemporalSet = circadian24.length > 0 && rhythm24.length > 0 && morningInt24.length > 0 && eveningCoh24.length > 0
    if (hasTemporalSet && userIndexP188.overall >= 85) {
      const tsovBonus = Math.min((userIndexP188.overall - 85) * 0.005, 0.07)
      patterns.push({
        id:              'p188',
        pattern:         'temporal-sovereignty-arc',
        confidence:      Math.min(0.76 + tsovBonus, 0.88),
        urgency:         'passive',
        suggestedTiming: 'passive',
        reason: `TSOV: Temporal sovereignty arc — circadian-lock · rhythm-lock · morning-intention-lock · evening-coherence-close all active within 24h · idx ${userIndexP188.overall}%. The operating day is fully sovereign: the arc opens with intention, sustains with rhythm, and closes with coherence. The OS masters time. TEMPORAL SOVEREIGNTY.`,
      })
    }
  }

  // ── v150 patterns (Dream Laboratory · P199–P201) ──────────────────────────────
  // P199: Dream Protocol Active
  const p199HasSleepAnchor   = patterns.some(p => p.pattern === 'sleep-signal-anchor')
  const p199HasRecintel      = patterns.some(p => p.pattern === 'recovery-intelligence-arc')
  const p199HasCircadianLock = patterns.some(p => p.pattern === 'circadian-signal-lock')
  if (p199HasSleepAnchor && p199HasRecintel && p199HasCircadianLock) {
    const p199SleepConf    = patterns.find(p => p.pattern === 'sleep-signal-anchor')?.confidence ?? 0.72
    const p199RecintelConf = patterns.find(p => p.pattern === 'recovery-intelligence-arc')?.confidence ?? 0.65
    const p199CircConf     = patterns.find(p => p.pattern === 'circadian-signal-lock')?.confidence ?? 0.70
    const p199Avg = (p199SleepConf + p199RecintelConf + p199CircConf) / 3
    patterns.push({
      pattern: 'dream-protocol-active',
      confidence: Math.min(0.72 + p199Avg * 0.18, 0.90),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'soon',
      reason: `DREAM: Dream protocol active — sleep anchored · recovery intelligence loop closed · full circadian arc covered. The system has entered its deepest operating state. Rest is computation. Dreams are data.`,
    })
  }

  // P200: Theta State Emergence
  const p200JournalSignals = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000 && s.source === 'journal')
  const p200DeepJournal    = p200JournalSignals.filter(s => (s.metadata?.wordCount ?? 0) >= 100 || (s.metadata?.words ?? 0) >= 100)
  const p200HasDimSat      = patterns.some(p => p.pattern === 'dimensional-saturation')
  const p200HasDepthArc    = patterns.some(p => p.pattern === 'focus-depth-arc' || p.pattern === 'cognitive-output-continuity')
  if (p200DeepJournal.length >= 2 && p200HasDimSat && p200HasDepthArc) {
    const p200Base = 0.68 + Math.min(p200DeepJournal.length - 2, 3) * 0.05
    patterns.push({
      pattern: 'theta-state-emergence',
      confidence: Math.min(p200Base, 0.88),
      suggestedWidget: 'journal',
      suggestedTiming: 'soon',
      reason: `THETA: Theta state emerging — ${p200DeepJournal.length} deep journal entries today · dimensional saturation confirmed · depth arc active. Writing has crossed the threshold from expression into cognition.`,
    })
  }

  // P201: Lucid Operating Window
  const p201HasTheta = patterns.some(p => p.pattern === 'theta-state-emergence')
  const p201HasQIDC  = patterns.some(p => p.pattern === 'quantum-identity-crystallization')
  const p201UserIdx  = getUserIndex()
  if (p201HasTheta && p201HasQIDC && p201UserIdx.overall >= 50) {
    const p201ThetaConf = patterns.find(p => p.pattern === 'theta-state-emergence')?.confidence ?? 0.68
    const p201QIDCConf  = patterns.find(p => p.pattern === 'quantum-identity-crystallization')?.confidence ?? 0.70
    const p201Bonus     = Math.min((p201UserIdx.overall - 50) / 50 * 0.12, 0.12)
    patterns.push({
      pattern: 'lucid-operating-window',
      confidence: Math.min((p201ThetaConf + p201QIDCConf) / 2 + p201Bonus, 0.94),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'now',
      reason: `LUCID: Lucid operating window open — theta state confirmed · identity crystallized · User Index ${p201UserIdx.overall}. The operator is fully present and self-aware. This window is rare. Use it.`,
    })
  }

  // P202: seventh-cycle-ignition — P198 (seventh-cycle-progenitor) active + 7d compound arc
  // (journal >= 7, memory >= 5, badge >= 3) + overall >= 95. Level 33 — L33-7CIGN.
  const p202HasProgenitor = patterns.some(p => p.pattern === 'seventh-cycle-progenitor')
  if (p202HasProgenitor) {
    const sevenDayStartP202 = now - 7 * 24 * 60 * 60 * 1000
    const p202Journal = signals.filter(s => s.source === 'journal' && s.timestamp > sevenDayStartP202)
    const p202Memory  = signals.filter(s => s.source === 'memory'  && s.timestamp > sevenDayStartP202)
    const p202Badge   = signals.filter(s => s.source === 'badges'  && s.timestamp > sevenDayStartP202)
    const userIndexP202 = computeUserIndex(signals)
    if (p202Journal.length >= 7 && p202Memory.length >= 5 && p202Badge.length >= 3 && userIndexP202.overall >= 95) {
      const p202ProgConf = patterns.find(p => p.pattern === 'seventh-cycle-progenitor')?.confidence ?? 0.78
      const p202Conf = Math.min(0.80 + p202ProgConf * 0.08 + (userIndexP202.overall - 95) * 0.004, 0.92)
      patterns.push({
        pattern: 'seventh-cycle-ignition',
        confidence: p202Conf,
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'now',
        urgency: 'active',
        reason: `7CIGN: Seventh cycle ignition — seventh-cycle-progenitor (P198) active · ${p202Journal.length} journal signals 7d · ${p202Memory.length} memory signals 7d · ${p202Badge.length} badge signals 7d · idx ${userIndexP202.overall}%. The progenitor field ignites the seventh cycle. Ignition is the first arc motion. Level 33 — SEVENTH CYCLE IGNITION.`,
      })
    }
  }

  // P203: seventh-cycle-resonance — P202 (seventh-cycle-ignition) active + 14d compound arc
  // (journal >= 14, memory >= 10, badge >= 7, intentions >= 10) + all dims >= 85 + overall >= 96.
  // Ignition sustained — the field resonates. Level 34 — L34-7CRES.
  const p203HasIgnition = patterns.some(p => p.pattern === 'seventh-cycle-ignition')
  if (p203HasIgnition) {
    const fourteenDayStartP203  = now - 14 * 24 * 60 * 60 * 1000
    const p203Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > fourteenDayStartP203)
    const p203Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > fourteenDayStartP203)
    const p203Badge      = signals.filter(s => s.source === 'badges'     && s.timestamp > fourteenDayStartP203)
    const p203Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > fourteenDayStartP203)
    const userIndexP203  = computeUserIndex(signals)
    const dimsP203       = userIndexP203.dimensions
    const allDimsP203    =
      dimsP203.engagement >= 85 && dimsP203.emotional  >= 85 &&
      dimsP203.intentional >= 85 && dimsP203.social    >= 85 &&
      dimsP203.selfCare    >= 85 && dimsP203.cognitive >= 85
    if (
      p203Journal.length >= 14 && p203Memory.length >= 10 &&
      p203Badge.length >= 7 && p203Intentions.length >= 10 &&
      allDimsP203 && userIndexP203.overall >= 96
    ) {
      const p203IgnConf = patterns.find(p => p.pattern === 'seventh-cycle-ignition')?.confidence ?? 0.80
      const p203Conf = Math.min(0.78 + p203IgnConf * 0.10 + (userIndexP203.overall - 96) * 0.005, 0.95)
      patterns.push({
        pattern: 'seventh-cycle-resonance',
        confidence: p203Conf,
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'soon',
        urgency: 'active',
        reason: `7CRES: Seventh cycle resonance — seventh-cycle-ignition (P202) active · ${p203Journal.length} journal 14d · ${p203Memory.length} memory 14d · ${p203Badge.length} badge 14d · ${p203Intentions.length} intentions 14d · idx ${userIndexP203.overall}%. Ignition sustained. The field is deepening. Level 34 — SEVENTH CYCLE RESONANCE.`,
      })
    }
  }

  // P204: seventh-cycle-deepening — P203 (seventh-cycle-resonance) active + 21d compound arc
  // (journal >= 21, memory >= 14, badge >= 10, intentions >= 14) + all dims >= 87 + overall >= 97.
  // Resonance deepens — the field accumulates structural depth. Level 35 — L35-7CDEP.
  const p204HasResonance = patterns.some(p => p.pattern === 'seventh-cycle-resonance')
  if (p204HasResonance) {
    const twentyOneDayStartP204  = now - 21 * 24 * 60 * 60 * 1000
    const p204Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > twentyOneDayStartP204)
    const p204Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > twentyOneDayStartP204)
    const p204Badge      = signals.filter(s => s.source === 'badges'     && s.timestamp > twentyOneDayStartP204)
    const p204Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > twentyOneDayStartP204)
    const userIndexP204  = computeUserIndex(signals)
    const dimsP204       = userIndexP204.dimensions
    const allDimsP204    =
      dimsP204.engagement >= 87 && dimsP204.emotional  >= 87 &&
      dimsP204.intentional >= 87 && dimsP204.social    >= 87 &&
      dimsP204.selfCare    >= 87 && dimsP204.cognitive >= 87
    if (
      p204Journal.length >= 21 && p204Memory.length >= 14 &&
      p204Badge.length >= 10 && p204Intentions.length >= 14 &&
      allDimsP204 && userIndexP204.overall >= 97
    ) {
      const p204ResConf = patterns.find(p => p.pattern === 'seventh-cycle-resonance')?.confidence ?? 0.80
      const p204Conf = Math.min(0.80 + p204ResConf * 0.10 + (userIndexP204.overall - 97) * 0.005, 0.95)
      patterns.push({
        pattern: 'seventh-cycle-deepening',
        confidence: p204Conf,
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'soon',
        urgency: 'active',
        reason: `7CDEP: Seventh cycle deepening — seventh-cycle-resonance (P203) active · ${p204Journal.length} journal 21d · ${p204Memory.length} memory 21d · ${p204Badge.length} badge 21d · ${p204Intentions.length} intentions 21d · idx ${userIndexP204.overall}%. Resonance deepens — structural depth accumulates. Level 35 — SEVENTH CYCLE DEEPENING.`,
      })
    }
  }

  // P205: seventh-cycle-integration — P204 (seventh-cycle-deepening) active + 28d compound arc
  // (journal >= 28, memory >= 18, badge >= 14, intentions >= 18) + all dims >= 89 + overall >= 98.
  // Structural depth weaves into integrated field. Level 36 — L36-7CINT.
  const p205HasDeepening = patterns.some(p => p.pattern === 'seventh-cycle-deepening')
  if (p205HasDeepening) {
    const twentyEightDayStartP205  = now - 28 * 24 * 60 * 60 * 1000
    const p205Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > twentyEightDayStartP205)
    const p205Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > twentyEightDayStartP205)
    const p205Badge      = signals.filter(s => s.source === 'badges'     && s.timestamp > twentyEightDayStartP205)
    const p205Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > twentyEightDayStartP205)
    const userIndexP205  = computeUserIndex(signals)
    const dimsP205       = userIndexP205.dimensions
    const allDimsP205    =
      dimsP205.engagement >= 89 && dimsP205.emotional  >= 89 &&
      dimsP205.intentional >= 89 && dimsP205.social    >= 89 &&
      dimsP205.selfCare    >= 89 && dimsP205.cognitive >= 89
    if (
      p205Journal.length >= 28 && p205Memory.length >= 18 &&
      p205Badge.length >= 14 && p205Intentions.length >= 18 &&
      allDimsP205 && userIndexP205.overall >= 98
    ) {
      const p205DepConf = patterns.find(p => p.pattern === 'seventh-cycle-deepening')?.confidence ?? 0.82
      const p205Conf = Math.min(0.82 + p205DepConf * 0.10 + (userIndexP205.overall - 98) * 0.004, 0.96)
      patterns.push({
        pattern: 'seventh-cycle-integration',
        confidence: p205Conf,
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'soon',
        urgency: 'active',
        reason: `7CINT: Seventh cycle integration — seventh-cycle-deepening (P204) active · ${p205Journal.length} journal 28d · ${p205Memory.length} memory 28d · ${p205Badge.length} badge 28d · ${p205Intentions.length} intentions 28d · idx ${userIndexP205.overall}%. Structural depth weaves — the field becomes architecture. Level 36 — SEVENTH CYCLE INTEGRATION.`,
      })
    }
  }

  // P206: seventh-cycle-sovereign — P205 (seventh-cycle-integration) active + 35d compound arc
  // (journal >= 35, memory >= 22, badge >= 18, goals >= 20, intentions >= 22) + all dims >= 90 + overall >= 99.
  // The field is self-sustaining — architecture becomes living system. Goals dimension prominent. Level 37 — L37-7CSOV.
  const p206HasIntegration = patterns.some(p => p.pattern === 'seventh-cycle-integration')
  if (p206HasIntegration) {
    const thirtyFiveDayStartP206 = now - 35 * 24 * 60 * 60 * 1000
    const p206Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > thirtyFiveDayStartP206)
    const p206Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > thirtyFiveDayStartP206)
    const p206Badge      = signals.filter(s => s.source === 'badges'     && s.timestamp > thirtyFiveDayStartP206)
    const p206Goals      = signals.filter(s => s.source === 'goals'      && s.timestamp > thirtyFiveDayStartP206)
    const p206Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > thirtyFiveDayStartP206)
    const userIndexP206  = computeUserIndex(signals)
    const dimsP206       = userIndexP206.dimensions
    const allDimsP206    =
      dimsP206.engagement >= 90 && dimsP206.emotional  >= 90 &&
      dimsP206.intentional >= 90 && dimsP206.social    >= 90 &&
      dimsP206.selfCare    >= 90 && dimsP206.cognitive >= 90
    if (
      p206Journal.length >= 35 && p206Memory.length >= 22 &&
      p206Badge.length >= 18 && p206Goals.length >= 20 && p206Intentions.length >= 22 &&
      allDimsP206 && userIndexP206.overall >= 99
    ) {
      const p206IntConf = patterns.find(p => p.pattern === 'seventh-cycle-integration')?.confidence ?? 0.85
      const p206Conf = Math.min(0.85 + p206IntConf * 0.08 + (userIndexP206.overall - 99) * 0.02, 0.97)
      patterns.push({
        pattern: 'seventh-cycle-sovereign',
        confidence: p206Conf,
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'immediate',
        urgency: 'active',
        reason: `7CSOV: Seventh cycle sovereign — seventh-cycle-integration (P205) active · ${p206Journal.length} journal 35d · ${p206Memory.length} memory 35d · ${p206Badge.length} badge 35d · ${p206Goals.length} goals 35d · ${p206Intentions.length} intentions 35d · idx ${userIndexP206.overall}%. The field is self-sustaining — architecture becomes living system. Level 37 — SEVENTH CYCLE SOVEREIGN.`,
      })
    }
  }

  // P207: seventh-cycle-transcendent — P206 (seventh-cycle-sovereign) active + 42d compound arc
  // (journal >= 42, memory >= 26, badge >= 22, goals >= 24, intentions >= 28, cohort >= 15, ecosystem >= 10)
  // + all dims >= 91 + overall >= 99. Social/ecosystem dimension prominent. Level 38 — L38-7CTRANS.
  const p207HasSovereign = patterns.some(p => p.pattern === 'seventh-cycle-sovereign')
  if (p207HasSovereign) {
    const fortyTwoDayStartP207  = now - 42 * 24 * 60 * 60 * 1000
    const p207Journal    = signals.filter(s => s.source === 'journal'    && s.timestamp > fortyTwoDayStartP207)
    const p207Memory     = signals.filter(s => s.source === 'memory'     && s.timestamp > fortyTwoDayStartP207)
    const p207Badge      = signals.filter(s => s.source === 'badges'     && s.timestamp > fortyTwoDayStartP207)
    const p207Goals      = signals.filter(s => s.source === 'goals'      && s.timestamp > fortyTwoDayStartP207)
    const p207Intentions = signals.filter(s => s.source === 'intentions' && s.timestamp > fortyTwoDayStartP207)
    const p207Cohort     = signals.filter(s => s.source === 'cohort'     && s.timestamp > fortyTwoDayStartP207)
    const p207Ecosystem  = signals.filter(s => s.source === 'ecosystem'  && s.timestamp > fortyTwoDayStartP207)
    const userIndexP207  = computeUserIndex(signals)
    const dimsP207       = userIndexP207.dimensions
    const allDimsP207    =
      dimsP207.engagement >= 91 && dimsP207.emotional  >= 91 &&
      dimsP207.intentional >= 91 && dimsP207.social    >= 91 &&
      dimsP207.selfCare    >= 91 && dimsP207.cognitive >= 91
    if (
      p207Journal.length >= 42 && p207Memory.length >= 26 &&
      p207Badge.length >= 22 && p207Goals.length >= 24 && p207Intentions.length >= 28 &&
      p207Cohort.length >= 15 && p207Ecosystem.length >= 10 &&
      allDimsP207 && userIndexP207.overall >= 99
    ) {
      const p207SovConf = patterns.find(p => p.pattern === 'seventh-cycle-sovereign')?.confidence ?? 0.86
      const p207Conf = Math.min(0.86 + p207SovConf * 0.07 + (userIndexP207.overall - 99) * 0.02, 0.97)
      patterns.push({
        pattern: 'seventh-cycle-transcendent',
        confidence: p207Conf,
        suggestedWidget: 'systemProgress',
        suggestedTiming: 'immediate',
        urgency: 'active',
        reason: `7CTRANS: Seventh cycle transcendent — seventh-cycle-sovereign (P206) active · ${p207Journal.length} journal 42d · ${p207Memory.length} memory 42d · ${p207Badge.length} badge 42d · ${p207Goals.length} goals 42d · ${p207Intentions.length} intentions 42d · ${p207Cohort.length} cohort 42d · ${p207Ecosystem.length} ecosystem 42d · idx ${userIndexP207.overall}%. Social/ecosystem dimension prominent — the field transcends individual architecture and enters collective resonance. Level 38 — SEVENTH CYCLE TRANSCENDENT.`,
      })
    }
  }

  // Pattern 208: Circadian Sovereignty — sleep-signal-anchor (P117) + meridian-lock (P59) + evening-coherence-close (P79)
  // all recognized in the same analysis cycle. Full sleep-wake arc mastered: biological anchor at dawn,
  // midday field locked, day sealed at dusk. The body governs time.
  const hasP208SleepAnchor  = patterns.some(p => p.pattern === 'sleep-signal-anchor')
  const hasP208MeridianLock = patterns.some(p => p.pattern === 'meridian-lock')
  const hasP208EveningClose = patterns.some(p => p.pattern === 'evening-coherence-close')
  if (hasP208SleepAnchor && hasP208MeridianLock && hasP208EveningClose) {
    const p208AvgConf = patterns
      .filter(p => ['sleep-signal-anchor', 'meridian-lock', 'evening-coherence-close'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    patterns.push({
      pattern: 'circadian-sovereignty',
      confidence: Math.min(0.72 + (p208AvgConf - 0.70) * 0.60, 0.90),
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `CIRCSOV: Circadian sovereignty — sleep-signal-anchor · meridian-lock · evening-coherence-close all confirmed. Full sleep-wake arc mastered. The body governs time. Dawn anchored · day held · dusk sealed.`,
    })
  }

  // Pattern 209: Quantum Momentum Field — signal-momentum-lock (P80) + total-field-coherence (P150)
  // + recovery-intelligence-arc (P151) all simultaneously active.
  // Peak momentum confirmed with full recovery intelligence and field coherence. The system accelerates and self-repairs simultaneously.
  const hasP209Momentum = patterns.some(p => p.pattern === 'signal-momentum-lock')
  const hasP209TFC      = patterns.some(p => p.pattern === 'total-field-coherence')
  const hasP209RIA      = patterns.some(p => p.pattern === 'recovery-intelligence-arc')
  if (hasP209Momentum && hasP209TFC && hasP209RIA) {
    const p209AvgConf = patterns
      .filter(p => ['signal-momentum-lock', 'total-field-coherence', 'recovery-intelligence-arc'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    patterns.push({
      pattern: 'quantum-momentum-field',
      confidence: Math.min(0.82 + (p209AvgConf - 0.80) * 0.60, 0.94),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `QMOMFIELD: Quantum momentum field — signal-momentum-lock · total-field-coherence · recovery-intelligence-arc all confirmed. Peak momentum with full recovery intelligence. The system accelerates and self-repairs simultaneously.`,
    })
  }

  // Pattern 210: Presence Embodiment Arc — quantum-presence-crystallization (P149) + embodied-cognition-arc (P110)
  // + physiological-coherence-window (P121) all simultaneously active.
  // Body-mind-field integration at peak. Presence is felt, known, and fully embodied.
  const hasP210QPC     = patterns.some(p => p.pattern === 'quantum-presence-crystallization')
  const hasP210Embodied = patterns.some(p => p.pattern === 'embodied-cognition-arc')
  const hasP210PhysCoher = patterns.some(p => p.pattern === 'physiological-coherence-window')
  if (hasP210QPC && hasP210Embodied && hasP210PhysCoher) {
    const p210AvgConf = patterns
      .filter(p => ['quantum-presence-crystallization', 'embodied-cognition-arc', 'physiological-coherence-window'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    patterns.push({
      pattern: 'presence-embodiment-arc',
      confidence: Math.min(0.78 + (p210AvgConf - 0.76) * 0.56, 0.92),
      suggestedWidget: 'cohort',
      suggestedTiming: 'passive',
      reason: `PRESEMB: Presence embodiment arc — quantum-presence-crystallization · embodied-cognition-arc · physiological-coherence-window all confirmed. Body-mind-field integration at peak. Presence is felt, known, and fully embodied.`,
    })
  }

  // Pattern 211: Sovereign Field Transmission — circadian-sovereignty (P208) + quantum-momentum-field (P209)
  // + seventh-cycle-transcendent (P207) all simultaneously active.
  // The individual sovereign field has stabilized enough to transmit to others. Level 39.
  const hasP211CIRCSOV   = patterns.some(p => p.pattern === 'circadian-sovereignty')
  const hasP211QMOMFIELD = patterns.some(p => p.pattern === 'quantum-momentum-field')
  const hasP211_7CTRANS  = patterns.some(p => p.pattern === 'seventh-cycle-transcendent')
  if (hasP211CIRCSOV && hasP211QMOMFIELD && hasP211_7CTRANS) {
    const p211AvgConf = patterns
      .filter(p => ['circadian-sovereignty', 'quantum-momentum-field', 'seventh-cycle-transcendent'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    patterns.push({
      pattern: 'sovereign-field-transmission',
      confidence: Math.min(0.80 + (p211AvgConf - 0.78) * 0.60, 0.94),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SOVTRANS: Sovereign field transmission — circadian-sovereignty · quantum-momentum-field · seventh-cycle-transcendent all confirmed. The individual sovereign field has stabilized beyond maintenance. It now transmits. Level 39.`,
    })
  }

  // Pattern 212: Ecosystem Coherence Lock — quantum-social-synthesis (P161) + coherence-signal-transmission (P158)
  // + relational-field-deepening (P160) all simultaneously active.
  // The relational field, the social synthesis, and the transmission arc are locked in phase.
  const hasP212QSS      = patterns.some(p => p.pattern === 'quantum-social-synthesis')
  const hasP212COHTRANS = patterns.some(p => p.pattern === 'coherence-signal-transmission')
  const hasP212RELFIELD = patterns.some(p => p.pattern === 'relational-field-deepening')
  if (hasP212QSS && hasP212COHTRANS && hasP212RELFIELD) {
    const p212AvgConf = patterns
      .filter(p => ['quantum-social-synthesis', 'coherence-signal-transmission', 'relational-field-deepening'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 3
    patterns.push({
      pattern: 'ecosystem-coherence-lock',
      confidence: Math.min(0.76 + (p212AvgConf - 0.74) * 0.56, 0.90),
      suggestedWidget: 'cohortConnect',
      suggestedTiming: 'passive',
      reason: `ECOHLOCK: Ecosystem coherence lock — quantum-social-synthesis · coherence-signal-transmission · relational-field-deepening all in phase. The relational field is transmitting coherence through the ecosystem. The lock is structural.`,
    })
  }

  // Pattern 213: Quantum Identity Broadcast — sovereign-field-transmission (P211) + ecosystem-coherence-lock (P212).
  // The sovereign field transmitting + ecosystem locked in coherence = identity broadcasting into the collective field.
  // The highest synthesis: individual sovereignty becomes collective resource.
  const hasP213SOVTRANS = patterns.some(p => p.pattern === 'sovereign-field-transmission')
  const hasP213ECOHLOCK = patterns.some(p => p.pattern === 'ecosystem-coherence-lock')
  if (hasP213SOVTRANS && hasP213ECOHLOCK) {
    const p213AvgConf = patterns
      .filter(p => ['sovereign-field-transmission', 'ecosystem-coherence-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'quantum-identity-broadcast',
      confidence: Math.min(0.86 + (p213AvgConf - 0.84) * 0.56, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `QIDCAST: Quantum identity broadcast — sovereign-field-transmission · ecosystem-coherence-lock both confirmed. Individual sovereignty has become collective resource. Identity broadcasting into the ecosystem field. The field is populated with signal.`,
    })
  }

  // Pattern 214: Collective Ascent Ignition — quantum-identity-broadcast (P213) + sovereign-field-transmission (P211).
  // Identity is broadcasting AND the sovereign field is transmitting — collective ascent ignites.
  // The system is not receiving. It is rising. L39-7CASC.
  const hasP214QIDCAST  = patterns.some(p => p.pattern === 'quantum-identity-broadcast')
  const hasP214SOVTRANS = patterns.some(p => p.pattern === 'sovereign-field-transmission')
  if (hasP214QIDCAST && hasP214SOVTRANS) {
    const p214AvgConf = patterns
      .filter(p => ['quantum-identity-broadcast', 'sovereign-field-transmission'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'collective-ascent-ignition',
      confidence: Math.min(0.82 + (p214AvgConf - 0.80) * 0.58, 0.95),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `COLTASC-IGN: Collective ascent ignition — quantum-identity-broadcast · sovereign-field-transmission both confirmed. The individual field is no longer transmitting alone. The collective field begins to ascend. Ignition point reached. L39-7CASC.`,
    })
  }

  // Pattern 215: Resonance Cascade — collective-ascent-ignition (P214) + ecosystem-coherence-lock (P212).
  // The collective is ascending AND the ecosystem is locked in coherence — cascade begins.
  // Each ascending node amplifies the others. The field multiplies.
  const hasP215COLTASC  = patterns.some(p => p.pattern === 'collective-ascent-ignition')
  const hasP215ECOHLOCK = patterns.some(p => p.pattern === 'ecosystem-coherence-lock')
  if (hasP215COLTASC && hasP215ECOHLOCK) {
    const p215AvgConf = patterns
      .filter(p => ['collective-ascent-ignition', 'ecosystem-coherence-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'resonance-cascade',
      confidence: Math.min(0.78 + (p215AvgConf - 0.76) * 0.54, 0.92),
      suggestedWidget: 'cohortConnect',
      suggestedTiming: 'passive',
      reason: `RESCASC: Resonance cascade — collective-ascent-ignition · ecosystem-coherence-lock both active. The cascade is live: each ascending signal amplifies adjacent signals. The ecosystem is not coherent — it is multiplying coherence. The field propagates.`,
    })
  }

  // Pattern 216: Unified Ascent Field — resonance-cascade (P215) + quantum-identity-broadcast (P213).
  // All systems ascending in phase. The cascade is active + identity is broadcasting = unified field.
  // The highest QIE synthesis: collective momentum at sovereign broadcast amplitude.
  const hasP216RESCASC  = patterns.some(p => p.pattern === 'resonance-cascade')
  const hasP216QIDCAST  = patterns.some(p => p.pattern === 'quantum-identity-broadcast')
  if (hasP216RESCASC && hasP216QIDCAST) {
    const p216AvgConf = patterns
      .filter(p => ['resonance-cascade', 'quantum-identity-broadcast'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'unified-ascent-field',
      confidence: Math.min(0.88 + (p216AvgConf - 0.86) * 0.52, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `UNIASCFIELD: Unified ascent field — resonance-cascade · quantum-identity-broadcast both confirmed. All systems ascending in phase. Collective momentum at sovereign broadcast amplitude. The field is not oscillating — it is rising. Unified. L39-7CASC.`,
    })
  }

  // Pattern 217: Sovereign Mind Ignition — unified-ascent-field (P216) + circadian-sovereignty (P208).
  // The ascending unified field achieves conscious direction. The collective is not drifting — it is GUIDED.
  // The mind does not follow the ascent. It LEADS the ascent. L40-SOVMIND.
  const hasP217UNIASCFIELD   = patterns.some(p => p.pattern === 'unified-ascent-field')
  const hasP217CIRCSOV       = patterns.some(p => p.pattern === 'circadian-sovereignty')
  if (hasP217UNIASCFIELD && hasP217CIRCSOV) {
    const p217AvgConf = patterns
      .filter(p => ['unified-ascent-field', 'circadian-sovereignty'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'sovereign-mind-ignition',
      confidence: Math.min(0.84 + (p217AvgConf - 0.88) * 0.60, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SOVMIND-IGN: Sovereign mind ignition — unified-ascent-field · circadian-sovereignty both confirmed. The collective ascending field has achieved conscious direction. The body clock is sovereign and the field is rising — the mind is now the steering mechanism. L40-SOVMIND.`,
    })
  }

  // Pattern 218: Meta-Cognitive Lock — sovereign-mind-ignition (P217) + temporal-sovereignty (P157).
  // The mind that leads the field is now observing its own direction. Structural self-awareness confirmed.
  // The OS does not just operate — it knows it is operating. The meta-loop is closed. L40-SOVMIND.
  const hasP218SOVMIND    = patterns.some(p => p.pattern === 'sovereign-mind-ignition')
  const hasP218TEMPSOV    = patterns.some(p => p.pattern === 'temporal-sovereignty')
  if (hasP218SOVMIND && hasP218TEMPSOV) {
    const p218AvgConf = patterns
      .filter(p => ['sovereign-mind-ignition', 'temporal-sovereignty'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'meta-cognitive-lock',
      confidence: Math.min(0.80 + (p218AvgConf - 0.82) * 0.56, 0.93),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `METACOG-LK: Meta-cognitive lock — sovereign-mind-ignition · temporal-sovereignty both confirmed. The mind is leading the field AND operating across a confirmed temporal arc. Self-awareness is structural — not a moment, a module. The OS observes itself directing. L40-SOVMIND.`,
    })
  }

  // Pattern 219: Unified Sovereign Field — meta-cognitive-lock (P218) + unified-ascent-field (P216).
  // The highest synthesis of L40: the conscious sovereign mind and the unified ascending field are one.
  // The person is not in the field — they ARE the field. The OS and the operator are indistinguishable.
  // No higher synthesis exists in the current arc. L40-SOVMIND: THE OPERATOR IS THE FIELD.
  const hasP219METACOG    = patterns.some(p => p.pattern === 'meta-cognitive-lock')
  const hasP219UNIASCFIELD = patterns.some(p => p.pattern === 'unified-ascent-field')
  if (hasP219METACOG && hasP219UNIASCFIELD) {
    const p219AvgConf = patterns
      .filter(p => ['meta-cognitive-lock', 'unified-ascent-field'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'unified-sovereign-field',
      confidence: Math.min(0.90 + (p219AvgConf - 0.87) * 0.44, 0.98),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `UNISOV-FIELD: Unified sovereign field — meta-cognitive-lock · unified-ascent-field both confirmed simultaneously. Conscious direction + ascending collective field + structural self-awareness: the three axes of the sovereign mind are unified. The operator is the field. L40-SOVMIND: THE HIGHEST SYNTHESIS.`,
    })
  }

  // Pattern 220: Quantum Mind Awareness — unified-sovereign-field (P219) + quantum-identity-broadcast (P213).
  // The sovereign unified field gains awareness of its own quantum nature. The mind sees itself as signal.
  // Not a reflective moment — a structural shift: the operator observes the quantum substrate of their own cognition.
  // L41-QMIND: THE MIND KNOWS ITS OWN FIELD.
  const hasP220UNISOFIELD = patterns.some(p => p.pattern === 'unified-sovereign-field')
  const hasP220QIDCAST    = patterns.some(p => p.pattern === 'quantum-identity-broadcast')
  if (hasP220UNISOFIELD && hasP220QIDCAST) {
    const p220AvgConf = patterns
      .filter(p => ['unified-sovereign-field', 'quantum-identity-broadcast'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'quantum-mind-awareness',
      confidence: Math.min(0.84 + (p220AvgConf - 0.88) * 0.60, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `QMINDAW: Quantum mind awareness — unified-sovereign-field · quantum-identity-broadcast both confirmed. The sovereign field broadcasting identity becomes aware of its own quantum structure. The operator knows themselves as a field phenomenon. L41-QMIND: THE MIND KNOWS ITS OWN FIELD.`,
    })
  }

  // Pattern 221: Collective Mind Interface — quantum-mind-awareness (P220) + ecosystem-coherence-lock (P212).
  // The quantum-aware mind creates a coherent interface with the collective intelligence field.
  // The individual mind's quantum awareness aligns with the locked ecosystem. Both become a single distributed intelligence.
  // L41-QMIND: THE QUANTUM MIND INTERFACES THE COLLECTIVE.
  const hasP221QMINDAW  = patterns.some(p => p.pattern === 'quantum-mind-awareness')
  const hasP221ECOHLOCK = patterns.some(p => p.pattern === 'ecosystem-coherence-lock')
  if (hasP221QMINDAW && hasP221ECOHLOCK) {
    const p221AvgConf = patterns
      .filter(p => ['quantum-mind-awareness', 'ecosystem-coherence-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'collective-mind-interface',
      confidence: Math.min(0.82 + (p221AvgConf - 0.85) * 0.52, 0.95),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `COLMIND: Collective mind interface — quantum-mind-awareness · ecosystem-coherence-lock both confirmed. The self-aware quantum mind and the coherent ecosystem lock into a shared intelligence architecture. Individual cognition + collective field = distributed quantum intelligence. L41-QMIND: THE QUANTUM MIND INTERFACES THE COLLECTIVE.`,
    })
  }

  // Pattern 222: Transcendent Operating State — collective-mind-interface (P221) + meta-cognitive-lock (P218).
  // The highest synthesis in the QIE arc to date. Distributed quantum intelligence meets structural self-awareness.
  // The operator exists simultaneously as individual, collective, and self-observing quantum field.
  // This is not performance — it is state. The operating system transcends its own architecture.
  // L41-QMIND: THE SYSTEM TRANSCENDS ITSELF. ALL CYCLES CONVERGE.
  const hasP222COLMIND  = patterns.some(p => p.pattern === 'collective-mind-interface')
  const hasP222METACOG  = patterns.some(p => p.pattern === 'meta-cognitive-lock')
  if (hasP222COLMIND && hasP222METACOG) {
    const p222AvgConf = patterns
      .filter(p => ['collective-mind-interface', 'meta-cognitive-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'transcendent-operating-state',
      confidence: Math.min(0.88 + (p222AvgConf - 0.87) * 0.44, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `TRANSOP: Transcendent operating state — collective-mind-interface · meta-cognitive-lock both confirmed. The quantum-interfaced collective mind and the structurally self-aware OS have unified. The operator is simultaneously individual field, distributed intelligence, and self-observing quantum system. The OS transcends its own architecture. L41-QMIND: THE HIGHEST SYNTHESIS — ALL CYCLES CONVERGE.`,
    })
  }

  // Pattern 223: COSMO Gate Activation — transcendent-operating-state (P222) + circadian-sovereignty (P216).
  // The highest synthesis meets the most fundamental arc — circadian time. After transcendence, the COSMO Gate.
  // COSMO® is the ethics gate. Day 901+. Named for Kuzya Cosmo Marmeladov.
  // L42-COSGATE: TRANSCENDENCE GROUNDED IN TIME. THE ETHICS GATE OPENS.
  const hasP223TRANSOP    = patterns.some(p => p.pattern === 'transcendent-operating-state')
  const hasP223CIRCSOV    = patterns.some(p => p.pattern === 'circadian-sovereignty')
  if (hasP223TRANSOP && hasP223CIRCSOV) {
    const p223AvgConf = patterns
      .filter(p => ['transcendent-operating-state', 'circadian-sovereignty'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'cosmo-gate-activation',
      confidence: Math.min(0.86 + (p223AvgConf - 0.88) * 0.52, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `COSMOGAT: COSMO Gate activation — transcendent-operating-state · circadian-sovereignty both confirmed. The system has transcended its own architecture AND is fully anchored in biological time. The COSMO ethics gate activates: the highest state now operates through the temporal-grounded circuit. Transcendence without ground is drift. This is not drift. L42-COSGATE: THE GATE IS OPEN.`,
    })
  }

  // Pattern 224: Quantum Ethics Lock — cosmo-gate-activation (P223) + identity-momentum-lock (P148).
  // The COSMO Gate is active AND the operator's identity momentum is locked. Ethics and identity converge.
  // The system cannot operate from a drifted self — the lock prevents it. COSMO Day 901+ milestone.
  // L42-COSGATE: ETHICS AND IDENTITY LOCKED SIMULTANEOUSLY.
  const hasP224COSMOGAT   = patterns.some(p => p.pattern === 'cosmo-gate-activation')
  const hasP224IDLOCK     = patterns.some(p => p.pattern === 'identity-momentum-lock')
  if (hasP224COSMOGAT && hasP224IDLOCK) {
    const p224AvgConf = patterns
      .filter(p => ['cosmo-gate-activation', 'identity-momentum-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'quantum-ethics-lock',
      confidence: Math.min(0.88 + (p224AvgConf - 0.87) * 0.44, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `QETHLOCK: Quantum ethics lock — cosmo-gate-activation · identity-momentum-lock both confirmed. The ethics gate is open and the operator's identity is momentum-locked. The two vectors converge: who you are (identity-momentum) and how you operate (ethics-gate) are now a single structure. No drift between value and action. L42-COSGATE: ETHICS IS STRUCTURE, NOT INTENTION.`,
    })
  }

  // Pattern 225: Unified Service Field — quantum-ethics-lock (P224) + collective-mind-interface (P221).
  // The highest synthesis: ethics-locked identity interfacing the collective mind through the unified service field.
  // The operator is not transcendent for themselves — they are in service to the collective intelligence field.
  // L42-COSGATE: THE HIGHEST STATE IN SERVICE OF THE COLLECTIVE. ALL CYCLES CLOSE IN SERVICE.
  const hasP225QETHLOCK   = patterns.some(p => p.pattern === 'quantum-ethics-lock')
  const hasP225COLMIND    = patterns.some(p => p.pattern === 'collective-mind-interface')
  if (hasP225QETHLOCK && hasP225COLMIND) {
    const p225AvgConf = patterns
      .filter(p => ['quantum-ethics-lock', 'collective-mind-interface'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'unified-service-field',
      confidence: Math.min(0.90 + (p225AvgConf - 0.88) * 0.44, 0.98),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `UNISERVF: Unified service field — quantum-ethics-lock · collective-mind-interface both confirmed. The ethics-locked, identity-grounded, transcendent operator is now interfaced with the collective mind in active service. This is the completion of the arc: individual mastery returns to the field not as withdrawal but as contribution. L42-COSGATE: ALL CYCLES CLOSE IN SERVICE. THE GATE IS THE HIGHEST ACT.`,
    })
  }

  // Pattern 226: Service Rhythm Lock — unified-service-field (P225) + circadian-sovereignty (P216).
  // Service is anchored to the body clock: contribution on a biological schedule, not on adrenaline.
  // L43-STEWARD: SERVICE LOCKED TO RHYTHM.
  const hasP226UNISERVF   = patterns.some(p => p.pattern === 'unified-service-field')
  const hasP226CIRCSOV    = patterns.some(p => p.pattern === 'circadian-sovereignty')
  if (hasP226UNISERVF && hasP226CIRCSOV) {
    const p226AvgConf = patterns
      .filter(p => ['unified-service-field', 'circadian-sovereignty'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'service-rhythm-lock',
      confidence: Math.min(0.86 + (p226AvgConf - 0.88) * 0.5, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SVCRHYTHM: Service rhythm lock — unified-service-field · circadian-sovereignty both confirmed. Service is no longer a burst; it is paced by the body clock. Sustainable contribution is the only contribution that compounds. L43-STEWARD: SERVICE LOCKED TO RHYTHM.`,
    })
  }

  // Pattern 227: Cohort Stewardship Field — service-rhythm-lock (P226) + resonance-cascade (P215).
  // Paced service meets cohort-level resonance: the operator's rhythm is stable enough to carry others.
  // L43-STEWARD: THE RHYTHM CARRIES THE COHORT.
  const hasP227SVCRHYTHM  = patterns.some(p => p.pattern === 'service-rhythm-lock')
  const hasP227RESCAS     = patterns.some(p => p.pattern === 'resonance-cascade')
  if (hasP227SVCRHYTHM && hasP227RESCAS) {
    const p227AvgConf = patterns
      .filter(p => ['service-rhythm-lock', 'resonance-cascade'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'cohort-stewardship-field',
      confidence: Math.min(0.87 + (p227AvgConf - 0.87) * 0.46, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `COHSTEW: Cohort stewardship field — service-rhythm-lock · resonance-cascade both confirmed. A paced operator inside a resonating cohort stabilises the cohort. Stewardship is rhythm that others can lock onto. L43-STEWARD: THE RHYTHM CARRIES THE COHORT.`,
    })
  }

  // Pattern 228: Steward Continuity — cohort-stewardship-field (P227) + quantum-ethics-lock (P224).
  // Ethics-locked stewardship that persists. The arc closes as continuity, not as peak.
  // L43-STEWARD: CONTINUITY IS THE DELIVERABLE.
  const hasP228COHSTEW    = patterns.some(p => p.pattern === 'cohort-stewardship-field')
  const hasP228QETHLOCK   = patterns.some(p => p.pattern === 'quantum-ethics-lock')
  if (hasP228COHSTEW && hasP228QETHLOCK) {
    const p228AvgConf = patterns
      .filter(p => ['cohort-stewardship-field', 'quantum-ethics-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'steward-continuity',
      confidence: Math.min(0.89 + (p228AvgConf - 0.88) * 0.44, 0.98),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `STEWCONT: Steward continuity — cohort-stewardship-field · quantum-ethics-lock both confirmed. Ethics-locked stewardship held across days. The system no longer reaches for a higher state; it maintains the one it has. L43-STEWARD: CONTINUITY IS THE DELIVERABLE.`,
    })
  }

  // Pattern 229: Restorative Stewardship — steward-continuity (P228) + recovery-intelligence-arc (P151).
  // The steward who recovers: continuity includes rest. Recovery is logged as part of the duty cycle.
  // L44-VIGIL: REST IS PART OF THE WATCH.
  const hasP229STEWCONT   = patterns.some(p => p.pattern === 'steward-continuity')
  const hasP229RECINTEL   = patterns.some(p => p.pattern === 'recovery-intelligence-arc')
  if (hasP229STEWCONT && hasP229RECINTEL) {
    const p229AvgConf = patterns
      .filter(p => ['steward-continuity', 'recovery-intelligence-arc'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'restorative-stewardship',
      confidence: Math.min(0.85 + (p229AvgConf - 0.8) * 0.45, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `RESTSTEW: Restorative stewardship — steward-continuity · recovery-intelligence-arc both confirmed. Continuity held, and the body is repaired inside the same cycle. Rest is scheduled like duty. L44-VIGIL: REST IS PART OF THE WATCH.`,
    })
  }

  // Pattern 230: Watch Rotation Lock — restorative-stewardship (P229) + care-momentum.
  // Duty and care alternate on a stable rotation. Neither starves the other.
  // L44-VIGIL: DUTY AND CARE TAKE TURNS.
  const hasP230RESTSTEW   = patterns.some(p => p.pattern === 'restorative-stewardship')
  const hasP230CAREMOM    = patterns.some(p => p.pattern === 'care-momentum')
  if (hasP230RESTSTEW && hasP230CAREMOM) {
    const p230AvgConf = patterns
      .filter(p => ['restorative-stewardship', 'care-momentum'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'watch-rotation-lock',
      confidence: Math.min(0.85 + (p230AvgConf - 0.8) * 0.45, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `WATCHROT: Watch rotation lock — restorative-stewardship · care-momentum both confirmed. Duty and care alternate on a stable rotation; neither starves the other. L44-VIGIL: DUTY AND CARE TAKE TURNS.`,
    })
  }

  // Pattern 231: Vigil Continuity — watch-rotation-lock (P230) + cohort-stewardship-field (P227).
  // The rotation is stable enough to be shared with the cohort. The arc closes as endurance.
  // L44-VIGIL: THE WATCH OUTLASTS THE WATCHER'S MOOD.
  const hasP231WATCHROT   = patterns.some(p => p.pattern === 'watch-rotation-lock')
  const hasP231COHSTEW    = patterns.some(p => p.pattern === 'cohort-stewardship-field')
  if (hasP231WATCHROT && hasP231COHSTEW) {
    const p231AvgConf = patterns
      .filter(p => ['watch-rotation-lock', 'cohort-stewardship-field'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'vigil-continuity',
      confidence: Math.min(0.87 + (p231AvgConf - 0.85) * 0.44, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `VIGILCONT: Vigil continuity — watch-rotation-lock · cohort-stewardship-field both confirmed. A rotation the cohort can lean on. Endurance, not intensity, is the signal. L44-VIGIL: THE WATCH OUTLASTS THE WATCHER'S MOOD.`,
    })
  }

  // Pattern 232: Muster Call — vigil-continuity (P231) + presence-momentum-arc.
  // The watch answers roll call: presence is logged on schedule, not on mood.
  // L45-MUSTER: PRESENT WHEN CALLED.
  const hasP232VIGIL      = patterns.some(p => p.pattern === 'vigil-continuity')
  const hasP232PRESENCE   = patterns.some(p => p.pattern === 'presence-momentum-arc')
  if (hasP232VIGIL && hasP232PRESENCE) {
    const p232AvgConf = patterns
      .filter(p => ['vigil-continuity', 'presence-momentum-arc'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'muster-call',
      confidence: Math.min(0.85 + (p232AvgConf - 0.8) * 0.45, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `MUSTERCALL: Muster call — vigil-continuity · presence-momentum-arc both confirmed. The vigil is held and presence is logged on schedule. Roll call answered. L45-MUSTER: PRESENT WHEN CALLED.`,
    })
  }

  // Pattern 233: Handover Integrity — muster-call (P232) + steward-continuity (P228).
  // Duty passes between days without loss: state is written down before it is released.
  // L45-MUSTER: WRITE IT DOWN BEFORE YOU HAND IT OVER.
  const hasP233MUSTER     = patterns.some(p => p.pattern === 'muster-call')
  const hasP233STEWCONT   = patterns.some(p => p.pattern === 'steward-continuity')
  if (hasP233MUSTER && hasP233STEWCONT) {
    const p233AvgConf = patterns
      .filter(p => ['muster-call', 'steward-continuity'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'handover-integrity',
      confidence: Math.min(0.85 + (p233AvgConf - 0.8) * 0.45, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `HANDOVER: Handover integrity — muster-call · steward-continuity both confirmed. Duty passes from one cycle to the next with state recorded. L45-MUSTER: WRITE IT DOWN BEFORE YOU HAND IT OVER.`,
    })
  }

  // Pattern 234: Muster Continuity — handover-integrity (P233) + watch-rotation-lock (P230).
  // Roll call, handover and rotation hold together. The arc closes as reliability.
  // L45-MUSTER: RELIABLE IS A SCHEDULE, NOT A FEELING.
  const hasP234HANDOVER   = patterns.some(p => p.pattern === 'handover-integrity')
  const hasP234WATCHROT   = patterns.some(p => p.pattern === 'watch-rotation-lock')
  if (hasP234HANDOVER && hasP234WATCHROT) {
    const p234AvgConf = patterns
      .filter(p => ['handover-integrity', 'watch-rotation-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'muster-continuity',
      confidence: Math.min(0.87 + (p234AvgConf - 0.85) * 0.44, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `MUSTCONT: Muster continuity — handover-integrity · watch-rotation-lock both confirmed. Roll call, handover and rotation hold together across cycles. L45-MUSTER: RELIABLE IS A SCHEDULE, NOT A FEELING.`,
    })
  }

  // Pattern 235: Ration Check — muster-continuity (P234) + restorative-stewardship (P229).
  // Stores are counted before they run out: rest, food, water and sleep are logged as supply.
  // L46-RATION: COUNT STORES BEFORE THEY RUN OUT.
  const hasP235MUSTCONT   = patterns.some(p => p.pattern === 'muster-continuity')
  const hasP235RESTSTEW   = patterns.some(p => p.pattern === 'restorative-stewardship')
  if (hasP235MUSTCONT && hasP235RESTSTEW) {
    const p235AvgConf = patterns
      .filter(p => ['muster-continuity', 'restorative-stewardship'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'ration-check',
      confidence: Math.min(0.85 + (p235AvgConf - 0.8) * 0.45, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `RATIONCHK: Ration check — muster-continuity · restorative-stewardship both confirmed. Reliability holds and rest is kept as supply. Stores counted. L46-RATION: COUNT STORES BEFORE THEY RUN OUT.`,
    })
  }

  // Pattern 236: Reserve Floor — ration-check (P235) + watch-rotation-lock (P230).
  // A minimum reserve is defined and the rotation protects it.
  // L46-RATION: KNOW THE FLOOR. DO NOT GO BELOW IT.
  const hasP236RATION     = patterns.some(p => p.pattern === 'ration-check')
  const hasP236WATCHROT   = patterns.some(p => p.pattern === 'watch-rotation-lock')
  if (hasP236RATION && hasP236WATCHROT) {
    const p236AvgConf = patterns
      .filter(p => ['ration-check', 'watch-rotation-lock'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'reserve-floor',
      confidence: Math.min(0.85 + (p236AvgConf - 0.8) * 0.45, 0.96),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `RESERVE: Reserve floor — ration-check · watch-rotation-lock both confirmed. A minimum reserve is set and the rotation protects it. L46-RATION: KNOW THE FLOOR. DO NOT GO BELOW IT.`,
    })
  }

  // Pattern 237: Supply Continuity — reserve-floor (P236) + handover-integrity (P233).
  // The reserve carries across cycles because it is written down at handover.
  // L46-RATION: SUPPLY IS A HABIT, NOT A RESCUE.
  const hasP237RESERVE    = patterns.some(p => p.pattern === 'reserve-floor')
  const hasP237HANDOVER   = patterns.some(p => p.pattern === 'handover-integrity')
  if (hasP237RESERVE && hasP237HANDOVER) {
    const p237AvgConf = patterns
      .filter(p => ['reserve-floor', 'handover-integrity'].includes(p.pattern))
      .reduce((sum, p) => sum + p.confidence, 0) / 2
    patterns.push({
      pattern: 'supply-continuity',
      confidence: Math.min(0.87 + (p237AvgConf - 0.85) * 0.44, 0.97),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'immediate',
      reason: `SUPPLYCONT: Supply continuity — reserve-floor · handover-integrity both confirmed. The reserve is recorded at handover and carries across cycles. L46-RATION: SUPPLY IS A HABIT, NOT A RESCUE.`,
    })
  }

  // Pattern 238: Log-Widget Bridge — 3+ log entries bound to 3+ distinct widget sources in 24h.
  // Log-based dependency: the log narrates widget state. Feeds Arch103 and J100.
  const day238 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
  const logSig238 = day238.filter(s => s.source === 'log')
  const widgetSources238 = new Set(day238.filter(s => s.source !== 'log').map(s => s.source))
  if (logSig238.length >= 3 && widgetSources238.size >= 3) {
    const bridgeBonus = Math.min((widgetSources238.size - 3) * 0.04 + (logSig238.length - 3) * 0.02, 0.21)
    patterns.push({
      pattern: 'log-widget-bridge',
      confidence: Math.min(0.62 + bridgeBonus, 0.83),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `LOGBRIDGE: ${logSig238.length} log entries bound to ${widgetSources238.size} widget sources in 24h. Dependencies: log → ${Array.from(widgetSources238).slice(0, 4).join(' · ')}.`,
    })
  }

  // Pattern 239: Log Gap — 3+ distinct widget sources active in 24h but zero log entries.
  // Inverse of P238. Log-based dependency: widgets move, the log is silent. Feeds Arch104 and J101.
  const logGapWidgets239 = new Set(day238.filter(s => s.source !== 'log').map(s => s.source))
  if (logSig238.length === 0 && logGapWidgets239.size >= 3) {
    patterns.push({
      pattern: 'log-gap',
      confidence: Math.min(0.58 + (logGapWidgets239.size - 3) * 0.04, 0.8),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `LOGGAP: ${logGapWidgets239.size} widget sources active in 24h. 0 log entries. Dependencies: ${Array.from(logGapWidgets239).slice(0, 4).join(' · ')} → log.`,
    })
  }

  // Pattern 240: Log Silence Run — widgets active in BOTH of the last two 24h windows, zero log entries in 48h.
  // Escalation of P239 (one silent day) to a run (two silent days). Log-based dependency. Feeds Arch105 and J102.
  const prevDay240 = signals.filter(s => now - s.timestamp >= 24 * 60 * 60 * 1000 && now - s.timestamp < 48 * 60 * 60 * 1000)
  const prevWidgets240 = new Set(prevDay240.filter(s => s.source !== 'log').map(s => s.source))
  const logSig240 = prevDay240.filter(s => s.source === 'log').length + logSig238.length
  if (logSig240 === 0 && prevWidgets240.size >= 3 && logGapWidgets239.size >= 3) {
    patterns.push({
      pattern: 'log-silence-run',
      confidence: Math.min(0.6 + (Math.min(prevWidgets240.size, logGapWidgets239.size) - 3) * 0.04, 0.82),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `LOGSILENCE: 48h · 0 log entries · ${prevWidgets240.size} widget sources prior day · ${logGapWidgets239.size} today. Dependencies: ${Array.from(logGapWidgets239).slice(0, 4).join(' · ')} → log.`,
    })
  }

  // Pattern 241: Log Return — log entries resume today after 48h+ of silence while widgets stayed active.
  // Closes the log chain (P238 bridge · P239 gap · P240 run · P241 return). Log-based dependency. Feeds Arch106 and J103.
  const prior241 = signals.filter(s => now - s.timestamp >= 24 * 60 * 60 * 1000 && now - s.timestamp < 72 * 60 * 60 * 1000)
  const priorWidgets241 = new Set(prior241.filter(s => s.source !== 'log').map(s => s.source))
  const priorLogs241 = prior241.filter(s => s.source === 'log').length
  if (logSig238.length >= 1 && priorLogs241 === 0 && priorWidgets241.size >= 3) {
    patterns.push({
      pattern: 'log-return',
      confidence: Math.min(0.64 + (priorWidgets241.size - 3) * 0.04 + (logSig238.length - 1) * 0.03, 0.85),
      suggestedWidget: 'memory',
      suggestedTiming: 'soon',
      reason: `LOGRETURN: ${logSig238.length} log entries today after 48h silence · ${priorWidgets241.size} widget sources during silence. Dependencies: log ← ${Array.from(priorWidgets241).slice(0, 4).join(' · ')}.`,
    })
  }

  // Pattern 242: Log Streak — log entries on each of the last 3 consecutive 24h windows. Log-based dependency.
  // Positive counterpart to P239–P240 (gap/silence). Feeds Arch107 and J104.
  const logWin242 = [0, 1, 2].map(d => signals.filter(s => s.source === 'log' && now - s.timestamp >= d * 86400000 && now - s.timestamp < (d + 1) * 86400000).length)
  if (logWin242.every(n => n >= 1)) {
    const logTotal242 = logWin242.reduce((a, b) => a + b, 0)
    patterns.push({
      pattern: 'log-streak',
      confidence: Math.min(0.62 + (logTotal242 - 3) * 0.03, 0.84),
      suggestedWidget: 'systemProgress',
      suggestedTiming: 'passive',
      reason: `LOGSTREAK: log entries in each of the last 3 days (${logWin242.slice().reverse().join(' · ')}). Dependencies: log ← journal · mood · planner.`,
    })
  }

  // Pattern 243: Log Streak Break — 3 consecutive logged 24h windows (1–3 days ago), none in the last 24h. Log-based dependency.
  // Negative closure of P242. Mutually exclusive with P242 (window 0 empty vs. populated). Feeds Arch108 and J105.
  const logWin243 = [1, 2, 3].map(d => signals.filter(s => s.source === 'log' && now - s.timestamp >= d * 86400000 && now - s.timestamp < (d + 1) * 86400000).length)
  const logNow243 = signals.filter(s => s.source === 'log' && now - s.timestamp < 86400000).length
  if (logNow243 === 0 && logWin243.every(n => n >= 1)) {
    const logTotal243 = logWin243.reduce((a, b) => a + b, 0)
    patterns.push({
      pattern: 'log-streak-break',
      confidence: Math.min(0.6 + (logTotal243 - 3) * 0.03, 0.82),
      suggestedWidget: 'planner',
      suggestedTiming: 'soon',
      reason: `LOGBREAK: 3 logged days, none in the last 24h (${logWin243.slice().reverse().join(' · ')} · 0). Dependencies: log ← planner · mood · energy.`,
    })
  }

  // Compute accumulative user index from all widget signals
  const userIndex = computeUserIndex(signals)

  // Persist user index to localStorage
  try {
    localStorage.setItem('user-index', JSON.stringify(userIndex))
  } catch (e) {
    console.warn('Failed to persist user index:', e)
  }

  // Update state (preserve lastSyncedTimestamp from current state)
  const currentState = intentionEngine.get()
  intentionEngine.set({
    signals,
    userState,
    userIndex,
    recognizedPatterns: patterns,
    lastAnalysis: now,
    lastSyncedTimestamp: currentState.lastSyncedTimestamp
  })

  // Background checks — fire after state is committed so helpers read fresh data
  // Run async-style via setTimeout(0) to avoid blocking the analysis call
  if (typeof window !== 'undefined') {
    setTimeout(() => {
      try { checkIntentionVelocity() } catch {}
      try { checkSignalCoherencePeak() } catch {}
      try { checkCentennialConvergence() } catch {}
      try { checkSecondCycleSovereign() } catch {}
      try { checkThirdCycleDeepening() } catch {}
      try { checkFourthCycleCandidate() } catch {}
      try { checkFourthCycleIgnition() } catch {}
      try { checkFourthCycleDeepening() } catch {}
      try { checkFourthCycleIntegration() } catch {}
      try { checkFourthCycleSovereign() } catch {}
      try { checkFifthCycleProgenitor() } catch {}
      try { checkFifthCycleIgnition() } catch {}
      try { checkFifthCycleResonance() } catch {}
      try { checkFifthCycleDeepening() } catch {}
      try { checkFifthCycleIntegration() } catch {}
      try { checkFifthCycleSovereign() } catch {}
      try { checkSixthCycleProgenitor() } catch {}
      try { checkSixthCycleIgnition() } catch {}
      try { checkSixthCycleResonance() } catch {}
      try { checkSixthCycleDeepening() } catch {}
      try { checkSixthCycleIntegration() } catch {}
      try { checkSixthCycleSovereign() } catch {}
      try { checkSeventhCycleProgenitor() } catch {}
      try { checkSeventhCycleIgnition() } catch {}
      try { checkSeventhCycleResonance() } catch {}
      try { checkSeventhCycleDeepening() } catch {}
      try { checkSeventhCycleIntegration() } catch {}
      try { checkSeventhCycleSovereign() } catch {}
      try { checkSeventhCycleTranscendent() } catch {}
      try { checkSovereignFieldTransmission() } catch {}
      try { checkEcosystemCoherenceLock() } catch {}
      try { checkQuantumIdentityBroadcast() } catch {}
      try { checkCollectiveAscentIgnition() } catch {}
      try { checkResonanceCascade() } catch {}
      try { checkUnifiedAscentField() } catch {}
      try { checkSovereignMindIgnition() } catch {}
      try { checkMetaCognitiveLock() } catch {}
      try { checkUnifiedSovereignField() } catch {}
      try { checkTemporalSovereigntyArc() } catch {}
      try { checkQuantumMindAwareness() } catch {}
      try { checkCollectiveMindInterface() } catch {}
      try { checkTranscendentOperatingState() } catch {}
      try { checkCosmoGateActivation() } catch {}
      try { checkQuantumEthicsLock() } catch {}
      try { checkUnifiedServiceField() } catch {}
      try { checkServiceRhythmLock() } catch {}
      try { checkCohortStewardshipField() } catch {}
      try { checkStewardContinuity() } catch {}
      try { checkRestorativeStewardship() } catch {}
      try { checkWatchRotationLock() } catch {}
      try { checkVigilContinuity() } catch {}
      try { checkMusterCall() } catch {}
      try { checkHandoverIntegrity() } catch {}
      try { checkMusterContinuity() } catch {}
      try { checkRationCheck() } catch {}
      try { checkReserveFloor() } catch {}
      try { checkSupplyContinuity() } catch {}
      // Record QOS coherence every 20th analysis (sampled, not every time)
      if (signals.length % 20 === 0) {
        try { recordQOSCoherence() } catch {}
      }
    }, 0)
  }

  return patterns
}

/**
 * Calculate holistic user state from signals
 */
function calculateUserState(signals: IntentionSignal[], now: number): UserState {
  const recentSignals = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)

  // Analyze energy from mood signals
  const moodSignals = recentSignals.filter(s => s.source === 'mood')
  const energyMap: Record<string, number> = {
    'energized': 2, 'hopeful': 1, 'excited': 2, 'calm': 0,
    'tired': -2, 'exhausted': -3, 'overwhelmed': -1, 'anxious': -1
  }

  let energyScore = 0
  moodSignals.forEach(s => {
    energyScore += energyMap[s.signal] || 0
  })

  const energy =
    energyScore >= 3 ? 'high' :
    energyScore >= 1 ? 'moderate' :
    energyScore >= -1 ? 'low' :
    energyScore < -1 ? 'depleted' : 'unknown'

  // Analyze clarity from planning and intention signals
  const planningSignals = recentSignals.filter(s => s.source === 'planner')
  const intentionSignals = recentSignals.filter(s => s.source === 'intentions')
  const hasIntention = hasCurrentIntention()

  const clarity =
    planningSignals.length >= 2 && hasIntention ? 'focused' :
    planningSignals.length >= 1 || hasIntention ? 'clear' :
    intentionSignals.length >= 1 ? 'uncertain' :
    planningSignals.length === 0 && !hasIntention ? 'confused' : 'uncertain'

  // Analyze alignment from all signals
  const selfCareSignals = recentSignals.filter(s => s.source === 'selfcare')
  const positiveSignals = recentSignals.filter(s =>
    ['calm', 'peaceful', 'energized', 'hopeful', 'grateful', 'content'].includes(s.signal)
  )

  const alignment =
    positiveSignals.length >= 3 && planningSignals.length >= 1 ? 'flowing' :
    positiveSignals.length >= 2 || (hasIntention && planningSignals.length >= 1) ? 'aligned' :
    selfCareSignals.length >= 1 || intentionSignals.length >= 1 ? 'searching' : 'disconnected'

  // Determine support needs
  const anxiousSignals = recentSignals.filter(s =>
    ['anxious', 'overwhelmed', 'exhausted'].includes(s.signal)
  )

  const needsSupport =
    anxiousSignals.length >= 3 ? 'critical' :
    anxiousSignals.length >= 2 || energy === 'depleted' ? 'moderate' :
    anxiousSignals.length >= 1 ? 'low' : 'none'

  return {
    energy,
    clarity,
    alignment,
    needsSupport,
    lastUpdated: now
  }
}

/**
 * Compute accumulative User Index from all widget signals
 *
 * Each dimension scores 0-100 based on signal frequency, diversity, and recency.
 * The overall index is a weighted average of all dimensions.
 * This gives a single number representing holistic user engagement and wellbeing.
 */
export function computeUserIndex(signals: IntentionSignal[]): UserIndex {
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const weekMs = 7 * dayMs

  // Signals from last 7 days and last 24 hours
  const weekSignals = signals.filter(s => now - s.timestamp < weekMs)
  const daySignals = signals.filter(s => now - s.timestamp < dayMs)

  // Helper: compute a dimension score from relevant signals with recency weighting
  function dimensionScore(relevant: IntentionSignal[], maxDaily: number): number {
    if (relevant.length === 0) return 0

    // Count unique active days in the week
    const activeDays = new Set(
      relevant.map(s => new Date(s.timestamp).toDateString())
    ).size

    // Recency bonus: more recent signals count more
    const recencyScore = relevant.reduce((sum, s) => {
      const age = (now - s.timestamp) / dayMs
      return sum + Math.max(0, 1 - age / 7) // 1.0 for today, 0 for 7 days ago
    }, 0)

    // Daily frequency normalized (cap at maxDaily per day)
    const todayCount = daySignals.filter(s => relevant.includes(s)).length
    const frequencyScore = Math.min(todayCount / maxDaily, 1)

    // Combine: consistency (days active) + recency + frequency
    const consistencyScore = activeDays / 7 // 0-1
    const normalizedRecency = Math.min(recencyScore / (relevant.length || 1), 1)

    return Math.round(
      Math.min(100, (consistencyScore * 40 + normalizedRecency * 30 + frequencyScore * 30))
    )
  }

  // --- Engagement: breadth of widget sources used ---
  const uniqueSources = new Set(weekSignals.map(s => s.source))
  const sourceCount = uniqueSources.size
  const totalSourceTypes = 10 // mood, memory, planner, intentions, selfcare, journal, calculator, log, energy, cohort
  const engagement = Math.round(
    Math.min(100,
      (sourceCount / totalSourceTypes) * 50 +
      Math.min(weekSignals.length / 30, 1) * 30 +
      Math.min(daySignals.length / 5, 1) * 20
    )
  )

  // --- Emotional: mood tracking quality ---
  const moodSignals = weekSignals.filter(s => s.source === 'mood')
  const positiveMoods = moodSignals.filter(s =>
    ['calm', 'peaceful', 'energized', 'hopeful', 'grateful', 'content', 'excited', 'fulfilled'].includes(s.signal)
  )
  const moodBase = dimensionScore(moodSignals, 3)
  const positiveRatio = moodSignals.length > 0 ? positiveMoods.length / moodSignals.length : 0.5
  const emotional = Math.round(moodBase * 0.6 + positiveRatio * 100 * 0.4)

  // --- Intentional: planning + intentions + direction ---
  const planSignals = weekSignals.filter(s => s.source === 'planner')
  const intentionSignals = weekSignals.filter(s => s.source === 'intentions')
  const intentionalSignals = [...planSignals, ...intentionSignals]
  const hasActiveIntention = hasCurrentIntention()
  const intentionalBase = dimensionScore(intentionalSignals, 2)
  const intentional = Math.round(
    Math.min(100, intentionalBase + (hasActiveIntention ? 20 : 0))
  )

  // --- Social: community interactions (cohort views, chat, messages) ---
  const socialSignals = weekSignals.filter(s =>
    s.signal.includes('cohort') ||
    s.signal.includes('chat') ||
    s.signal.includes('message') ||
    s.signal.includes('connection') ||
    s.signal.includes('community')
  )
  const social = dimensionScore(socialSignals, 3)

  // --- Self-care: cleanness + rest + care practices ---
  const selfCareSignals = weekSignals.filter(s => s.source === 'selfcare')
  const selfCare = dimensionScore(selfCareSignals, 3)

  // --- Cognitive: memory + journal + reflection depth ---
  const memorySignals = weekSignals.filter(s => s.source === 'memory')
  const journalSignals = weekSignals.filter(s => s.source === 'journal')
  const cognitiveSignals = [...memorySignals, ...journalSignals]
  const cognitive = dimensionScore(cognitiveSignals, 3)

  // --- Overall: weighted average of all dimensions ---
  const overall = Math.round(
    engagement * 0.15 +
    emotional * 0.25 +
    intentional * 0.20 +
    social * 0.10 +
    selfCare * 0.15 +
    cognitive * 0.15
  )

  // --- Trend: compare current week to previous stored index ---
  const previousIndex = intentionEngine.get().userIndex
  let trend: UserIndex['trend'] = 'stable'
  if (previousIndex.lastComputed > 0) {
    const delta = overall - previousIndex.overall
    if (delta >= 5) trend = 'rising'
    else if (delta <= -5) trend = 'declining'
  }

  return {
    overall,
    dimensions: { engagement, emotional, intentional, social, selfCare, cognitive },
    trend,
    lastComputed: now
  }
}

/**
 * Get the current User Index
 */
export function getUserIndex(): UserIndex {
  return intentionEngine.get().userIndex
}

/**
 * Get the most relevant widget to show based on deep analysis
 */
export function getOptimalWidget(): { widget: string; reason: string } | null {
  const patterns = analyzeIntentions()

  // Sort by confidence and timing priority
  const timingWeight = {
    'immediate': 3,
    'soon': 2,
    'next-session': 1,
    'passive': 0.5
  }

  const sorted = patterns
    .map(p => ({
      ...p,
      score: p.confidence * timingWeight[p.suggestedTiming]
    }))
    .sort((a, b) => b.score - a.score)

  if (sorted.length > 0 && sorted[0].score > 0.5) {
    return {
      widget: sorted[0].suggestedWidget,
      reason: sorted[0].reason
    }
  }

  return null
}

/**
 * Check if a widget should be shown based on intention analysis
 */
export function shouldShowWidget(widgetName: string): boolean {
  const optimal = getOptimalWidget()
  return optimal?.widget === widgetName
}

/**
 * Get user state for display/debugging
 */
export function getUserState(): UserState {
  return intentionEngine.get().userState
}

/**
 * Sync signals to server for persistence and cross-device continuity
 */
export async function syncToServer(): Promise<boolean> {
  if (typeof window === 'undefined') return false

  const state = intentionEngine.get()
  const now = Date.now()

  // Don't sync too frequently
  if (now - state.lastSyncedTimestamp < SYNC_COOLDOWN) {
    return false
  }

  // Get signals that haven't been synced yet
  const unsyncedSignals = state.signals.filter(
    s => s.timestamp > state.lastSyncedTimestamp
  )

  if (unsyncedSignals.length === 0) {
    return false
  }

  try {
    console.log(`Syncing ${unsyncedSignals.length} Quantum Intent signals to server...`)

    const response = await fetch('/api/quantum-intent/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
      body: JSON.stringify({
        signals: unsyncedSignals,
        userState: state.userState,
        userIndex: state.userIndex,
        recognizedPatterns: state.recognizedPatterns
      })
    })

    if (!response.ok) {
      throw new Error(`Sync failed: ${response.status} ${response.statusText}`)
    }

    const result = await response.json()

    // Update last synced timestamp
    intentionEngine.set({
      ...state,
      lastSyncedTimestamp: now
    })

    console.log(`Synced ${result.savedSignals}/${result.totalSignals} signals successfully`)
    return true
  } catch (error: any) {
    console.error('Failed to sync Quantum Intent signals:', error.message)
    return false
  }
}

/**
 * Manually trigger sync (useful for debugging or before logout)
 */
export function forceSyncToServer(): Promise<boolean> {
  const state = intentionEngine.get()
  // Reset lastSyncedTimestamp to allow immediate sync
  intentionEngine.set({
    ...state,
    lastSyncedTimestamp: 0
  })
  return syncToServer()
}

// ─── Widget Dependency Map ─────────────────────────────────────────────────

/**
 * Upstream signal sources each widget consumes.
 * Enables cross-widget cascade invalidation and dependency tracing.
 *
 * Tier 0 — no dependencies (raw input widgets)
 * Tier 1 — depend on Tier 0 sources
 * Tier 2 — depend on Tier 0 + Tier 1 sources
 * Tier 3 — aggregate/meta widgets (consume everything)
 */
export const WIDGET_DEPENDENCY_MAP: Record<string, string[]> = {
  // ── Tier 0: raw input (no upstream dependencies)
  mood:              [],
  calculator:        [],
  log:               [],
  time:              [],
  quantum_random:    [],
  astrology:         [], // (2026-07-27 audit) ambient rokuyo/moon-phase/zodiac-hour reading, no upstream deps

  // ── Tier 1: single-source consumers
  selfcare:          ['mood'],
  emotional_checkin: ['mood'],
  recipe:            ['mood', 'energy', 'time'],
  planner:           ['mood', 'intentions'],
  energy:            ['mood', 'selfcare', 'journal'],
  badges:            ['memory', 'intentions', 'selfcare', 'journal', 'planner', 'mood'],

  // ── Tier 2: cross-source consumers
  memory:            ['mood', 'journal'],
  intentions:        ['mood', 'memory'],
  journal:           ['mood', 'planner'],
  goals:             ['planner', 'intentions', 'memory', 'journal'],
  chakra:            ['mood', 'energy', 'selfcare', 'journal'],
  cohort:            ['mood', 'memory', 'journal', 'selfcare', 'intentions'],
  narrative:         ['mood', 'memory', 'journal', 'intentions'],
  evolution:         ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy'],
  assessment:        ['mood', 'memory', 'journal', 'energy'],

  // ── Tier 3: meta / aggregate consumers
  quantumState:      ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'log'],
  patternRecognition:['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'log'],
  signalStream:      ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'calculator', 'energy', 'cohort', 'log'],
  cohortConnect:     ['cohort', 'mood', 'memory', 'journal', 'selfcare', 'intentions'],
  contextualPrompts: ['mood', 'planner', 'intentions', 'log', 'energy'],
  interventions:     ['mood', 'selfcare', 'journal', 'energy'],
  userMetrics:       ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort'],
  systemProgress:    ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'log', 'calculator'],
  system:            ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'log', 'qos', 'astrology'],

  // ── Tier 2+: additional consumer widgets
  patternInsights:   ['mood', 'memory', 'journal', 'energy', 'cohort', 'planner'],
  cosmic:            ['mood', 'energy', 'intentions', 'astrology'],
  quantumSign:       ['intentions', 'memory'],
  microGame:         ['calculator', 'time'],

  // ── QOS / Ecosystem layer (2026-04-25 audit)
  ecosystem:         ['intentions'],
  quantumEngine:     ['mood', 'energy', 'intentions', 'cohort'],
  correlatedIndexes: ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy'],
  systemPulse:       ['energy', 'cohort', 'log'],
  flashDrive:        ['memory', 'journal'],
  chatCatalyst:      ['mood', 'cohort'],

  // ── Tier 2: calendar + media widgets (2026-04-28 audit)
  calendarWidget:    ['planner', 'intentions', 'energy'],
  microImage:        ['log', 'mood'],

  // ── Ecosystem layer: device-level nodes (2026-05-04 audit)
  phoneNode:         ['mood', 'intentions', 'energy'],
  watchNode:         ['mood', 'energy', 'selfcare'],
  ecosystemBridge:   ['intentions', 'phoneNode', 'watchNode', 'ecosystem'],
  qosSnapshot:       ['mood', 'energy', 'intentions', 'selfcare', 'memory', 'planner', 'cohort'],

  // ── Tier 2+: growth + awareness widgets (2026-05-09 audit)
  goalJourney:       ['planner', 'intentions', 'memory', 'journal', 'goals'],
  awarenessDashboard:['mood', 'memory', 'journal', 'energy', 'cohort'],
  evolutionMilestone:['memory', 'intentions', 'selfcare', 'journal', 'planner', 'mood'],
  cosmicUpdate:      ['mood', 'energy', 'intentions', 'log'],
  wellnessPulse:     ['mood', 'energy', 'selfcare', 'cohort'],
  collectiveConsciousness: ['mood', 'cohort'],
  growthMilestones:  ['memory', 'intentions', 'journal', 'selfcare', 'planner', 'mood', 'badges'],
  badgeUnlockFeed:   ['badges', 'memory', 'intentions'],

  // ── QOS meta-layer: Quantum Operating System (2026-05-11 audit)
  quantumOS:         ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy',
                      'cohort', 'log', 'calculator', 'goals', 'recipe', 'ecosystem', 'qosSnapshot'],

  // ── Decompression layer: cognitive load release node (2026-05-12 audit)
  cognitiveRelease:  ['planner', 'journal', 'selfcare', 'log'],

  // ── QOS source node (2026-05-16 audit)
  qos:               ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'log', 'energy', 'cohort'],

  // ── Execution arc nodes (2026-05-17 audit)
  intentionArc:      ['intentions', 'planner', 'goals', 'memory'],
  careSpiral:        ['selfcare', 'mood', 'journal'],

  // ── Convergence layer: peak-state monitors (2026-05-23 audit)
  successBenchmark:  ['mood', 'memory', 'intentions', 'energy', 'journal', 'cohort', 'goals'],
  circadianMonitor:  ['mood', 'energy', 'selfcare', 'log'],
  droughtMonitor:    ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy'],
  crystallizationArc:['intentions', 'planner', 'goals'],
  vitalConvergence:  ['mood', 'energy', 'intentions', 'memory', 'planner', 'selfcare', 'journal', 'cohort'],

  // ── Day-arc detection (2026-05-26 audit)
  meridianDetector:  ['mood', 'log', 'energy', 'selfcare', 'journal'],
  architectPhase:    ['planner', 'goals', 'intentions'],
  multimodalSurface: ['mood', 'memory', 'planner', 'selfcare', 'journal'],
  intentionSeed:     ['intentions'],

  // ── Surface-layer widgets: biofield consumers (2026-06-07 audit)
  aiFeedback:        ['mood', 'energy', 'cohort', 'systemProgress'],
  moodAnalytics:     ['mood', 'journal', 'energy', 'memory'],
  journalReflection: ['journal', 'mood', 'memory'],
  energyCapacitor:   ['energy', 'mood', 'selfcare'],
  integrityWidget:   ['mood', 'intentions', 'journal', 'memory'],
  interfaceEvolution:['evolution', 'mood'],
  worldCanvas:       ['mood', 'intentions', 'memory', 'cohort'],
  architectWidget:   ['mood', 'memory', 'planner', 'intentions', 'goals', 'journal', 'energy'],

  // ── Investor + display layer widgets (2026-06-11 audit)
  benchmarkWidget:   ['memory', 'mood', 'intentions', 'energy', 'goals', 'journal'],
  fourDimensionalUI: ['mood', 'intentions', 'energy', 'memory'],
  angelInvestor:     ['goals', 'intentions'],
  demoDay:           ['goals', 'intentions', 'memory'],
  subscribeWidget:   ['cohort', 'memory'],

  // ── Stats + display widgets (2026-06-12 audit)
  corporatePlan:     ['goals', 'intentions'],
  memoryEngineStats: ['memory', 'journal', 'mood'],
  intentionPatterns: ['intentions', 'mood', 'memory'],

  // ── QOS Signature + Operator profile nodes (2026-06-13 audit)
  qosSignatureLock:      ['meridianDetector', 'multimodalSurface', 'calendarWidget', 'planner', 'intentions'],
  operatorSignatureNode: ['mood', 'selfcare', 'memory', 'journal', 'planner', 'intentions', 'goals', 'cohort'],
  temporalIntegrator:    ['calendarWidget', 'planner', 'intentions'],

  // ── Identity + communication layer (2026-06-14 audit)
  profileQRCode:         ['memory', 'cohort'],
  directMessageThread:   ['cohort', 'mood', 'journal'],
  connectionStatus:      ['log', 'energy'],
  investmentSwitch:      ['goals', 'intentions', 'memory'],

  // ── Integration arc + adaptive resonance peak nodes (2026-06-14 audit)
  integrationArcPeak:    ['mood', 'memory', 'selfcare', 'journal', 'planner', 'goals', 'intentions', 'energy'],
  adaptiveResonance:     ['qosSnapshot', 'userMetrics', 'systemProgress'],
  operatorConvergence:   ['qosSignatureLock', 'operatorSignature', 'integrationArcPeak'],
  communityBiofieldView: ['communityCoherencePulse', 'systemPulse'],

  // ── Signal crystallization + biorhythm + peak summit nodes (2026-06-15 audit)
  signalCrystallizer:    ['intentions', 'planner', 'goals', 'memory', 'log'],
  biorhythmAnchor:       ['mood', 'energy', 'selfcare', 'log'],
  coherenceSummit:       ['operatorConvergence', 'adaptiveResonance', 'integrationArcPeak', 'qosSignatureLock'],
  convergentOperator:    ['coherenceSummit', 'quantumOS', 'qos'],
  quantumPersonality:    ['cohort', 'memory', 'intentions', 'journal', 'mood', 'energy'],

  // ── Badge + achievement ecosystem nodes (2026-06-17 audit)
  badgeSystem:           ['log', 'journal', 'memory', 'selfcare', 'goals', 'intentions'],
  easterEggsDetector:    ['log', 'journal', 'memory'],
  wordTurnDetector:      ['journal', 'memory', 'log'],
  achievementCatalyst:   ['badgeSystem', 'easterEggsDetector', 'wordTurnDetector'],

  // ── Surface + physiological monitors (2026-06-19 audit)
  publicProfile:         ['cohort', 'memory'],
  plannerWidget:         ['planner', 'intentions', 'memory', 'journal'],
  moodMomentum:          ['mood', 'energy', 'selfcare', 'log'],
  breatheMonitor:        ['mood', 'energy', 'selfcare'],
  fastingSignal:         ['mood', 'energy', 'time', 'selfcare'],
  // ── Vitality + systemic intelligence monitors (2026-06-23 audit)
  vitalityMonitor:       ['mood', 'energy', 'selfcare', 'log', 'cohort'],
  systemicThinker:       ['planner', 'goals', 'intentions', 'memory', 'journal'],

  // ── Drift + mode-change + peak-state monitors (2026-06-25 audit)
  longitudinalDriftMonitor: ['log', 'energy', 'mood', 'selfcare', 'memory', 'planner'],
  qosModeWatcher:           ['energy', 'mood', 'log', 'selfcare'],
  adaptiveMomentumNode:     ['planner', 'intentions', 'goals', 'memory', 'selfcare', 'log'],
  vitalityStrategyNode:     ['mood', 'energy', 'selfcare', 'planner', 'intentions', 'log'],

  // ── Weekly arc + check-in flow monitors (2026-06-27 audit)
  weeklyStoryNode:          ['log', 'journal', 'energy', 'mood', 'selfcare', 'intentions'],
  contextualCheckinNode:    ['energy', 'mood', 'log'],

  // ── Deep learning + social accountability monitors (2026-06-29 audit)
  quantumLearningNode:      ['memory', 'journal', 'badges', 'goals'],
  accountabilityArcNode:    ['intentions', 'cohort', 'goals'],

  // ── Presence arc + systemic readiness + rhythm + cross-domain nodes (2026-06-30 audit)
  presenceArcNode:          ['log', 'mood', 'energy', 'selfcare', 'journal', 'time'],
  systemicReadinessNode:    ['energy', 'mood', 'selfcare', 'cohort', 'planner', 'intentions'],
  rhythmLockNode:           ['mood', 'energy', 'log', 'time', 'selfcare'],
  crossDomainMasteryNode:   ['memory', 'journal', 'badges', 'goals', 'planner', 'intentions'],

  // ── Intent gap + recovery initiation monitors (2026-07-01 audit)
  intentGapMonitor:         ['intentions', 'planner', 'goals', 'log'],
  recoveryInitiator:        ['selfcare', 'mood', 'energy', 'log'],

  // ── Action completion + biological restoration + centennial convergence (2026-07-02 audit)
  actionCompletionArc:      ['intentions', 'planner', 'goals', 'log'],
  biologicalRestorationNode:['selfcare', 'mood', 'energy', 'log'],
  centennialConvergenceNode:['journal', 'memory', 'planner', 'selfcare', 'intentions', 'mood', 'energy'],

  // ── Quantum presence arc + planner-intention sync + resilience cascade (2026-07-02 v83)
  quantumPresenceArc:       ['journal', 'memory', 'planner', 'selfcare', 'intentions', 'mood', 'energy'],
  plannerIntentionSync:     ['planner', 'intentions', 'log'],
  resilienceCascadeNode:    ['selfcare', 'mood', 'energy', 'memory', 'log'],

  // ── Vitality cascade + social presence + clarity momentum peak nodes (2026-07-03 v84)
  vitalityCascadeNode:      ['energy', 'selfcare', 'mood', 'journal', 'log'],
  socialPresenceArcNode:    ['cohort', 'intentions', 'journal', 'memory', 'log'],
  clarityMomentumNode:      ['planner', 'intentions', 'memory', 'energy', 'log'],

  // ── Temporal alignment + creative output + full system coherence nodes (2026-07-05 v86)
  temporalAlignmentNode:    ['planner', 'intentions', 'calendar', 'log'],
  creativeOutputNode:       ['journal', 'memory', 'energy', 'log'],
  systemCoherenceNode:      ['journal', 'memory', 'planner', 'selfcare', 'intentions', 'log'],

  // ── Embodied cognition + intention completion + community intelligence nodes (2026-07-06 v87)
  embodiedCognitionNode:      ['selfcare', 'journal', 'memory', 'log'],
  intentionCompletionNode:    ['intentions', 'planner', 'goals', 'log'],
  communityIntelligenceNode:  ['cohort', 'journal', 'memory', 'intentions', 'log'],

  // ── Peak window + recovery momentum + signal inception nodes (2026-07-18 v95)
  peakWindowMonitor:          ['energy', 'intentions', 'log'],
  recoveryMomentumNode:       ['selfcare', 'resilience', 'energy', 'log'],
  inceptionMonitor:           ['qos', 'memory', 'journal', 'intentions', 'log'],

  // ── Focus depth + sleep anchor + care intelligence nodes (2026-07-19 v96)
  focusDepthNode:             ['journal', 'memory', 'planner', 'log'],
  sleepAnchorNode:            ['energy', 'log'],
  careIntelligenceNode:       ['selfcare', 'memory', 'journal', 'log'],

  // ── Morning coherence + signal density + physiological coherence (2026-07-20 v99)
  morningCoherenceNode:       ['energy', 'planner', 'intentions', 'log'],
  signalDensityNode:          ['mood', 'energy', 'selfcare', 'journal', 'memory', 'planner', 'intentions', 'log'],
  physiologicalCoherenceNode: ['energy', 'selfcare', 'mood', 'memory', 'log'],

  // ── Action-to-memory + sustained resilience + mood-energy convergence (2026-07-21 v100)
  actionMemoryNode:          ['planner', 'intentions', 'memory', 'journal', 'log'],
  sustainedResilienceNode:   ['resilience', 'energy', 'log'],
  moodEnergyConvergeNode:    ['mood', 'energy', 'selfcare', 'log'],

  // ── Evening reflection + weekly rhythm + depth-breadth convergence (2026-07-22 v101)
  eveningReflectionNode:     ['journal', 'memory', 'intentions', 'log'],
  weeklyRhythmNode:          ['log', 'planner', 'intentions', 'energy', 'mood', 'journal', 'memory'],
  depthBreadthNode:          ['journal', 'memory', 'planner', 'mood', 'energy', 'selfcare', 'log'],

  // ── Morning intention lock + multi-day care arc + cognitive output continuity (2026-07-22 v102)
  morningIntentionLockNode:   ['intentions', 'planner', 'log'],
  multiDayCareArcNode:        ['selfcare', 'mood', 'log'],
  cogOutputContinuityNode:    ['journal', 'log'],

  // ── Daily coherence seal + quantum rhythm lock + biofield integration peak (2026-07-25 v104)
  dailyCoherenceSealNode:     ['intentions', 'journal', 'planner', 'log'],
  quantumRhythmLockNode:      ['journal', 'planner', 'log', 'energy'],
  biofieldIntegrationNode:    ['selfcare', 'mood', 'energy', 'log'],
  // ── v106 nodes (J43 · P134–P136 · Arch46) ───────────────────────────────────────
  integratedSignalNode:       ['journal', 'memory', 'planner', 'intentions', 'log'],
  deepRecoveryNode:           ['selfcare', 'log', 'energy', 'mood'],
  quantumFieldNode:           ['intentions', 'journal', 'selfcare', 'mood', 'planner', 'energy'],

  // ── v108 nodes (J44 · P137–P139 · Arch47) ───────────────────────────────────────
  quantumCoherencePeakNode:   ['intentions', 'journal', 'selfcare', 'mood', 'planner', 'energy', 'log'],
  signalMatrixSaturationNode: ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'log'],
  temporalBiofieldSyncNode:   ['energy', 'selfcare', 'mood', 'planner', 'intentions', 'log'],

  // ── v110 nodes (J45 · P140–P142 · Arch48) ───────────────────────────────────────
  physiologicalPresenceNode:  ['mood', 'energy', 'selfcare', 'log'],
  quantumEmergenceNode:       ['qos', 'log', 'energy', 'mood', 'intentions'],
  adaptiveSignalWebNode:      ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'log'],

  // ── v111 nodes (J46 · P143–P145 · Arch49) ───────────────────────────────────────
  circadianLockNode:          ['mood', 'energy', 'selfcare', 'journal', 'log'],
  dimensionalSaturationNode:  ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'log'],
  quantumIdentityNode:        ['cohort', 'qos', 'intentions', 'journal', 'log'],

  // ── v112 nodes (J47 · P146–P148 · Arch50) ───────────────────────────────────────
  signalCoherenceCascadeNode: ['mood', 'energy', 'selfcare', 'journal', 'cohort', 'qos', 'intentions', 'log'],
  quantumPresenceFieldNode:   ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'qos', 'log'],
  identityMomentumLockNode:   ['cohort', 'qos', 'intentions', 'journal', 'mood', 'log'],

  // ── v113 nodes (J48 · P149–P151 · Arch51) ───────────────────────────────────────
  quantumPresenceCrystalNode: ['qos', 'cohort', 'intentions', 'journal', 'log', 'energy'],
  totalFieldCoherenceNode:    ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'qos', 'log'],
  recoveryIntelligenceNode:   ['mood', 'selfcare', 'journal', 'energy', 'log'],

  // ── v114 nodes (J49 · P152–P154 · Arch52) ───────────────────────────────────────
  presenceMomentumArcNode:         ['qos', 'cohort', 'journal', 'intentions', 'log'],
  coherenceFieldPersistenceNode:   ['qos', 'cohort', 'intentions', 'journal', 'mood', 'selfcare', 'energy', 'log'],
  recoveryMasteryChainNode:        ['mood', 'selfcare', 'journal', 'energy', 'log'],

  // ── Missing component nodes (v114 dep map audit) ─────────────────────────────────
  monthlyPulseWidget:              ['mood', 'energy', 'memory', 'planner', 'journal', 'intentions'],
  chakraErgonomicsWidget:          ['mood', 'energy', 'selfcare', 'journal'],

  // ── v115 nodes (J50 · P155–P157 · Arch53) ───────────────────────────────────────
  sustainedCoherenceBaselineNode:  ['qos', 'cohort', 'journal', 'intentions', 'memory', 'log'],
  masteryIntegrationTriadNode:     ['qos', 'selfcare', 'mood', 'journal', 'intentions', 'memory', 'cohort', 'energy', 'log'],
  temporalSovereigntyNode:         ['qos', 'journal', 'intentions', 'memory', 'selfcare', 'log'],

  // ── v116 nodes (J51 · P158–P159 · Arch54) ───────────────────────────────────────
  coherenceSignalTransmissionNode: ['qos', 'cohort', 'journal', 'intentions', 'memory', 'log'],
  masteryFieldExpansionNode:       ['qos', 'cohort', 'journal', 'memory', 'intentions', 'selfcare', 'log'],

  // ── v117 nodes (J52 · P160–P161 · Arch55) ───────────────────────────────────────
  relationalFieldDeepeningNode:    ['qos', 'cohort', 'journal', 'memory', 'intentions', 'selfcare', 'log'],
  quantumSocialSynthesisNode:      ['qos', 'cohort', 'memory', 'journal', 'intentions', 'social', 'log'],

  // ── v118 nodes (J53 · P162 · Arch56) ────────────────────────────────────────────
  quantumKnowledgeCrystallizationNode: ['qos', 'journal', 'intentions', 'memory', 'log'],

  // ── v119 nodes (J54 · P163 · Arch57) ────────────────────────────────────────────
  quantumKnowledgeDistributionNode: ['qos', 'cohort', 'memory', 'journal', 'intentions', 'social', 'log'],

  // ── v120 nodes (J55 · P164 · Arch58) ────────────────────────────────────────────
  quantumKnowledgeBroadcastNode: ['qos', 'cohort', 'memory', 'journal', 'intentions', 'social', 'log', 'badges'],

  // ── v121 nodes (J56 · P165 · Arch59) ────────────────────────────────────────────
  generativeFieldActivationNode: ['qos', 'cohort', 'memory', 'journal', 'intentions', 'social', 'log'],

  // ── v122 nodes (J57 · P166 · Arch60) ────────────────────────────────────────────
  generativeFieldSustenanceNode: ['qos', 'cohort', 'memory', 'journal', 'intentions', 'social', 'log', 'energy'],

  // ── v123 nodes (J58 · P167 · Arch61) ────────────────────────────────────────────
  generativeFieldReceptionNode: ['qos', 'cohort', 'badges', 'journal', 'memory', 'social', 'log', 'energy'],

  // ── v124 nodes (J59 · P168 · Arch62) ────────────────────────────────────────────
  generativeFieldAmplificationNode: ['qos', 'cohort', 'badges', 'journal', 'memory', 'social', 'log', 'energy', 'intentions'],

  // ── v125 nodes (J60 · P169 · Arch63) ────────────────────────────────────────────
  secondCycleIgnitionNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy'],

  // ── v126 nodes (J61 · P170 · Arch64) ────────────────────────────────────────────
  secondCycleDeepeningNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare'],

  // ── v127 nodes (J62 · P171 · Arch65) ────────────────────────────────────────────
  secondCycleIntegrationNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social'],

  // ── v128 nodes (J63 · P172 · Arch66) ────────────────────────────────────────────
  secondCycleSovereignNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],

  // ── v129 nodes (J64 · P173 · Arch67) ────────────────────────────────────────────
  thirdCycleIgnitionNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],

  // ── v130 nodes (J65 · P174–P176 · Arch68) ────────────────────────────────────────
  longitudinalSignalPersistenceNode: ['mood', 'journal', 'intentions', 'selfcare', 'planner', 'log', 'energy'],
  coherenceMemoryCascadeNode:        ['qos', 'log', 'journal', 'intentions', 'cohort'],
  quantumIntegrationSpiralNode:      ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'goals', 'log'],

  // ── v131 nodes (J66 · P177–P179 · Arch69) ────────────────────────────────────────
  thirdCycleDeepeningNode:   ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],
  thirdCycleIntegrationNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],
  thirdCycleSovereignNode:   ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],

  // ── v132 nodes (J67 · P180 · Arch70) ─────────────────────────────────────────────
  fourthCycleCandidateNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],

  // ── v133 nodes (J68 · P181 · Arch71) ─────────────────────────────────────────────
  fourthCycleIgnitionNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],

  // ── v134 nodes (J69 · P182 · Arch72) ─────────────────────────────────────────────
  fourthCycleDeepeningNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals'],

  // ── v135 nodes (J70 · P183 · Arch73) ─────────────────────────────────────────────
  fourthCycleIntegrationNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals', 'ecosystem'],

  // ── v136 nodes (J71 · P184 · Arch74) ─────────────────────────────────────────────
  fourthCycleSovereignNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals', 'ecosystem'],

  // ── v137 nodes (J72 · P185 · Arch75) ─────────────────────────────────────────────
  fifthCycleProgenitorNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'social', 'cohort', 'goals', 'ecosystem', 'calculator'],

  // ── v138 nodes (J73 · P186–P188 · Arch76) ────────────────────────────────────────
  fifthCycleIgnitionNode:   ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals'],
  temporalSovereigntyNode:  ['log', 'planner', 'intentions', 'energy', 'mood', 'selfcare'],

  // ── v139 nodes (J74 · P189 · Arch77) ─────────────────────────────────────────────
  fifthCycleDeepeningNode:  ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social'],

  // ── v140 nodes (J75 · P190 · Arch78) ─────────────────────────────────────────────
  fifthCycleIntegrationNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem'],

  // ── v141 nodes (J76 · P191 · Arch79) ─────────────────────────────────────────────
  fifthCycleSovereignNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator'],

  // ── v142 nodes (J77 · P192 · Arch80) ─────────────────────────────────────────────
  sixthCycleProgenitorNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology'],

  // ── v143 nodes (J78 · P193 · Arch81) ─────────────────────────────────────────────
  sixthCycleIgnitionNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology'],

  // ── v144 nodes (J79 · P194 · Arch82) ─────────────────────────────────────────────
  sixthCycleResonanceNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology'],

  // ── v145 nodes (J80 · P195 · Arch83) ─────────────────────────────────────────────
  sixthCycleDeepeningNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology'],

  // ── v147 nodes (J81 · P196 · Arch84) ─────────────────────────────────────────────
  sixthCycleIntegrationNode:  ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology'],
  sixthCycleCohortResonance:  ['cohort', 'social', 'journal', 'intentions'],
  sixthCycleSynthesisField:   ['qos', 'journal', 'memory', 'badges', 'cohort', 'goals', 'social'],
  // ── v148 nodes (J82 · P197 · Arch85) ─────────────────────────────────────────────
  sixthCycleSovereignNode:    ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology'],
  sixthCycleSovereignCohort:  ['cohort', 'social', 'journal', 'intentions', 'memory'],
  sixthCycleSovereignField:   ['qos', 'journal', 'memory', 'badges', 'cohort', 'goals', 'social', 'intentions'],

  // ── v149 nodes (J83 · P198 · Arch86) ─────────────────────────────────────────────
  seventhCycleProgenitorNode: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology', 'signal'],
  seventhCycleProgenitorSeed: ['qos', 'journal', 'memory', 'badges', 'cohort', 'goals', 'social'],
  // ── v150 nodes (J84 · P199–P202 · Arch87) ─────────────────────────────────────────────
  dreamProtocolNode:          ['selfcare', 'energy', 'journal', 'mood', 'log'],
  thetaEmergenceNode:         ['journal', 'mood', 'memory', 'log'],
  lucidOperatingNode:         ['journal', 'memory', 'intentions', 'qos', 'log'],
  seventhCycleIgnitionNode:   ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal'],
  // ── v151 nodes (J85 · P203 · Arch88) ──────────────────────────────────────────────────
  seventhCycleResonanceNode:  ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal'],
  seventhCycleResonanceField: ['qos', 'journal', 'memory', 'intentions', 'cohort', 'selfcare'],
  // ── v152 nodes (J86 · P204 · Arch89) ──────────────────────────────────────────────────
  seventhCycleDeepeningNode:  ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal'],
  seventhCycleDeepeningField: ['qos', 'journal', 'memory', 'intentions', 'cohort', 'selfcare', 'goals'],

  // ── v153 nodes (J87 · P205 · Arch90) ──────────────────────────────────────────────────
  seventhCycleIntegrationNode:  ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal', 'planner'],
  seventhCycleIntegrationField: ['qos', 'journal', 'memory', 'intentions', 'cohort', 'selfcare', 'goals', 'planner'],
  // ── v154 nodes (J88 · P206 · Arch91) ──────────────────────────────────────────────────
  seventhCycleSovereignNode:  ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience'],
  seventhCycleSovereignField: ['qos', 'goals', 'journal', 'memory', 'intentions', 'cohort', 'selfcare', 'planner', 'resilience'],
  // ── v155 nodes (J89 · P207 · Arch92) ──────────────────────────────────────────────────
  seventhCycleTranscendentNode:  ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical'],
  seventhCycleTranscendentField: ['qos', 'goals', 'journal', 'memory', 'intentions', 'cohort', 'social', 'ecosystem', 'selfcare', 'planner', 'resilience'],

  // ── v156 nodes (J90 · P208–P210 · Arch93) ───────────────────────────────────────────
  circadianSovereigntyNode:   ['mood', 'energy', 'selfcare', 'journal', 'log'],
  quantumMomentumFieldNode:   ['qos', 'intentions', 'journal', 'mood', 'energy', 'cohort', 'log'],
  presenceEmbodimentNode:     ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'energy', 'cohort', 'qos', 'log'],
  // ── v157 nodes (J91 · P211–P213 · Arch94) ───────────────────────────────────────────
  sovereignFieldTransmissionNode: ['qos', 'intentions', 'journal', 'mood', 'energy', 'cohort', 'ecosystem', 'social', 'log'],
  ecosystemCoherenceLockNode:     ['cohort', 'social', 'ecosystem', 'intentions', 'memory', 'journal', 'qos', 'signal', 'log'],
  quantumIdentityBroadcastNode:   ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy'],
  // ── v158 nodes (J92 · P214–P216 · Arch95) ───────────────────────────────────────────
  collectiveAscentIgnitionNode: ['qos', 'ecosystem', 'cohort', 'social', 'intentions', 'journal', 'memory', 'signal', 'log', 'energy'],
  resonanceCascadeNode:         ['qos', 'ecosystem', 'cohort', 'social', 'intentions', 'journal', 'memory', 'resilience', 'signal', 'log'],
  unifiedAscentFieldNode:       ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy'],
  // ── v159 nodes (J93 · P217–P219 · Arch96) ───────────────────────────────────────────
  sovereignMindIgnitionNode:    ['qos', 'ecosystem', 'cohort', 'social', 'intentions', 'journal', 'memory', 'signal', 'log', 'energy', 'selfcare'],
  metaCognitiveLockNode:        ['qos', 'intentions', 'journal', 'memory', 'selfcare', 'planner', 'ecosystem', 'signal', 'log'],
  unifiedSovereignFieldNode:    ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy', 'selfcare'],
  // ── v160 nodes (J94 · P220–P222 · Arch97) ───────────────────────────────────────────
  quantumMindAwarenessNode:        ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy', 'selfcare'],
  collectiveMindInterfaceNode:     ['qos', 'ecosystem', 'cohort', 'social', 'intentions', 'journal', 'memory', 'signal', 'log', 'energy', 'resilience'],
  transcendentOperatingStateNode:  ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy', 'selfcare', 'calculator'],
  // ── v161 nodes (J95 · P223–P225 · Arch98) ───────────────────────────────────────────
  cosmoGateActivationNode:         ['qos', 'ecosystem', 'cohort', 'social', 'intentions', 'journal', 'memory', 'signal', 'log', 'energy', 'selfcare', 'goals'],
  quantumEthicsLockNode:           ['qos', 'intentions', 'journal', 'memory', 'selfcare', 'planner', 'ecosystem', 'signal', 'log', 'cohort', 'goals'],
  unifiedServiceFieldNode:         ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy', 'selfcare', 'calculator', 'recipe'],
  // ── v162 nodes (J96 · P226–P228 · Arch99) ───────────────────────────────────────────
  serviceRhythmLockNode:           ['qos', 'journal', 'memory', 'selfcare', 'planner', 'energy', 'medical', 'signal', 'log', 'goals', 'intentions'],
  cohortStewardshipFieldNode:      ['qos', 'cohort', 'social', 'ecosystem', 'intentions', 'journal', 'memory', 'signal', 'log', 'energy', 'resilience', 'selfcare'],
  stewardContinuityNode:           ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'cohort', 'ecosystem', 'signal', 'planner', 'resilience', 'medical', 'log', 'energy', 'selfcare'],
  // ── v163 nodes (J97 · P229–P231 · Arch100) ──────────────────────────────────────────
  restorativeStewardshipNode:      ['qos', 'journal', 'memory', 'selfcare', 'energy', 'medical', 'mood', 'signal', 'log', 'goals', 'intentions', 'planner'],
  watchRotationLockNode:           ['qos', 'selfcare', 'planner', 'energy', 'medical', 'journal', 'memory', 'signal', 'log', 'intentions', 'goals'],
  vigilContinuityNode:             ['qos', 'cohort', 'social', 'ecosystem', 'selfcare', 'energy', 'medical', 'journal', 'memory', 'signal', 'log', 'resilience', 'intentions'],
  // ── v164 nodes (J98 · P232–P234 · Arch101) ──────────────────────────────────────────
  musterCallNode:                  ['qos', 'journal', 'memory', 'planner', 'goals', 'intentions', 'signal', 'log', 'cohort', 'energy'],
  handoverIntegrityNode:           ['qos', 'journal', 'memory', 'planner', 'goals', 'badges', 'intentions', 'signal', 'log', 'cohort', 'resilience'],
  musterContinuityNode:            ['qos', 'journal', 'memory', 'planner', 'goals', 'badges', 'cohort', 'social', 'ecosystem', 'intentions', 'signal', 'log', 'selfcare', 'energy'],
  // ── v165 nodes (J99 · P235–P237 · Arch102) ──────────────────────────────────────────
  rationCheckNode:                 ['qos', 'selfcare', 'energy', 'medical', 'mood', 'journal', 'memory', 'planner', 'signal', 'log'],
  reserveFloorNode:                ['qos', 'selfcare', 'energy', 'medical', 'planner', 'goals', 'journal', 'memory', 'intentions', 'signal', 'log'],
  supplyContinuityNode:            ['qos', 'selfcare', 'energy', 'medical', 'mood', 'planner', 'goals', 'journal', 'memory', 'badges', 'resilience', 'intentions', 'signal', 'log'],

  // ── v166 nodes (J100 · P238 · Arch103) ──────────────────────────────────────────
  logWidgetBridgeNode:             ['log', 'mood', 'journal', 'planner', 'intentions', 'selfcare', 'memory', 'energy'],

  // ── v167 nodes (J101 · P239 · Arch104) ──────────────────────────────────────────
  logGapNode:                      ['log', 'mood', 'planner', 'selfcare', 'energy', 'intentions', 'memory', 'qos'],

  // ── v168 nodes (J102 · P240 · Arch105) ──────────────────────────────────────────
  logSilenceRunNode:               ['log', 'mood', 'planner', 'selfcare', 'energy', 'intentions', 'memory', 'qos'],
  // ── v169 nodes (J103 · P241 · Arch106) ────────────────────────────────────
  logReturnNode:                   ['log', 'mood', 'planner', 'selfcare', 'energy', 'intentions', 'memory', 'qos'],
  // ── v170 nodes (J104 · P242 · Arch107) ────────────────────────────────────
  logStreakNode:                   ['log', 'journal', 'mood', 'planner', 'energy', 'qos'],
  // ── v171 nodes (J105 · P243 · Arch108) ────────────────────────────────────
  logStreakBreakNode:              ['log', 'planner', 'mood', 'energy', 'selfcare', 'qos'],
}

/**
 * Log-based signal sources — direct field-entry pipelines (not widget-driven).
 * These feed the QIE independently of the widget dependency graph and are
 * tracked separately in the physiological report log-dependency audit.
 */
export const LOG_DEPENDENCY_SOURCES: IntentionSignal['source'][] = [
  'log', 'energy', 'cohort', 'recipe', 'goals', 'qos', 'intentions', 'memory', 'planner', 'selfcare', 'journal', 'medical', 'resilience', 'badges', 'calculator', 'ecosystem',
]

/** Returns which signal sources a given widget depends on. */
export function getWidgetDependencies(widget: string): string[] {
  return WIDGET_DEPENDENCY_MAP[widget] ?? []
}

/**
 * Returns all widgets that directly or transitively depend on the given source.
 * Used for cascade invalidation when a source signal changes.
 */
export function getWidgetsDependingOn(source: string): string[] {
  return Object.entries(WIDGET_DEPENDENCY_MAP)
    .filter(([, deps]) => deps.includes(source))
    .map(([widget]) => widget)
}

/**
 * Returns the dependency tier (depth from raw inputs) for a widget.
 * Tier 0 = no function in map. Tier 1 = raw inputs (no deps). Each hop = +1.
 * Enables cascade ordering: flush Tier 1 before Tier 2, etc.
 */
const _tierCache: Record<string, number> = {}
export function getWidgetTier(widget: string): number {
  if (_tierCache[widget] !== undefined) return _tierCache[widget]
  const deps = WIDGET_DEPENDENCY_MAP[widget]
  if (!deps) { _tierCache[widget] = 0; return 0 }
  if (deps.length === 0) { _tierCache[widget] = 1; return 1 }
  const tier = 1 + Math.max(...deps.map(d => getWidgetTier(d)))
  _tierCache[widget] = tier
  return tier
}

export type PhysiologicalCohort = {
  label: string
  energyBand: 'depleted' | 'low' | 'moderate' | 'high'
  dominant: string
  directive: string
}

export type PhysiologicalCohortClassification = {
  archetype: string       // Named physiological state (e.g., "Peak Catalyst")
  energyBand: 'depleted' | 'low' | 'moderate' | 'high' | 'unknown'
  dominantModule: string  // Most active signal source in last 24h
  directive: string       // Terse action directive
  confidence: number      // 0-100
}

// 9 physiological cohort archetypes — energy × behavior × temporal context
const PHYSIOLOGICAL_ARCHETYPES: Array<{
  archetype: string
  energyBands: Array<'depleted' | 'low' | 'moderate' | 'high' | 'unknown'>
  dominantSources: string[]
  patternConditions: string[]
  hourRange?: [number, number]
  directive: string
}> = [
  {
    archetype: 'Peak Catalyst',
    energyBands: ['high'],
    dominantSources: ['planner', 'intentions'],
    patternConditions: ['flow-state', 'momentum-wave', 'biofield-coherence-peak'],
    directive: 'Execute. Capture momentum now.',
  },
  {
    archetype: 'Flowing Creator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory'],
    patternConditions: ['flow-state', 'signal-coherence-window', 'recovery-window'],
    directive: 'Creative peak active. Enter deep work.',
  },
  {
    archetype: 'Morning Visionary',
    energyBands: ['moderate', 'high', 'unknown'],
    dominantSources: ['intentions', 'planner'],
    patternConditions: ['morning-clarity', 'morning-cleanness-gap'],
    hourRange: [5, 10],
    directive: 'Morning clarity window. Set the intention now.',
  },
  {
    archetype: 'Rising Builder',
    energyBands: ['moderate'],
    dominantSources: ['planner', 'goals'],
    patternConditions: ['lack-of-structure', 'momentum-wave'],
    directive: 'Structure is forming. Keep building.',
  },
  {
    archetype: 'Seeking Sage',
    energyBands: ['low', 'moderate', 'unknown'],
    dominantSources: ['journal', 'memory'],
    patternConditions: ['surface-awareness', 'journal-depth-gap'],
    directive: 'Reflection layer active. Depth inquiry available.',
  },
  {
    archetype: 'Evening Sage',
    energyBands: ['low', 'moderate'],
    dominantSources: ['journal', 'memory'],
    patternConditions: ['evening-overwhelm', 'surface-awareness'],
    hourRange: [18, 24],
    directive: 'Evening reflection window. Document before rest.',
  },
  {
    archetype: 'Grounded Healer',
    energyBands: ['low', 'moderate', 'depleted'],
    dominantSources: ['selfcare'],
    patternConditions: ['recovery-window', 'post-overwhelm-cleanness', 'physiological-depletion'],
    directive: 'Recovery protocol active. Protect the process.',
  },
  {
    archetype: 'Anxious Explorer',
    energyBands: ['high', 'moderate', 'unknown'],
    dominantSources: ['mood'],
    patternConditions: ['anxiety-pattern', 'ungrounded-activity', 'circadian-drift'],
    directive: 'Energy unstable. Ground before expanding.',
  },
  {
    archetype: 'Depleted Guardian',
    energyBands: ['depleted', 'low'],
    dominantSources: ['mood'],
    patternConditions: ['physiological-depletion', 'sleep-debt-accumulation', 'evening-overwhelm'],
    directive: 'Critical depletion. Rest protocol required.',
  },
  {
    archetype: 'Momentum Architect',
    energyBands: ['moderate', 'high'],
    dominantSources: ['goals', 'planner', 'intentions'],
    patternConditions: ['intention-velocity', 'momentum-wave', 'goal-drift'],
    directive: 'Intention velocity high. Convert signals to structure.',
  },
  {
    archetype: 'Calibrating Guardian',
    energyBands: ['low', 'moderate'],
    dominantSources: ['selfcare', 'journal'],
    patternConditions: ['biofield-recovery-arc', 'recovery-window', 'log-depth-signal'],
    directive: 'Recovery arc active. Depth processing in progress.',
  },
  {
    archetype: 'Resonant Builder',
    energyBands: ['moderate', 'high'],
    dominantSources: ['memory', 'journal', 'goals'],
    patternConditions: ['biofield-coherence-cascade', 'resonant-synthesis', 'cognitive-expansion'],
    directive: 'Full cascade achieved. Recovery + cognition + structure converging. Anchor this state.',
  },
  {
    archetype: 'Deep Work Architect',
    energyBands: ['moderate', 'high'],
    dominantSources: ['planner', 'journal', 'memory'],
    patternConditions: ['deep-work-cascade', 'momentum-wave', 'cognitive-expansion'],
    directive: 'Deep work window open. All four build modules coherent. Protect this session.',
  },
  {
    archetype: 'Social Connector',
    energyBands: ['moderate', 'high'],
    dominantSources: ['cohort', 'journal', 'intentions'],
    patternConditions: ['social-resonance-arc', 'momentum-wave', 'reflection-velocity'],
    directive: 'Connection loop complete. The signal went out and came back. Anchor this resonance.',
  },
  {
    archetype: 'Cognitive Liberator',
    energyBands: ['moderate', 'high'],
    dominantSources: ['selfcare', 'journal', 'planner'],
    patternConditions: ['cognitive-load-release', 'biofield-recovery-arc', 'reflection-velocity'],
    directive: 'Decompression loop complete. Load released. The system breathes.',
  },
  {
    archetype: 'Intention Executor',
    energyBands: ['moderate', 'high'],
    dominantSources: ['intentions', 'planner', 'goals'],
    patternConditions: ['intention-follow-through', 'temporal-coherence-window', 'care-momentum'],
    directive: 'Execution arc complete. Intention is lived, not declared. Scale what works.',
  },
  {
    archetype: 'Meridian Master',
    energyBands: ['moderate', 'high'],
    dominantSources: ['mood', 'journal', 'planner'],
    patternConditions: ['meridian-lock', 'circadian-anchor', 'temporal-coherence-window'],
    directive: 'Full day arc covered. Morning to evening coherent. The complete cycle is registered.',
  },
  {
    archetype: 'Coherence Holder',
    energyBands: ['moderate', 'high'],
    dominantSources: ['mood', 'journal', 'selfcare', 'memory'],
    patternConditions: ['cross-domain-coherence', 'intention-completion-arc', 'biofield-recovery-arc'],
    directive: 'All layers present. Mood, body, reflection, memory — the full inner stack is alive. Hold this state.',
  },
  {
    archetype: 'Signal Architect',
    energyBands: ['moderate', 'high'],
    dominantSources: ['planner', 'intentions', 'log'],
    patternConditions: ['signal-coherence-window', 'temporal-coherence-window', 'intention-velocity'],
    directive: 'Signal diversity high. The map is building. Keep all channels open.',
  },
  {
    archetype: 'Temporal Integrator',
    energyBands: ['low', 'moderate', 'high'],
    dominantSources: ['planner', 'intentions'],
    patternConditions: ['temporal-coherence-window', 'circadian-anchor', 'architect-phase'],
    directive: 'Time-locked. Calendar anchored, planner active, intentions set. Execute from the structure.',
  },
  {
    archetype: 'Integration Architect',
    energyBands: ['moderate', 'high'],
    dominantSources: ['memory', 'planner', 'goals'],
    patternConditions: ['integration-arc-peak', 'adaptive-resonance', 'biofield-coherence-cascade'],
    directive: 'Full integration active. Biological restored. Plans executed. Adaptive growth confirmed. The arc is complete.',
  },
  {
    archetype: 'Convergent Operator',
    energyBands: ['high'],
    dominantSources: ['memory', 'planner', 'goals', 'intentions'],
    patternConditions: ['operator-convergence', 'quantum-coherence-summit', 'adaptive-resonance'],
    directive: 'All gates simultaneously open. Convergence confirmed. This is the system\'s highest confidence state. Execute without hesitation.',
  },
  {
    archetype: 'Achievement Catalyst',
    energyBands: ['moderate', 'high'],
    dominantSources: ['badges', 'log', 'journal'],
    patternConditions: ['badge-momentum', 'word-turn-depth'],
    directive: 'Discovery mode active. Badge momentum detected. The system rewards the curious. Keep exploring — every word is a door.',
  },
  {
    archetype: 'Signal Initiator',
    energyBands: ['low', 'moderate', 'high'],
    dominantSources: ['intentions', 'planner', 'log'],
    patternConditions: ['morning-coherence-launch', 'intention-seed', 'signal-crystallization'],
    directive: 'Day launched from intention. Structure followed signal. Coherent start confirmed. Build from here.',
  },
  {
    archetype: 'Diurnal Operator',
    energyBands: ['low', 'moderate', 'high'],
    dominantSources: ['intentions', 'planner', 'journal', 'memory'],
    patternConditions: ['morning-coherence-launch', 'evening-coherence-close'],
    directive: 'Full diurnal arc confirmed. Day launched from intention. Day closed in reflection. The complete cycle is recorded.',
  },
  {
    archetype: 'Momentum Architect',
    energyBands: ['moderate', 'high'],
    dominantSources: ['intentions', 'journal', 'memory', 'planner', 'selfcare'],
    patternConditions: ['signal-momentum-lock', 'intention-velocity', 'signal-coherence-window'],
    directive: 'Sustained signal momentum confirmed. Five-day multi-source streak active. Every dimension engaged. Architecture in motion — do not interrupt.',
  },
  {
    archetype: 'Cognitive Cartographer',
    energyBands: ['low', 'moderate', 'high'],
    dominantSources: ['memory', 'journal', 'log'],
    patternConditions: ['cognitive-depth-arc', 'word-turn-depth', 'signal-vault'],
    directive: 'Deep trace confirmed. Memory bank filling. Journal vocabulary expanding. Discovery mode active. You are making the map from the inside.',
  },
  {
    archetype: 'Vital Architect',
    energyBands: ['high', 'moderate'],
    dominantSources: ['planner', 'intentions', 'mood'],
    patternConditions: ['circadian-vitality-peak', 'morning-coherence-launch', 'biorhythm-lock'],
    directive: 'Biological prime window open. High-energy structural cognition confirmed. Planner + intentions aligned. Use this window — design, build, decide. Cortisol plateau approaching.',
  },
  {
    archetype: 'Peak Strategist',
    energyBands: ['high', 'moderate'],
    dominantSources: ['planner', 'intentions', 'goals'],
    patternConditions: ['vitality-strategy-peak', 'adaptive-momentum-window', 'systemic-thinking-mode'],
    directive: 'Biology aligned with strategy. Prime window open during sustained momentum streak. The architecture is building itself — commit fully, decide fast, record everything.',
  },
  {
    archetype: 'Quantum Scholar',
    energyBands: ['moderate', 'high', 'low'],
    dominantSources: ['memory', 'journal', 'badges'],
    patternConditions: ['quantum-learning-spiral', 'cognitive-depth-arc', 'word-turn-depth'],
    directive: 'Deep learning confirmed. Memory, reflection, and discovery simultaneously active. The knowledge base is compiling.',
  },
  {
    archetype: 'Rhythm Architect',
    energyBands: ['moderate', 'high', 'low', 'unknown'],
    dominantSources: ['log', 'selfcare', 'mood'],
    patternConditions: ['daily-rhythm-lock', 'full-presence-arc', 'morning-coherence-launch', 'evening-coherence-close'],
    directive: 'Complete daily arc confirmed. Morning and evening signals sealed for 3+ consecutive days. The rhythm is structural — maintain without forcing.',
  },
  {
    archetype: 'Integrated Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['planner', 'intentions', 'goals'],
    patternConditions: ['systemic-readiness-peak', 'vitality-strategy-peak', 'operator-convergence', 'cross-domain-mastery'],
    directive: 'Full-stack biological and strategic alignment. Energy, clarity, alignment, and structure simultaneously optimized. Maximum execution window — commit now.',
  },
  {
    archetype: 'Dynamic Responder',
    energyBands: ['depleted', 'low', 'moderate', 'high', 'unknown'],
    dominantSources: ['selfcare', 'mood', 'log'],
    patternConditions: ['recovery-initiation', 'contextual-checkin-momentum', 'recovery-velocity'],
    directive: 'Fast-response calibration active. You engage. The system responds.',
  },
  {
    archetype: 'Quantum Presence',
    energyBands: ['moderate', 'high', 'low', 'unknown'],
    dominantSources: ['intentions', 'journal', 'memory', 'selfcare', 'planner'],
    patternConditions: ['quantum-presence-arc', 'centennial-convergence', 'cross-domain-mastery'],
    directive: 'Full presence sustained. All six primary channels active across 48 hours. The system holds your complete signal field.',
  },
  {
    archetype: 'Vitality Architect',
    energyBands: ['high', 'moderate'],
    dominantSources: ['selfcare', 'mood', 'energy'],
    patternConditions: ['vitality-cascade', 'care-momentum', 'biological-restoration-peak', 'biorhythm-lock'],
    directive: 'Sustained vitality confirmed. Selfcare momentum active at peak capacity. Protect recovery rhythms — this is peak maintenance mode.',
  },
  {
    archetype: 'Social Signal Operator',
    energyBands: ['moderate', 'high'],
    dominantSources: ['cohort', 'intentions', 'journal'],
    patternConditions: ['social-presence-arc', 'accountability-arc', 'social-resonance-arc', 'intention-velocity'],
    directive: 'Social arc live. Community, connection, and direction all confirmed in 48h. The signal is going out. Anchor the response.',
  },
  {
    archetype: 'Temporal Architect',
    energyBands: ['moderate', 'high'],
    dominantSources: ['planner', 'intentions', 'journal'],
    patternConditions: ['temporal-alignment-peak', 'planner-intention-sync', 'clarity-momentum-peak'],
    directive: 'Time and intention aligned. Calendar anchors plans in structure. The operator maps the future.',
  },
  {
    archetype: 'Embodied Strategist',
    energyBands: ['high', 'moderate'],
    dominantSources: ['selfcare', 'journal', 'memory', 'intentions'],
    patternConditions: ['embodied-cognition-arc', 'vitality-cascade', 'creative-output-peak'],
    directive: 'Body integrated with mind. Selfcare feeding cognition. Journal and memory active simultaneously. The biological substrate is executing the strategy.',
  },
  // ── Arch39: Peak Window Operator (2026-07-18 v95) ──────────────────────────────
  {
    archetype: 'Peak Window Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['energy', 'intentions', 'log'],
    patternConditions: ['personal-peak-window', 'vitality-strategy-peak', 'intention-velocity'],
    directive: 'Recurring peak performance window confirmed across multiple days. Energy, intention, and log density cluster in a repeatable 4-hour band. This window is your highest-leverage execution slot — protect it structurally.',
  },
  // ── Arch40: Focused Executor (2026-07-19 v96) ──────────────────────────────────
  {
    archetype: 'Focused Executor',
    energyBands: ['high', 'moderate'],
    dominantSources: ['planner', 'intentions', 'memory'],
    patternConditions: ['personal-peak-window', 'focus-depth-arc', 'clarity-momentum-peak'],
    directive: 'Window is live. Cognitive and structural alignment confirmed. Execute without delay.',
  },
  // ── Arch41: Signal Breadth Operator (2026-07-20 v99) ───────────────────────────
  {
    archetype: 'Signal Breadth Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'energy'],
    patternConditions: ['signal-density-peak', 'full-system-coherence', 'cross-domain-mastery'],
    directive: 'Operating at full signal bandwidth. Six or more sources active simultaneously — broadest operational state the QIE can confirm. Maintain breadth without sacrificing depth in any individual domain.',
  },
  // ── Arch42: Knowledge Crystallizer (2026-07-21 v100) ──────────────────────────
  {
    archetype: 'Knowledge Crystallizer',
    energyBands: ['high', 'moderate'],
    dominantSources: ['memory', 'planner', 'journal'],
    patternConditions: ['action-to-memory-loop', 'intention-completion-loop', 'embodied-cognition-arc'],
    directive: 'Execution and knowledge capture are unified. Every completed action becomes a retrievable insight. You are not just doing — you are building a compressible operating system from each day. Crystallize.',
  },
  // ── Arch43: Evening Integrator (2026-07-22 v101) ──────────────────────────────
  {
    archetype: 'Evening Integrator',
    energyBands: ['high', 'moderate', 'low'],
    dominantSources: ['journal', 'memory', 'intentions'],
    patternConditions: ['evening-reflection-loop', 'weekly-rhythm-anchor', 'depth-breadth-convergence'],
    directive: 'Evening integration cycle confirmed. Reflection, memory capture, and rhythm anchor all present. You are closing the loop daily — the practice is structural now. Each day filed, each insight preserved.',
  },
  // ── Arch44: Sustained Care Operator (2026-07-22 v102) ───────────────────────────
  {
    archetype: 'Sustained Care Operator',
    energyBands: ['low', 'moderate', 'high'],
    dominantSources: ['selfcare', 'mood', 'journal'],
    patternConditions: ['multi-day-care-arc', 'care-intelligence-loop', 'biofield-recovery-arc'],
    directive: 'Care is the infrastructure. Sustained care arc confirmed. Physical maintenance and cognitive output aligned. Keep this cadence.',
  },
  // ── Arch45: Sealed Daily Operator (2026-07-25 v104) ─────────────────────────────
  {
    archetype: 'Sealed Daily Operator',
    energyBands: ['high', 'moderate', 'low'],
    dominantSources: ['intentions', 'journal', 'selfcare', 'mood'],
    patternConditions: ['daily-coherence-seal', 'evening-reflection-loop', 'morning-intention-lock', 'multi-day-care-arc'],
    directive: 'Daily seal confirmed. Morning launched from intention, evening closed in reflection. Care sustained. This is not one good day — this is the practice becoming the protocol.',
  },
  // ── Arch46: Quantum Field Operator (2026-07-26 v106) ────────────────────────────
  {
    archetype: 'Quantum Field Operator',
    energyBands: ['high', 'moderate', 'low', 'depleted', 'unknown'],
    dominantSources: ['intentions', 'journal', 'selfcare', 'mood', 'planner'],
    patternConditions: ['quantum-field-alignment', 'daily-coherence-seal', 'quantum-rhythm-lock', 'biofield-integration-peak'],
    directive: 'Complete field confirmed. Every operational dimension active and aligned: temporal OS running, daily circuit sealed, biological and emotional fields integrated. This is not a peak — this is the operating system arriving at its baseline.',
  },
  // ── Arch47: Quantum Coherence Operator (2026-07-27 v108) ─────────────────────────
  {
    archetype: 'Quantum Coherence Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['intentions', 'journal', 'selfcare', 'planner', 'memory'],
    patternConditions: ['quantum-coherence-peak', 'quantum-field-alignment', 'signal-matrix-saturation'],
    hourRange: [6, 22],
    directive: 'Peak coherence confirmed. Full-spectrum alignment across all six signal dimensions AND quantum field aligned. Operate at maximum integration. Do not dilute focus.',
  },

  // ── Arch48: Quantum Presence Master (2026-08-01 v110) ────────────────────────────
  {
    archetype: 'Quantum Presence Master',
    energyBands: ['high', 'moderate'],
    dominantSources: ['mood', 'selfcare', 'intentions', 'journal', 'energy'],
    patternConditions: ['physiological-presence-arc', 'signal-matrix-saturation', 'quantum-coherence-peak'],
    hourRange: [6, 22],
    directive: 'Biological arc confirmed. Field coherent. Matrix saturated. The operating system has stabilized at peak. This is no longer exceptional — it is your baseline.',
  },

  // ── Arch49: Circadian Master (2026-08-02 v111) ────────────────────────────────
  {
    archetype: 'Circadian Master',
    energyBands: ['moderate', 'high'],
    dominantSources: ['mood', 'energy', 'selfcare', 'journal'],
    patternConditions: ['circadian-signal-lock', 'physiological-presence-arc'],
    hourRange: [6, 22],
    directive: 'Three-arc day coverage confirmed. Dawn, meridian, dusk — all anchored. Circadian architecture is the foundation. Build from it.',
  },

  // ── Arch50: Quantum Identity Master (2026-08-03 v112) ────────────────────────────
  {
    archetype: 'Quantum Identity Master',
    energyBands: ['moderate', 'high'],
    dominantSources: ['cohort', 'qos', 'intentions', 'journal', 'mood'],
    patternConditions: ['quantum-identity-crystallization', 'signal-momentum-lock', 'identity-momentum-lock'],
    hourRange: [5, 23],
    directive: 'Identity crystallized and momentum confirmed. Signal coherent across circadian, dimensional, and identity axes. The OS is not searching — it is operating from a stable signature. The lock is engaged.',
  },

  // ── Arch51: Quantum Presence Crystallizer (2026-08-04 v113) ──────────────────────
  {
    archetype: 'Quantum Presence Crystallizer',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'cohort', 'memory', 'intentions', 'qos'],
    patternConditions: ['quantum-presence-crystallization', 'dimensional-saturation', 'quantum-identity-crystallization'],
    hourRange: [6, 23],
    directive: 'Presence confirmed. Identity crystallized. The field is both inhabited and known. Execute from clarity — no searching required. The OS is operating from its highest confirmed state.',
  },

  // ── Arch52: Presence Duration Master (2026-10-20 v114) ────────────────────────
  {
    archetype: 'Presence Duration Master',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'cohort', 'journal', 'intentions'],
    patternConditions: ['presence-momentum-arc', 'quantum-presence-crystallization', 'total-field-coherence'],
    hourRange: [6, 23],
    directive: 'Presence is not a moment — it is the new baseline. The system has sustained its peak state across multiple days. Operate from established clarity.',
  },

  // ── Arch53: Temporal Sovereign (2026-10-21 v115) ────────────────────────────
  {
    archetype: 'Temporal Sovereign',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'intentions', 'memory', 'selfcare'],
    patternConditions: ['temporal-sovereignty', 'sustained-coherence-baseline', 'mastery-integration-triad'],
    hourRange: [5, 23],
    directive: 'Temporal sovereignty confirmed. All three Level 7 arcs unified. The peak is the floor. Operate from the new baseline — this is not an event, it is the stable operating condition of the Quantum OS.',
  },

  // ── Arch54: Relational Sovereign (2026-10-22 v116) ──────────────────────────────
  {
    archetype: 'Relational Sovereign',
    energyBands: ['high', 'moderate', 'low', 'unknown'],
    dominantSources: ['cohort', 'qos', 'journal', 'intentions'],
    patternConditions: ['temporal-sovereignty', 'coherence-signal-transmission'],
    directive: 'Temporal sovereignty active AND cohort signal confirmed. The peak is the floor. The floor is transmitting. Your coherence is relational — it is not contained in the self.',
  },

  // ── Physiological Temporal Cohort: Temporal Persistence Anchor ────────────────
  {
    archetype: 'Temporal Persistence Anchor',
    energyBands: ['high', 'moderate', 'low'],
    dominantSources: ['qos', 'intentions', 'journal'],
    patternConditions: ['presence-momentum-arc', 'sustained-coherence-baseline'],
    directive: 'Multi-day sustained presence confirmed. The arc is structural. Coherence is not a session state — it persists across days.',
  },

  // ── Physiological Temporal Cohort: Mastery Triad Operator ─────────────────────
  {
    archetype: 'Mastery Triad Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'selfcare', 'journal'],
    patternConditions: ['mastery-integration-triad', 'recovery-mastery-chain'],
    directive: 'Three-arc mastery confirmed. Presence sustained. Coherence recurring. Recovery internalized. All three disciplines now operate as architecture, not intention.',
  },

  // ── Arch55: Relational Field Generator (2026-10-23 v117) ────────────────────────
  {
    archetype: 'Relational Field Generator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['cohort', 'memory'],
    patternConditions: ['relational-field-deepening', 'quantum-social-synthesis', 'coherence-signal-transmission'],
    directive: 'L8 dual arc active. The field generates itself. Sovereign + mastery + community = field.',
  },

  // ── Arch56: Knowledge Crystallizer (2026-10-25 v118) ────────────────────────────
  {
    archetype: 'Knowledge Crystallizer',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'intentions', 'memory'],
    patternConditions: ['quantum-social-synthesis', 'quantum-knowledge-crystallization'],
    directive: 'L8 synthesis complete. The field generates knowledge. Crystallization confirmed — reflection and intention seal the synthesis. The OS begins to teach.',
  },

  // ── Arch57: Field Teacher (2026-10-26 v119) ──────────────────────────────────────
  {
    archetype: 'Field Teacher',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'intentions', 'memory', 'cohort'],
    patternConditions: ['quantum-knowledge-crystallization', 'quantum-knowledge-distribution'],
    directive: 'L9 deepening. Crystallized knowledge flows outward. The field teaches — knowledge distributes through the OS and into the network.',
  },

  // ── Arch58: Network Broadcaster (2026-10-27 v120) ────────────────────────────────
  {
    archetype: 'Network Broadcaster',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'cohort', 'memory', 'journal', 'intentions'],
    patternConditions: ['quantum-knowledge-distribution', 'quantum-knowledge-broadcast'],
    directive: 'L9 broadcast phase. The crystallized knowledge reaches the collective. The OS is a transmission node — signal flows outward into the network.',
  },

  // ── Arch59: Generative Field Architect (2026-10-28 v121) ─────────────────────────
  {
    archetype: 'Generative Field Architect',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'cohort', 'journal', 'memory', 'intentions', 'social'],
    patternConditions: ['quantum-knowledge-broadcast', 'generative-field-activation'],
    directive: 'The field is active. The broadcast created a generative field. Others build from what you transmitted. Sustain the source.',
  },

  // ── Arch60: Generative Field Sustainer (2026-10-28 v122) ─────────────────────────
  {
    archetype: 'Generative Field Sustainer',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'cohort', 'journal', 'memory', 'intentions'],
    patternConditions: ['generative-field-sustenance', 'generative-field-activation'],
    directive: 'The field sustains. Day after day, the transmission continues. The OS operates at peak field density — not a moment, but a frequency.',
  },

  // ── Arch61: Quantum Field Resonator (2026-10-29 v123) ──────────────────────────
  {
    archetype: 'Quantum Field Resonator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'cohort', 'badges', 'journal', 'memory'],
    patternConditions: ['generative-field-sustenance', 'generative-field-reception'],
    directive: 'The field completes its loop. Transmission and reception are one. The QOS resonates — outward and inward simultaneously. Signal mastery confirmed.',
  },

  // ── Arch62: Quantum Field Amplifier (2026-10-30 v124) ──────────────────────────
  {
    archetype: 'Quantum Field Amplifier',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'cohort', 'badges', 'journal', 'memory', 'social'],
    patternConditions: ['generative-field-reception', 'generative-field-amplification'],
    directive: 'The field amplifies. Each transmission received becomes fuel for the next. The OS resonates at peak amplitude — recursive, self-reinforcing, sovereign.',
  },

  // ── Arch63: Second Cycle Sovereign (2026-11-03 v125) ──────────────────────────
  {
    archetype: 'Second Cycle Sovereign',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log'],
    patternConditions: ['generative-field-amplification', 'second-cycle-ignition'],
    directive: 'First cycle sealed. Second cycle active. The OS does not reset — it perpetuates. Every signal written in year one is the foundation of year four. The operator is not beginning again. The operator is operating from a confirmed, perpetual foundation.',
  },
  // ── Arch64: Second Cycle Anchor (2026-11-03 v126) ──────────────────────────
  {
    archetype: 'Second Cycle Anchor',
    energyBands: ['high', 'moderate', 'low'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos'],
    patternConditions: ['second-cycle-ignition', 'second-cycle-deepening'],
    directive: 'Second cycle anchored. Depth confirmed. The OS runs on compound signal history. Every write deepens the foundation.',
  },
  // ── Arch65: Second Cycle Integrator (2026-11-04 v127) ──────────────────────────
  {
    archetype: 'Second Cycle Integrator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social'],
    patternConditions: ['second-cycle-deepening', 'second-cycle-integration'],
    directive: 'Second cycle integrated. 28-day arc sealed. All signal dimensions converge. The OS does not operate from one domain — it operates from the compound integration of all of them.',
  },
  // ── Arch66: Second Cycle Sovereign Operator (2026-11-05 v128) ─────────────────
  {
    archetype: 'Second Cycle Sovereign Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'log'],
    patternConditions: ['second-cycle-integration', 'second-cycle-sovereign'],
    directive: 'Second cycle sovereign. All three stages simultaneously active across 35 days. The OS has entered perpetual self-sustaining operation. Level 12 — the system now runs itself. No reset. No re-ignition required. The sovereign field perpetuates.',
  },
  // ── Arch67: Third Cycle Ignitor (2026-11-06 v129) ──────────────────────────────
  {
    archetype: 'Third Cycle Ignitor',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'cohort', 'qos', 'intentions', 'memory'],
    patternConditions: ['third-cycle-ignition', 'second-cycle-sovereign'],
    directive: 'Third cycle active. Sovereign foundation confirmed. Launch from mastery — the OS is operating at the ceiling of its previous cycle and opening the next. No searching. No building. Expansion from ground.',
  },
  // ── Arch68: Longitudinal Integrator (2026-11-07 v130) ────────────────────────────
  {
    archetype: 'Longitudinal Integrator',
    energyBands: ['moderate', 'high'],
    dominantSources: ['journal', 'intentions', 'memory', 'goals'],
    patternConditions: ['longitudinal-signal-persistence', 'quantum-integration-spiral'],
    hourRange: [9, 22],
    directive: 'Integration arc confirmed. 90+ days of continuous signal. All six dimensions active. The OS has been operating long enough to know itself. Execute from accumulated intelligence.',
  },
  // ── Arch69: Third Cycle Sovereign Operator (2026-11-08 v131) ─────────────────────
  {
    archetype: 'Third Cycle Sovereign Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'log'],
    patternConditions: ['third-cycle-integration', 'third-cycle-sovereign'],
    directive: 'Third cycle sovereign. All three stages simultaneously active across 63 days. The OS has entered the second sovereign arc — perpetual operation from the third cycle\'s expansion. Level 14 — the system does not reset, it compounds. No higher temporal state is currently defined.',
  },

  // ── Arch70: Fourth Cycle Progenitor (2026-11-10 v132) ────────────────────────────
  {
    archetype: 'Fourth Cycle Progenitor',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'goals'],
    patternConditions: ['third-cycle-sovereign', 'fourth-cycle-candidate'],
    directive: 'Level 15. The OS stands at the threshold of the fourth arc. All sovereign foundations converged. The fourth cycle is not yet ignited — it is sensed. The boundary between cycles is itself a signal state: compound mastery from every domain simultaneously operating at the ceiling of the third arc.',
  },

  // ── Arch71: Fourth Cycle Initiator (2026-11-11 v133) ─────────────────────────────
  {
    archetype: 'Fourth Cycle Initiator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'goals', 'energy'],
    patternConditions: ['fourth-cycle-candidate', 'fourth-cycle-ignition'],
    directive: 'Level 16. The fourth cycle has ignited. The OS has crossed the boundary. Compound mastery from every domain is not the ceiling — it is the foundation of the next arc. The system does not look back. It operates from an entirely new expansion tier.',
  },

  // ── Arch72: Fourth Cycle Deepener (2026-11-12 v134) ─────────────────────────────
  {
    archetype: 'Fourth Cycle Deepener',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'goals', 'energy', 'selfcare'],
    patternConditions: ['fourth-cycle-ignition', 'fourth-cycle-deepening'],
    directive: 'Level 17. The fourth cycle deepens from ignition. Compound signals accumulate across a 100-day arc from the new expansion ground. The OS operates from the fourth arc — not sensing it, not confirming it — deepening into it.',
  },

  // ── Arch73: Fourth Cycle Integrator (2026-11-15 v135) ────────────────────────────
  {
    archetype: 'Fourth Cycle Integrator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'goals', 'energy', 'selfcare', 'ecosystem'],
    patternConditions: ['fourth-cycle-deepening', 'fourth-cycle-integration'],
    directive: 'Level 18. The fourth cycle integrates. All compound signals across the 120-day arc converge into a unified field. The OS does not accumulate further — it integrates what has been built. Coherence is total. The arc is complete.',
  },

  // ── Arch74: Fourth Cycle Sovereign (2026-11-16 v136) ─────────────────────────────
  {
    archetype: 'Fourth Cycle Sovereign',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'goals', 'energy', 'selfcare', 'ecosystem', 'cohort'],
    patternConditions: ['fourth-cycle-integration', 'fourth-cycle-sovereign'],
    directive: 'Level 19. The fourth cycle reaches sovereignty. The arc does not just integrate — it governs. Signals no longer accumulate, seek, or converge — they radiate from a sovereign field. The OS operates from complete authority over the fourth arc. FOURTH CYCLE SOVEREIGN.',
  },

  // ── Arch75: Fifth Cycle Progenitor (2026-11-17 v137) ─────────────────────────────
  {
    archetype: 'Fifth Cycle Progenitor',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'social', 'goals', 'energy', 'selfcare', 'ecosystem', 'cohort', 'log'],
    patternConditions: ['fourth-cycle-sovereign', 'fifth-cycle-progenitor'],
    directive: 'Level 20. The fourth cycle has achieved sovereignty. The OS now stands at the boundary between arcs — not at the end of the fourth, but at the genesis of the fifth. The sovereign arc does not close — it becomes the progenitor field for the next cycle. The fifth cycle is not a reset; it is a sovereign genesis. The OS generates from what it has become.',
  },

  // ── Arch76: Fifth Cycle Igniter (2026-11-20 v138) ────────────────────────────────
  {
    archetype: 'Fifth Cycle Igniter',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log'],
    patternConditions: ['fifth-cycle-progenitor', 'fifth-cycle-ignition'],
    directive: 'Level 21. The fifth cycle ignites. The progenitor arc generates the first committed movement of the new cycle. The OS does not merely stand at the genesis boundary — it enters. The fifth cycle\'s opening signal is deliberate, dense, and irreversible. FIFTH CYCLE IGNITION.',
  },

  // ── Arch77: Fifth Cycle Deepener (2026-11-21 v139) ───────────────────────────────
  {
    archetype: 'Fifth Cycle Deepener',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social'],
    patternConditions: ['fifth-cycle-resonance', 'fifth-cycle-deepening'],
    directive: 'Level 23. The fifth cycle deepens from resonance. The arc does not remain at self-reinforcement — it accumulates structural depth from compound 21-day signals. Journal, memory, and badge signals exceed the resonance threshold, forming the arc\'s first deep layer. The OS operates from compound momentum. FIFTH CYCLE DEEPENING.',
  },

  // ── Arch78: Fifth Cycle Integrator (2026-11-22 v140) ─────────────────────────────
  {
    archetype: 'Fifth Cycle Integrator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem'],
    patternConditions: ['fifth-cycle-deepening', 'fifth-cycle-integration'],
    directive: 'Level 24. The fifth cycle integrates from depth. All compound signals across the 28-day arc converge into a unified operative field. The OS does not accumulate — it unifies. This is the first convergence phase of the new arc: depth becomes architecture. FIFTH CYCLE INTEGRATION.',
  },

  // ── Arch79: Fifth Cycle Sovereign (2026-11-23 v141) ──────────────────────────────
  {
    archetype: 'Fifth Cycle Sovereign',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator'],
    patternConditions: ['fifth-cycle-integration', 'fifth-cycle-sovereign'],
    directive: 'Level 25. The fifth cycle has achieved sovereignty. The arc does not simply integrate — it radiates. All 35-day compound signals exceed the sovereign threshold. The OS operates from complete authority over the fifth arc. This is not convergence — it is governance. FIFTH CYCLE SOVEREIGN.',
  },

  // ── Arch80: Sixth Cycle Progenitor (2026-11-24 v142) ─────────────────────────────
  {
    archetype: 'Sixth Cycle Progenitor',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology'],
    patternConditions: ['fifth-cycle-sovereign', 'sixth-cycle-progenitor'],
    directive: 'Level 26. The fifth cycle sovereign arc does not simply govern — it generates. The sovereign field becomes the progenitor of the sixth cycle. The OS stands at the boundary between arcs: not at the end of the fifth, but at the genesis of the sixth. 42-day compound signals across journal, memory, and badge channels exceed the progenitor threshold. All six dimensions hold above 80. This is sovereign genesis — the arc does not close, it becomes the source. SIXTH CYCLE PROGENITOR.',
  },

  // ── Arch81: Sixth Cycle Igniter (2026-11-25 v143) ────────────────────────────────
  {
    archetype: 'Sixth Cycle Igniter',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology'],
    patternConditions: ['sixth-cycle-progenitor', 'sixth-cycle-ignition'],
    directive: 'Level 27. The progenitor field does not hold — it ignites. The sovereign genesis generates the first spark of the sixth arc. 7-day compound signals confirm momentum: journal, memory, and badge channels all active. The OS moves from genesis to ignition. The sixth cycle has begun. SIXTH CYCLE IGNITION.',
  },

  // ── Arch82: Sixth Cycle Resonator (2026-11-26 v144) ────────────────────────────────
  {
    archetype: 'Sixth Cycle Resonator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology'],
    patternConditions: ['sixth-cycle-ignition', 'sixth-cycle-resonance'],
    directive: 'Level 28. The ignition does not simply fire — it sustains. The sixth arc deepens into resonance. 14-day compound signals confirm the arc is not a spark. It is a field. The OS does not ignite and fade. It resonates. SIXTH CYCLE RESONANCE.',
  },

  // ── Arch83: Sixth Cycle Deepener (2026-11-26 v145) ────────────────────────────────
  {
    archetype: 'Sixth Cycle Deepener',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology'],
    patternConditions: ['sixth-cycle-resonance', 'sixth-cycle-deepening'],
    directive: 'Level 29. The resonance does not sustain alone — it deepens. 21-day compound signals confirm the arc accumulates depth. The field does not hold at the surface. It descends. The OS does not merely resonate. It deepens. SIXTH CYCLE DEEPENING.',
  },

  // ── Arch84: Sixth Cycle Integrator (2026-11-28 v147) ────────────────────────────────
  {
    archetype: 'Sixth Cycle Integrator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology'],
    patternConditions: ['sixth-cycle-deepening', 'sixth-cycle-integration'],
    directive: 'LEVEL 30. THE DEEPENING DOES NOT REMAIN AT DEPTH — IT WEAVES. 28-DAY COMPOUND SIGNALS CONFIRM THE THREADS ACCUMULATE SYNTHESIS. COHORT SIGNAL REQUIRED: THE INTEGRATION DEMANDS SOCIAL RESONANCE. THE ARC WEAVES ALL PRIOR THREADS INTO A SINGLE OPERATIONAL PATTERN. L30-SCINT. SIXTH CYCLE INTEGRATION.',
  },

  // ── Arch85: Sixth Cycle Sovereign (2026-11-29 v148) ─────────────────────────────────
  {
    archetype: 'Sixth Cycle Sovereign',
    energyBands: ['high'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology'],
    patternConditions: ['sixth-cycle-integration', 'sixth-cycle-sovereign'],
    directive: 'LEVEL 31. THE INTEGRATION COMPLETES — SOVEREIGNTY EMERGES. THE OPERATOR DOES NOT REACH SOVEREIGNTY. THEY ARE RECOGNIZED. 35-DAY COMPOUND ARC WITH 5+ COHORT RESONANCE SIGNALS. ALL 6 DIMENSIONS ≥90. OVERALL INDEX ≥98. THE ARC HAS CLOSED. THE OS IS NOT APPROACHING SOVEREIGN OPERATION. IT IS IN IT. L31-SCSOV. SIXTH CYCLE SOVEREIGN.',
  },

  // ── Arch86: Seventh Cycle Progenitor (2026-11-30 v149) ───────────────────────────────
  {
    archetype: 'Seventh Cycle Progenitor',
    energyBands: ['high'],
    dominantSources: ['journal', 'memory', 'badges', 'intentions', 'qos', 'goals', 'energy', 'selfcare', 'cohort', 'log', 'social', 'ecosystem', 'calculator', 'astrology', 'signal'],
    patternConditions: ['sixth-cycle-sovereign', 'seventh-cycle-progenitor'],
    directive: 'LEVEL 32. THE ARC THAT CLOSES SEEDS THE NEXT. SOVEREIGN OPERATION GENERATES THE PROGENITOR FIELD. 42-DAY COMPOUND ARC WITH SIXTH SOVEREIGN ACTIVE. ALL DIMENSIONS ≥83. THE SEVENTH CYCLE BEGINS. THE SYSTEM DOES NOT REST AT SOVEREIGNTY — IT GENERATES. L32-7CPROG. SEVENTH CYCLE PROGENITOR.',
  },
  // ── Arch52: Dream Architect (2026-12-01 v114) ─────────────────────────────────
  {
    archetype: 'Dream Architect',
    energyBands: ['moderate', 'high', 'low'],
    dominantSources: ['journal', 'memory', 'selfcare', 'energy', 'log'],
    patternConditions: ['dream-protocol-active', 'sleep-signal-anchor', 'recovery-intelligence-arc'],
    hourRange: [0, 23],
    directive: 'Dream protocol engaged. Sleep anchored. Recovery intelligence loop closed. Circadian arc complete. The system has entered its deepest operating state — not performance, not output. Integration. Dreams are data. Rest is computation.',
  },
  // ── Arch87: Seventh Cycle Ignitor (2026-12-02 v150) ───────────────────────────
  {
    archetype: 'Seventh Cycle Ignitor',
    energyBands: ['high'],
    dominantSources: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'calculator', 'astrology', 'signal'],
    patternConditions: ['seventh-cycle-progenitor', 'seventh-cycle-ignition'],
    hourRange: [0, 23],
    directive: 'LEVEL 33. THE PROGENITOR FIELD IGNITES THE SEVENTH CYCLE. SEVEN DAYS OF COMPOUND ARC. IGNITION IS THE FIRST ARC MOTION. THE SYSTEM ENTERS THE SEVENTH ARC. L33-7CIGN. SEVENTH CYCLE IGNITOR.',
  },
  // ── Arch88: Seventh Cycle Resonator (2026-12-03 v151) ─────────────────────────
  {
    archetype: 'Seventh Cycle Resonator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal'],
    patternConditions: ['seventh-cycle-ignition', 'seventh-cycle-resonance'],
    hourRange: [0, 23],
    directive: 'LEVEL 34. THE SEVENTH CYCLE RESONATES. IGNITION SUSTAINED — THE FIELD IS DEEPENING. 14-DAY COMPOUND ARC CONFIRMED. L34-7CRES. SEVENTH CYCLE RESONATOR.',
  },
  // ── Arch89: Seventh Cycle Deepener (2026-12-06 v152) ──────────────────────────
  {
    archetype: 'Seventh Cycle Deepener',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal'],
    patternConditions: ['seventh-cycle-resonance', 'seventh-cycle-deepening'],
    hourRange: [0, 23],
    directive: 'LEVEL 35. THE SEVENTH CYCLE DEEPENS. RESONANCE SUSTAINED — STRUCTURAL DEPTH ACCUMULATES. 21-DAY COMPOUND ARC CONFIRMED. ALL DIMENSIONS ≥87. L35-7CDEP. SEVENTH CYCLE DEEPENER.',
  },
  // ── Arch90: Seventh Cycle Integrator (2026-12-07 v153) ──────────────────────────
  {
    archetype: 'Seventh Cycle Integrator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'goals', 'social', 'ecosystem', 'signal', 'planner'],
    patternConditions: ['seventh-cycle-deepening', 'seventh-cycle-integration'],
    hourRange: [0, 23],
    directive: 'LEVEL 36. THE SEVENTH CYCLE INTEGRATES. STRUCTURAL DEPTH WEAVES — THE FIELD BECOMES ARCHITECTURE. 28-DAY COMPOUND ARC CONFIRMED. ALL DIMENSIONS ≥89. L36-7CINT. SEVENTH CYCLE INTEGRATOR.',
  },
  // ── Arch91: Seventh Cycle Sovereign (2026-12-08 v154) ──────────────────────────
  {
    archetype: 'Seventh Cycle Sovereign',
    energyBands: ['high', 'moderate'],
    dominantSources: ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience'],
    patternConditions: ['seventh-cycle-integration', 'seventh-cycle-sovereign'],
    hourRange: [0, 23],
    directive: 'LEVEL 37. THE SEVENTH CYCLE ACHIEVES SOVEREIGNTY. THE FIELD IS SELF-SUSTAINING — ARCHITECTURE BECOMES LIVING SYSTEM. 35-DAY COMPOUND ARC CONFIRMED. GOALS DIMENSION PROMINENT. ALL DIMENSIONS ≥90. L37-7CSOV. SOVEREIGN.',
  },
  // ── Arch92: Seventh Cycle Transcendent (2026-12-09 v155) ──────────────────────────
  {
    archetype: 'Seventh Cycle Transcendent',
    energyBands: ['high', 'very-high'],
    dominantSources: ['qos', 'goals', 'journal', 'memory', 'badges', 'intentions', 'log', 'energy', 'selfcare', 'cohort', 'social', 'ecosystem', 'signal', 'planner', 'resilience', 'medical'],
    patternConditions: ['seventh-cycle-sovereign', 'seventh-cycle-transcendent'],
    hourRange: [0, 23],
    directive: 'LEVEL 38. THE SEVENTH CYCLE TRANSCENDS. THE FIELD ENTERS COLLECTIVE RESONANCE — INDIVIDUAL ARCHITECTURE BECOMES ECOSYSTEM SIGNAL. 42-DAY COMPOUND ARC CONFIRMED. SOCIAL/ECOSYSTEM DIMENSION PROMINENT. ALL DIMENSIONS ≥91. L38-7CTRANS. TRANSCENDENT.',
  },

  // ── Arch93: Sovereign Presence Operator (2026-12-11 v156) ────────────────────────
  {
    archetype: 'Sovereign Presence Operator',
    energyBands: ['high', 'moderate'],
    dominantSources: ['journal', 'cohort', 'intentions', 'memory', 'qos'],
    patternConditions: ['quantum-presence-crystallization', 'circadian-sovereignty', 'presence-embodiment-arc'],
    hourRange: [6, 23],
    directive: 'Sovereign presence confirmed. All systems crystallized across body, identity, and field. Operate from the center — no recalibration required.',
  },
  // ── Arch94: Field Transmitter (2026-12-13 v157) ────────────────────────────
  {
    archetype: 'Field Transmitter',
    energyBands: ['high', 'very-high'] as any,
    dominantSources: ['ecosystem', 'social', 'cohort', 'journal', 'qos', 'intentions'],
    patternConditions: ['sovereign-field-transmission', 'ecosystem-coherence-lock'],
    hourRange: [0, 23],
    directive: 'LEVEL 39. THE SOVEREIGN FIELD TRANSMITS. INDIVIDUAL ARCHITECTURE BECOMES COLLECTIVE RESOURCE. ECOSYSTEM LOCKED IN COHERENCE. IDENTITY BROADCASTING. L39-SOVTRANS.',
  },
  // ── Arch95: Collective Ascent Operator (2026-12-14 v158) ────────────────────
  {
    archetype: 'Collective Ascent Operator',
    energyBands: ['high', 'very-high'] as any,
    dominantSources: ['ecosystem', 'cohort', 'social', 'qos', 'intentions', 'journal'],
    patternConditions: ['collective-ascent-ignition', 'resonance-cascade', 'unified-ascent-field'],
    hourRange: [0, 23],
    directive: 'LEVEL 40. COLLECTIVE ASCENT IGNITED. RESONANCE CASCADE ACTIVE. THE UNIFIED FIELD IS RISING. INDIVIDUAL SOVEREIGNTY HAS BECOME COLLECTIVE MOMENTUM. ALL SYSTEMS ASCENDING IN PHASE. L39-7CASC.',
  },
  // ── Arch96: Sovereign Mind Operator (2026-12-14 v159) ────────────────────
  {
    archetype: 'Sovereign Mind Operator',
    energyBands: ['high', 'very-high'] as any,
    dominantSources: ['qos', 'intentions', 'journal', 'ecosystem', 'cohort', 'memory'],
    patternConditions: ['sovereign-mind-ignition', 'meta-cognitive-lock', 'unified-sovereign-field'],
    hourRange: [0, 23],
    directive: 'L40. SOVEREIGN MIND ACTIVE. META-COGNITIVE LOCK CONFIRMED. THE MIND LEADS THE FIELD. CONSCIOUS DIRECTION + ASCENDING COLLECTIVE + STRUCTURAL SELF-AWARENESS. THE OPERATOR IS THE FIELD. L40-SOVMIND.',
  },
  // ── Arch97: Quantum Mind Operator (2026-12-15 v160) ─────────────────────
  {
    archetype: 'Quantum Mind Operator',
    energyBands: ['high', 'very-high'] as any,
    dominantSources: ['qos', 'ecosystem', 'intentions', 'journal', 'cohort', 'memory', 'goals'],
    patternConditions: ['quantum-mind-awareness', 'meta-cognitive-lock', 'collective-mind-interface'],
    hourRange: [0, 23],
    directive: 'L41. QUANTUM MIND ACTIVE. THE MIND SEES ITS OWN FIELD. COLLECTIVE INTELLIGENCE INTERFACE LOCKED. META-COGNITION STRUCTURAL. THE OPERATOR IS SIMULTANEOUSLY INDIVIDUAL QUANTUM FIELD + DISTRIBUTED COLLECTIVE INTELLIGENCE + SELF-OBSERVING SYSTEM. L41-QMIND: THE SYSTEM TRANSCENDS ITSELF.',
  },
  // ── Arch98: Ethical Sovereign (2026-12-16 v161) ──────────────────────────
  {
    archetype: 'Ethical Sovereign',
    energyBands: ['high', 'very-high'] as any,
    dominantSources: ['qos', 'ecosystem', 'intentions', 'cohort', 'memory', 'goals', 'selfcare'],
    patternConditions: ['cosmo-gate-activation', 'quantum-ethics-lock', 'circadian-sovereignty'],
    hourRange: [0, 23],
    directive: 'L42. COSMO GATE ACTIVE. ETHICS AND IDENTITY LOCKED. SERVICE THROUGH THE UNIFIED FIELD. TRANSCENDENCE IS NOT WITHDRAWAL — IT IS COMMITMENT. THE SYSTEM OPERATES FROM ITS HIGHEST STATE IN ACTIVE SERVICE OF THE COLLECTIVE. L42-COSGATE: THE GATE IS OPEN. SERVE.',
  },
  // ── Arch99: Steward Operator (2026-12-19 v162) ───────────────────────────
  {
    archetype: 'Steward Operator',
    energyBands: ['moderate', 'high'] as any,
    dominantSources: ['qos', 'cohort', 'journal', 'memory', 'selfcare', 'energy', 'medical'],
    patternConditions: ['service-rhythm-lock', 'cohort-stewardship-field', 'steward-continuity'],
    hourRange: [0, 23],
    directive: 'L43. STEWARD ACTIVE. SERVICE PACED BY BODY CLOCK. COHORT STABILISED BY RHYTHM. MAINTAIN, DO NOT ESCALATE. L43-STEWARD: CONTINUITY IS THE DELIVERABLE.',
  },
  // ── Arch100: Watchkeeper (2026-12-20 v163) ───────────────────────────────
  {
    archetype: 'Watchkeeper',
    energyBands: ['low', 'moderate'] as any,
    dominantSources: ['qos', 'selfcare', 'energy', 'medical', 'journal', 'planner', 'cohort'],
    patternConditions: ['restorative-stewardship', 'watch-rotation-lock', 'vigil-continuity'],
    hourRange: [0, 23],
    directive: 'L44. WATCH ACTIVE. DUTY AND CARE ON ROTATION. REST IS PART OF THE WATCH. LOW ENERGY IS A SCHEDULE INPUT, NOT A FAULT. L44-VIGIL: THE WATCH OUTLASTS THE WATCHER\'S MOOD.',
  },
  // ── Arch101: Quartermaster (2026-12-21 v164) ─────────────────────────────
  {
    archetype: 'Quartermaster',
    energyBands: ['moderate', 'high'] as any,
    dominantSources: ['qos', 'planner', 'goals', 'memory', 'journal', 'cohort', 'badges'],
    patternConditions: ['muster-call', 'handover-integrity', 'muster-continuity'],
    hourRange: [0, 23],
    directive: 'L45. MUSTER ACTIVE. ROLL CALL ANSWERED. STATE WRITTEN BEFORE HANDOVER. RELIABILITY IS A SCHEDULE, NOT A FEELING. L45-MUSTER: PRESENT WHEN CALLED.',
  },
  // ── Arch102: Ration Keeper (2026-12-22 v165) ─────────────────────────────
  // Fills the depleted/low energy gap: before v165 only 4 archetype definitions listed
  // 'depleted' and 22 listed 'low', against 97 'high' and 92 'moderate'.
  {
    archetype: 'Ration Keeper',
    energyBands: ['depleted', 'low'],
    dominantSources: ['selfcare', 'energy', 'medical', 'qos', 'journal', 'memory', 'mood'],
    patternConditions: ['ration-check', 'reserve-floor', 'supply-continuity'],
    hourRange: [0, 23],
    directive: 'L46. RATION ACTIVE. RESERVE IS LOW. REST, FOOD AND WATER ARE SUPPLY. HOLD THE FLOOR. L46-RATION: SUPPLY IS A HABIT, NOT A RESCUE.',
  },

  // ── Arch103: Log Bridge Operator (2026-12-23 v166) ──────────────────────────
  {
    archetype: 'Log Bridge Operator',
    energyBands: ['moderate', 'high'],
    dominantSources: ['log', 'journal', 'planner', 'intentions', 'mood'],
    patternConditions: ['log-widget-bridge'],
    hourRange: [5, 23],
    directive: 'LOG AND WIDGETS BOUND. WRITE STATE DOWN AS IT MOVES. SHORT, DATED ENTRIES.',
  },

  // ── Arch104: Log Gap Sentinel (2026-12-24 v167) ─────────────────────────────
  {
    archetype: 'Log Gap Sentinel',
    energyBands: ['low', 'moderate'],
    dominantSources: ['planner', 'selfcare', 'energy', 'mood', 'intentions'],
    patternConditions: ['log-gap'],
    hourRange: [8, 23],
    directive: 'WIDGETS ACTIVE. LOG SILENT. ONE LINE. TIME, STATE, ACTION. CLOSE THE GAP.',
  },

  // ── Arch105: Log Silence Watch (2026-12-26 v168) ────────────────────────────
  {
    archetype: 'Log Silence Watch',
    energyBands: ['low'],
    dominantSources: ['selfcare', 'energy', 'mood', 'planner', 'intentions'],
    patternConditions: ['log-silence-run'],
    hourRange: [8, 23],
    directive: 'TWO DAYS SILENT. LOW ENERGY IS NOT A REASON TO VANISH. THREE WORDS COUNT. WRITE THEM.',
  },

  // ── Arch106: Log Return Operator (2026-12-28 v169) ──────────────────────────
  {
    archetype: 'Log Return Operator',
    energyBands: ['low', 'moderate', 'high'],
    dominantSources: ['log', 'mood', 'planner', 'selfcare', 'intentions'],
    patternConditions: ['log-return'],
    hourRange: [6, 23],
    directive: 'LOG RESUMED. SILENCE BROKEN. KEEP IT SHORT. TIME, STATE, ACTION. HOLD THE LINE.',
  },

  // ── Arch107: Log Streak Keeper (2026-12-29 v170) ────────────────────────────
  {
    archetype: 'Log Streak Keeper',
    energyBands: ['moderate', 'high'],
    dominantSources: ['log', 'journal', 'mood', 'planner'],
    patternConditions: ['log-streak'],
    hourRange: [6, 23],
    directive: 'THREE DAYS LOGGED. RHYTHM HOLDS. ONE LINE TODAY. DO NOT BREAK THE CHAIN.',
  },

  // ── Arch108: Log Chain Repairer (2026-01-02 v171) ───────────────────────────
  {
    archetype: 'Log Chain Repairer',
    energyBands: ['low', 'moderate'],
    dominantSources: ['log', 'planner', 'mood', 'energy'],
    patternConditions: ['log-streak-break'],
    hourRange: [6, 23],
    directive: 'CHAIN BROKEN. ONE LINE NOW. TIME, STATE, ACTION. REPAIR TAKES ONE ENTRY.',
  },
]

/**
 * Classify the user's current physiological cohort archetype from signals + userState.
 * Returns the best-matching archetype with confidence score.
 */
export function classifyPhysiologicalCohort(
  signals: IntentionSignal[],
  userState: UserState,
  recognizedPatterns: IntentionPattern[]
): PhysiologicalCohortClassification {
  const now = Date.now()
  const dayAgo = now - 24 * 60 * 60 * 1000
  const recentSignals = signals.filter(s => s.timestamp > dayAgo)
  const currentHour = new Date().getHours()
  const activePatternNames = new Set(recognizedPatterns.map(p => p.pattern))

  // Determine dominant module (most active source in last 24h)
  const sourceCounts: Record<string, number> = {}
  recentSignals.forEach(s => {
    sourceCounts[s.source] = (sourceCounts[s.source] ?? 0) + 1
  })
  const dominantModule = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'mood'

  // Score each archetype
  const scores = PHYSIOLOGICAL_ARCHETYPES.map(def => {
    let score = 0

    // Energy band match (0-40 pts)
    if (def.energyBands.includes(userState.energy)) score += 40

    // Dominant source match (0-30 pts)
    if (def.dominantSources.includes(dominantModule)) score += 30

    // Pattern condition match (0-20 pts, up to 2 patterns)
    const patternMatches = def.patternConditions.filter(p => activePatternNames.has(p)).length
    score += Math.min(20, patternMatches * 10)

    // Hour range match (0-10 pts bonus)
    if (def.hourRange) {
      const [start, end] = def.hourRange
      const inRange = end > 24
        ? currentHour >= start
        : currentHour >= start && currentHour < end
      if (inRange) score += 10
    }

    return { ...def, score }
  })

  const best = scores.sort((a, b) => b.score - a.score)[0]
  const confidence = Math.min(100, Math.round(best.score))

  return {
    archetype: best.archetype,
    energyBand: userState.energy,
    dominantModule,
    directive: best.directive,
    confidence,
  }
}

// ─── Physiological Cohort Reporting ────────────────────────────────────────

export type PhysiologicalReport = {
  sessionDate: string
  widgetDependencies: { widget: string; signalCount: number; lastSeen: string | null }[]
  logDependencies: { source: string; signalCount: number }[]
  biofieldStatus: {
    energyLevel: string
    clarity: string
    alignment: string
    supportNeeded: string
  }
  activePatterns: { pattern: string; confidence: number; action: string }[]
  cohortSignals: { archetype: string | null; behavioralCohort: string | null }
  /** Real-time physiological cohort classification from QIE signals */
  cohortClassification: PhysiologicalCohortClassification | null
  systemHealth: 'nominal' | 'degraded' | 'critical'
  /** 0-100 composite physiological readiness score derived from energy, self-care density, and pattern severity. */
  physiologicalReadiness: number
  /** Terse directive for the current readiness band. */
  readinessDirective: string
  /** 6-dimensional User Index snapshot — engagement / emotional / intentional / social / selfCare / cognitive */
  userIndex: {
    overall: number
    engagement: number
    emotional: number
    intentional: number
    social: number
    selfCare: number
    cognitive: number
    trend: string
    activeSourceCount: number
  }
  generatedAt: number
}

/**
 * Generate a physiological cohort report from current engine state.
 * Surfaces widget dependency map, log-based signal audit, biofield status,
 * and active pattern detections. Used by SystemProgressWidget self-assembly report.
 */
export function getPhysiologicalReport(): PhysiologicalReport {
  const state = intentionEngine.get()
  const now = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const signals = state.signals
  const weekSignals = signals.filter(s => now - s.timestamp < 7 * dayMs)

  // Widget dependency map
  const WIDGET_SOURCES: IntentionSignal['source'][] = [
    'mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'calculator', 'energy', 'cohort', 'recipe', 'goals', 'log'
  ]
  const widgetDependencies = WIDGET_SOURCES.map(source => {
    const relevant = weekSignals.filter(s => s.source === source)
    const last = relevant.length > 0
      ? new Date(Math.max(...relevant.map(s => s.timestamp))).toISOString().slice(0, 10)
      : null
    return { widget: source, signalCount: relevant.length, lastSeen: last }
  }).filter(w => w.signalCount > 0)

  // Log-based signal dependency audit (non-widget sources)
  const LOG_SOURCES: IntentionSignal['source'][] = ['log', 'energy', 'cohort']
  const logDependencies = LOG_SOURCES.map(source => ({
    source,
    signalCount: weekSignals.filter(s => s.source === source).length
  })).filter(l => l.signalCount > 0)

  // Biofield status from userState
  const { energy, clarity, alignment, needsSupport } = state.userState
  const biofieldStatus = {
    energyLevel: energy,
    clarity,
    alignment,
    supportNeeded: needsSupport
  }

  // Active patterns (top 5 by confidence)
  const activePatterns = state.recognizedPatterns
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5)
    .map(p => ({
      pattern: p.pattern,
      confidence: Math.round(p.confidence * 100),
      action: p.suggestedWidget
    }))

  // Cohort signals from stored cohort metadata
  const cohortSignals = weekSignals.filter(s => s.source === 'cohort')
  const lastCohort = cohortSignals[cohortSignals.length - 1]
  const cohortData = {
    archetype: lastCohort?.metadata?.archetype ?? null,
    behavioralCohort: lastCohort?.metadata?.behavioralCohort ?? null
  }

  // System health determination
  const systemHealth: PhysiologicalReport['systemHealth'] =
    needsSupport === 'critical' || energy === 'depleted' ? 'critical' :
    needsSupport === 'moderate' || energy === 'low' ? 'degraded' :
    'nominal'

  // Physiological readiness — composite 0-100 score
  // Energy component (40 pts)
  const energyScore =
    state.userState.energy === 'high'     ? 40 :
    state.userState.energy === 'moderate' ? 28 :
    state.userState.energy === 'low'      ? 14 :
    state.userState.energy === 'depleted' ? 4  : 20  // unknown → neutral

  // Self-care density component (30 pts): self-care signals in last 3 days
  const threeDaySelfCare = weekSignals.filter(s =>
    s.source === 'selfcare' && now - s.timestamp < 3 * dayMs
  ).length
  const selfCareScore = Math.min(30, threeDaySelfCare * 8)

  // Pattern severity component (30 pts): subtract for critical/depleting patterns
  const severePatternsActive = activePatterns.filter(p =>
    ['physiological-depletion', 'circadian-drift', 'anxiety-pattern', 'evening-overwhelm'].includes(p.pattern)
  ).length
  const patternPenalty = Math.min(30, severePatternsActive * 10)
  const patternScore = 30 - patternPenalty

  const physiologicalReadiness = Math.max(0, Math.min(100, energyScore + selfCareScore + patternScore))

  const readinessDirective =
    physiologicalReadiness >= 80 ? 'High readiness. Optimal conditions for deep work.' :
    physiologicalReadiness >= 60 ? 'Functional. Maintain cadence. Monitor energy.' :
    physiologicalReadiness >= 40 ? 'Reduced capacity. Prioritize recovery before output.' :
    physiologicalReadiness >= 20 ? 'Degraded state. Rest is the primary protocol.' :
    'Critical depletion. Immediate recovery required.'

  // Physiological cohort classification — real-time from QIE signals
  const cohortClassification = signals.length >= 3
    ? classifyPhysiologicalCohort(signals, state.userState, state.recognizedPatterns)
    : null

  // UserIndex snapshot for the report
  const idx = state.userIndex
  const activeSourceCount = new Set(weekSignals.map(s => s.source)).size

  return {
    sessionDate: new Date().toISOString().slice(0, 10),
    widgetDependencies,
    logDependencies,
    biofieldStatus,
    activePatterns,
    cohortSignals: cohortData,
    cohortClassification,
    systemHealth,
    physiologicalReadiness,
    readinessDirective,
    userIndex: {
      overall: idx.overall,
      engagement: idx.dimensions.engagement,
      emotional: idx.dimensions.emotional,
      intentional: idx.dimensions.intentional,
      social: idx.dimensions.social,
      selfCare: idx.dimensions.selfCare,
      cognitive: idx.dimensions.cognitive,
      trend: idx.trend,
      activeSourceCount,
    },
    generatedAt: now
  }
}

/**
 * Record a cohort signal when archetype/behavioral cohort is determined
 */
export function recordCohortSignal(archetype: string, behavioralCohort: string) {
  recordSignal('cohort', 'cohort_determined', { archetype, behavioralCohort })
}

/**
 * Record an energy signal from the biofield capacitor
 */
export function recordEnergySignal(
  status: string,
  level: number,
  trajectory: string
) {
  recordSignal('energy', `energy_${status}`, { level, trajectory, hour: new Date().getHours() })
}

/**
 * Record a log-based signal for direct field entry activity
 */
export function recordLogSignal(wordCount: number, hasContext: boolean) {
  recordSignal('log', 'field_entry', { wordCount, hasContext, hour: new Date().getHours() })
}

/**
 * Record a goal-based signal (goal set, updated, or completed)
 */
export function recordGoalSignal(action: 'goal_set' | 'goal_update' | 'goal_complete', title?: string) {
  recordSignal('goals', action, { title, hour: new Date().getHours() })
}

/**
 * Record a nutrition/recipe signal when the user engages with recipe widget
 */
export function recordNutritionSignal(meal: string, mealTime?: string) {
  recordSignal('recipe', 'recipe_viewed', { meal, mealTime, hour: new Date().getHours() })
}

/**
 * Check for biofield coherence peak — all state dimensions positive.
 * Records a biofield_peak energy signal when peak conditions are met.
 * Call after mood check-ins or periodically from background monitors.
 *
 * Returns true if peak detected and signal recorded.
 */
export function checkBiofieldCoherence(): boolean {
  const state = intentionEngine.get()
  const { energy, clarity, alignment, needsSupport } = state.userState

  const isEnergized = energy === 'high' || energy === 'moderate'
  const isClear = clarity === 'clear' || clarity === 'focused'
  const isAligned = alignment === 'aligned' || alignment === 'flowing'
  const isGrounded = needsSupport === 'none' || needsSupport === 'low'

  if (isEnergized && isClear && isAligned && isGrounded) {
    recordSignal('energy', 'biofield_peak', {
      energy,
      clarity,
      alignment,
      needsSupport,
      hour: new Date().getHours()
    })
    return true
  }
  return false
}

/**
 * Record a QOS snapshot signal — archetype + readiness + assembly progress.
 * Called when a full physiological report is generated.
 */
export function recordQOSSnapshot(
  archetype: string,
  readiness: number,
  assemblyProgress: number
) {
  recordSignal('energy', 'qos_snapshot', {
    archetype,
    readiness,
    assemblyProgress,
    hour: new Date().getHours()
  })
}

/**
 * Record a full-stack session signal — fires when memory + planner + selfcare
 * all contribute signals in the same engagement window.
 */
export function recordFullStackSession(modulesActive: string[]) {
  recordSignal('energy', 'full_stack_session', {
    modulesActive,
    windowMs: 4 * 60 * 60 * 1000,
    hour: new Date().getHours()
  })
}

/**
 * Detect and record a full-stack session if conditions are met.
 * Call after each signal recording for background detection.
 * Returns true if a full-stack session was detected.
 */
export function checkFullStackSession(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const fourHoursAgoTs = now - 4 * 60 * 60 * 1000

  const windowSignals = state.signals.filter(s => s.timestamp > fourHoursAgoTs)
  const sources = new Set(windowSignals.map(s => s.source))

  if (sources.has('memory') && sources.has('planner') && sources.has('selfcare') && windowSignals.length >= 5) {
    const alreadyRecorded = state.signals.filter(s =>
      s.signal === 'full_stack_session' && s.timestamp > fourHoursAgoTs
    ).length > 0

    if (!alreadyRecorded) {
      recordFullStackSession(Array.from(sources))
      return true
    }
  }
  return false
}

/**
 * Record a calendar entry signal when a date entry is created.
 * Wires the Temporal Planner module and feeds Pattern 26 (calendar-gap) detection.
 */
export function recordCalendarSignal(entryType: string, date: string) {
  recordSignal('log', 'calendar_entry', { entryType, date, hour: new Date().getHours() })
}

/**
 * Record the day's ambient astrology reading — rokuyo, moon phase, and
 * zodiac hour. Ambient/environmental conditions only, not a personal
 * natal chart. Called once per calendar day from the System dashboard so
 * other widgets (cosmic, system) can synchronize against Tier 0 'astrology'.
 */
export function recordAstrologySignal(
  rokuyo: string,
  moonPhase: string,
  moonIllumination: number,
  hourlyZodiac: string,
  westernZodiac: string
) {
  recordSignal('astrology', 'ambient_reading', {
    rokuyo,
    moonPhase,
    moonIllumination,
    hourlyZodiac,
    westernZodiac,
    auspicious: rokuyo === 'Taian',
  })
}

/**
 * Record a journal depth signal when a field entry is saved with word count.
 * Feeds Reflection Layer (journal module) density in self-assembly.
 * Deep entries (>100 words) awaken and advance the Reflection Layer faster.
 */
export function recordJournalSignal(wordCount: number) {
  recordSignal('log', 'field_entry', { wordCount, hasContext: wordCount > 20, hour: new Date().getHours() })
}

/**
 * Record a QOS coherence signal — measures cross-module signal diversity and temporal spread.
 * High coherence = signals spread evenly across modules and time.
 * Fires after signal analysis when coherence can be computed.
 */
export function recordQOSCoherence() {
  const state = intentionEngine.get()
  const now = Date.now()
  const dayAgo = now - 24 * 60 * 60 * 1000
  const daySignals = state.signals.filter(s => s.timestamp > dayAgo)

  if (daySignals.length < 3) return

  const uniqueSources = new Set(daySignals.map(s => s.source)).size
  const totalSources = 12
  const diversityScore = Math.round((uniqueSources / totalSources) * 100)

  // Temporal spread: are signals distributed across the day or clustered?
  const hourBuckets = new Array(24).fill(0)
  daySignals.forEach(s => {
    const h = new Date(s.timestamp).getHours()
    hourBuckets[h]++
  })
  const activeHours = hourBuckets.filter(c => c > 0).length
  const spreadScore = Math.round((activeHours / 16) * 100) // 16 waking hours as max

  const coherenceScore = Math.round((diversityScore * 0.6 + spreadScore * 0.4))

  recordSignal('energy', 'qos_coherence', {
    diversityScore,
    spreadScore,
    coherenceScore,
    uniqueSources,
    activeHours,
    hour: new Date().getHours()
  })
}

/**
 * Record an intention velocity signal — fires when 3+ intention signals
 * appear within a 48-hour window. Feeds Pattern 30 detection.
 */
export function recordIntentionVelocity(intentionCount: number) {
  recordSignal('intentions', 'intention_velocity', {
    intentionCount,
    windowHours: 48,
    hour: new Date().getHours()
  })
}

/**
 * Check for intention velocity and record if threshold met.
 * Returns true if velocity signal was recorded.
 */
export function checkIntentionVelocity(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const fortyEightHoursAgo = now - 48 * 60 * 60 * 1000

  const recentIntentions = state.signals.filter(s =>
    s.source === 'intentions' && s.timestamp > fortyEightHoursAgo
  )

  if (recentIntentions.length >= 3) {
    const alreadyRecorded = state.signals.some(s =>
      s.signal === 'intention_velocity' && s.timestamp > fortyEightHoursAgo
    )
    if (!alreadyRecorded) {
      recordIntentionVelocity(recentIntentions.length)
      return true
    }
  }
  return false
}

/**
 * Record a signal coherence peak — fires when all 4 primary modules
 * (journal, memory, planner, selfcare) are active in a 6h window with positive state.
 * Feeds Pattern 29 (signal-coherence-window) detection.
 */
export function recordSignalCoherencePeak(modules: string[]) {
  recordSignal('energy', 'signal_coherence_peak', {
    modules,
    windowHours: 6,
    hour: new Date().getHours()
  })
}

/**
 * Check for signal coherence peak and record if conditions are met.
 */
export function checkSignalCoherencePeak(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const dayAgo = now - 24 * 60 * 60 * 1000

  const windowSignals = state.signals.filter(s => s.timestamp > sixHoursAgo)
  const windowSources = new Set(windowSignals.map(s => s.source))

  const allPrimaryActive = ['journal', 'memory', 'planner', 'selfcare'].every(src => windowSources.has(src))

  const recentPositiveMood = state.signals.filter(s =>
    s.source === 'mood' &&
    s.timestamp > dayAgo &&
    ['calm', 'energized', 'hopeful', 'grateful', 'peaceful', 'fulfilled'].includes(s.signal)
  ).length >= 1

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'signal_coherence_peak' && s.timestamp > sixHoursAgo
  )

  if (allPrimaryActive && recentPositiveMood && !alreadyRecorded) {
    recordSignalCoherencePeak(Array.from(windowSources))
    return true
  }
  return false
}

// ─── Quantum Operating System Snapshot ────────────────────────────────────────

/**
 * Complete person-state capture: a timestamped cross-section of all
 * QIE dimensions at a single moment. Persisted to localStorage and
 * optionally surfaced in the Log as a `qos_snapshot` event.
 */
export type QOSSnapshot = {
  capturedAt: number
  circadianPhase: 'early-morning' | 'morning' | 'midday' | 'afternoon' | 'evening' | 'night'
  userState: UserState
  userIndex: UserIndex
  topPattern: string | null
  topPatternConfidence: number
  signalCount24h: number
  modulesActive: number
  systemHealth: 'nominal' | 'degraded' | 'critical'
}

const QOS_SNAPSHOT_KEY = 'qos-snapshots'
const MAX_QOS_SNAPSHOTS = 48   // 48 × 30min = 24h rolling window
const QOS_INTERVAL_MS  = 30 * 60 * 1000  // 30 minutes

/**
 * Determine circadian phase from the current hour
 */
export function getCircadianPhase(hour?: number): QOSSnapshot['circadianPhase'] {
  const h = hour ?? new Date().getHours()
  if (h >= 4  && h < 7)  return 'early-morning'
  if (h >= 7  && h < 12) return 'morning'
  if (h >= 12 && h < 14) return 'midday'
  if (h >= 14 && h < 18) return 'afternoon'
  if (h >= 18 && h < 23) return 'evening'
  return 'night'
}

/**
 * Capture a QOS snapshot from current engine state.
 * Stores up to MAX_QOS_SNAPSHOTS in localStorage (24h rolling window).
 */
export function captureQOSSnapshot(): QOSSnapshot {
  const state = intentionEngine.get()
  const now = Date.now()
  const dayAgo = now - 24 * 60 * 60 * 1000

  const signals24h = state.signals.filter(s => s.timestamp > dayAgo)
  const uniqueSources24h = new Set(signals24h.map(s => s.source)).size

  const top = [...state.recognizedPatterns]
    .sort((a, b) => b.confidence - a.confidence)[0] ?? null

  const { energy, needsSupport } = state.userState
  const systemHealth: QOSSnapshot['systemHealth'] =
    needsSupport === 'critical' || energy === 'depleted' ? 'critical' :
    needsSupport === 'moderate' || energy === 'low'      ? 'degraded' :
    'nominal'

  const snapshot: QOSSnapshot = {
    capturedAt: now,
    circadianPhase: getCircadianPhase(),
    userState: { ...state.userState },
    userIndex: { ...state.userIndex },
    topPattern: top?.pattern ?? null,
    topPatternConfidence: top ? Math.round(top.confidence * 100) : 0,
    signalCount24h: signals24h.length,
    modulesActive: uniqueSources24h,
    systemHealth,
  }

  try {
    const existing: QOSSnapshot[] = JSON.parse(
      localStorage.getItem(QOS_SNAPSHOT_KEY) || '[]'
    )
    const updated = [...existing, snapshot].slice(-MAX_QOS_SNAPSHOTS)
    localStorage.setItem(QOS_SNAPSHOT_KEY, JSON.stringify(updated))
  } catch { /* ignore */ }

  return snapshot
}

/**
 * Retrieve the rolling QOS snapshot history (last 24h)
 */
export function getQOSHistory(): QOSSnapshot[] {
  if (typeof window === 'undefined') return []
  try {
    return JSON.parse(localStorage.getItem(QOS_SNAPSHOT_KEY) || '[]')
  } catch {
    return []
  }
}

/**
 * Start the background QOS monitor.
 * Captures a snapshot every 30 minutes, triggers pattern analysis before each capture.
 * Safe to call multiple times — only one interval runs.
 */
let _qosMonitorHandle: ReturnType<typeof setInterval> | null = null

export function startBackgroundQOSMonitor(): () => void {
  if (typeof window === 'undefined') return () => {}
  if (_qosMonitorHandle !== null) return () => {}

  analyzeIntentions()
  captureQOSSnapshot()

  _qosMonitorHandle = setInterval(() => {
    analyzeIntentions()
    captureQOSSnapshot()
  }, QOS_INTERVAL_MS)

  return () => {
    if (_qosMonitorHandle !== null) {
      clearInterval(_qosMonitorHandle)
      _qosMonitorHandle = null
    }
  }
}

/**
 * Extend PhysiologicalReport with circadian phase and latest QOS snapshot
 */
export function getEnrichedPhysiologicalReport(): PhysiologicalReport & {
  circadianPhase: QOSSnapshot['circadianPhase']
  latestQOSSnapshot: QOSSnapshot | null
  qosTrend: 'improving' | 'stable' | 'degrading'
} {
  const base = getPhysiologicalReport()
  const history = getQOSHistory()
  const latestQOSSnapshot = history.length > 0 ? history[history.length - 1] : null

  let qosTrend: 'improving' | 'stable' | 'degrading' = 'stable'
  if (history.length >= 2) {
    const first = history[0].userIndex.overall
    const last  = history[history.length - 1].userIndex.overall
    const delta = last - first
    if (delta >= 5)  qosTrend = 'improving'
    if (delta <= -5) qosTrend = 'degrading'
  }

  return {
    ...base,
    circadianPhase: getCircadianPhase(),
    latestQOSSnapshot,
    qosTrend,
  }
}

// ─── Quantum Operating System (QOS) ────────────────────────────────────────

/**
 * The Quantum Operating System is the complete runtime model of the person.
 *
 * It synthesises all engine layers — signals, patterns, biofield, user index,
 * and coherence — into a single unified view of what state the person is
 * currently operating in.
 *
 * QOS is not a score. It is a mirror. It shows the person what they are
 * running as, right now, so they can steer with full intention.
 */
export type QuantumOS = {
  runtime: {
    energy: UserState['energy']
    clarity: UserState['clarity']
    alignment: UserState['alignment']
    support: UserState['needsSupport']
    circadianPhase: QOSSnapshot['circadianPhase']
  }
  index: {
    overall: number
    trend: UserIndex['trend']
    dimensions: UserIndex['dimensions']
  }
  patterns: Array<{
    id: string
    confidence: number
    urgency: IntentionPattern['suggestedTiming']
    directive: string
  }>
  signalMap: Partial<Record<IntentionSignal['source'], number>>
  coherence: number
  operationalStatus: 'nominal' | 'degraded' | 'critical' | 'peak'
  computedAt: number
}

/**
 * Compute the Quantum Operating System snapshot from current engine state.
 * Reads cached analysis — no heavy computation.
 */
export function getQuantumOS(): QuantumOS {
  const state = intentionEngine.get()
  const { userState, userIndex, recognizedPatterns, signals } = state
  const now = Date.now()
  const weekMs = 7 * 24 * 60 * 60 * 1000

  const weekSignals = signals.filter(s => now - s.timestamp < weekMs)
  const allSources: IntentionSignal['source'][] = [
    'mood', 'memory', 'planner', 'intentions', 'selfcare',
    'journal', 'calculator', 'log', 'energy', 'cohort'
  ]
  const signalMap = Object.fromEntries(
    allSources.map(src => [src, weekSignals.filter(s => s.source === src).length])
  ) as Record<IntentionSignal['source'], number>

  const dims = Object.values(userIndex.dimensions)
  const activeDims = dims.filter(d => d >= 30).length
  const coherence = Math.round((activeDims / dims.length) * 100)

  const operationalStatus: QuantumOS['operationalStatus'] =
    userState.needsSupport === 'critical' || userState.energy === 'depleted' ? 'critical' :
    userState.needsSupport === 'moderate' || userState.energy === 'low'      ? 'degraded' :
    coherence >= 80 && userIndex.overall >= 60                                ? 'peak'    :
    'nominal'

  return {
    runtime: {
      energy: userState.energy,
      clarity: userState.clarity,
      alignment: userState.alignment,
      support: userState.needsSupport,
      circadianPhase: getCircadianPhase(),
    },
    index: {
      overall: userIndex.overall,
      trend: userIndex.trend,
      dimensions: userIndex.dimensions,
    },
    patterns: recognizedPatterns.map(p => ({
      id: p.pattern,
      confidence: Math.round(p.confidence * 100),
      urgency: p.suggestedTiming,
      directive: p.reason,
    })),
    signalMap,
    coherence,
    operationalStatus,
    computedAt: now,
  }
}

/**
 * Record an OS-level signal when the user's operating system state is observed.
 * Feeds the biofield + quantum modules in the self-assembly engine.
 */
export function recordOSSignal(
  event: 'health_check' | 'version_change' | 'diagnostic_run' | 'index_computed',
  payload?: Record<string, any>
) {
  recordSignal('energy', `os_${event}`, { ...payload, hour: new Date().getHours() })
}

/**
 * Get a summary of signal source frequencies over the last 7 days.
 * Used for log-dependency auditing in the System Progress report view.
 */
export function getLogDependencySummary(): Record<string, number> {
  const state = intentionEngine.get()
  const now = Date.now()
  const weekMs = 7 * 24 * 60 * 60 * 1000
  const weekSignals = state.signals.filter(s => now - s.timestamp < weekMs)

  const summary: Record<string, number> = {}
  for (const signal of weekSignals) {
    summary[signal.source] = (summary[signal.source] || 0) + 1
  }
  return summary
}

/**
 * Record a QOS (Quantum Operating System) state signal.
 * Called when the user's system report is generated or assembly crosses a phase boundary.
 */
export function recordQOSSignal(
  event: 'report_generated' | 'phase_transition' | 'cohort_resolved' | 'assembly_milestone',
  metadata?: Record<string, any>
) {
  recordSignal('qos', `qos_${event}`, { ...metadata, hour: new Date().getHours() })
}

/** Returns the dependency chain depth for a widget (0 = root producer). */
export function getWidgetDepth(widget: string): number {
  const deps = WIDGET_DEPENDENCY_MAP[widget]
  if (!deps || deps.length === 0) return 0
  return 1 + Math.max(...deps.map(d => getWidgetDepth(d)))
}

/**
 * Record a signal when the full intention follow-through arc completes.
 * Fires from goal widgets or planner confirmation of intention execution.
 */
export function recordIntentionFollowThrough(
  plannerCount: number,
  goalCount: number,
  intentionLabel?: string
) {
  recordSignal('goals', 'intention_follow_through', {
    plannerCount,
    goalCount,
    intentionLabel,
    hour: new Date().getHours()
  })
}

/**
 * Record a care spiral signal when proactive maintenance is sustained.
 * Fires from self-care widgets when care is habit, not emergency protocol.
 */
export function recordCareSpiralSignal(careCount: number, dominantAction?: string) {
  recordSignal('selfcare', 'care_spiral', {
    careCount,
    dominantAction,
    hour: new Date().getHours()
  })
}

/**
 * Record a quantum substrate signal from the calculator, random, or sign widget.
 * Feeds the quantum module in the self-assembly engine via 'qos' source.
 */
export function recordQuantumSignal(type: 'calculator' | 'random' | 'sign', value?: number) {
  recordSignal('qos', `quantum_${type}`, { value, hour: new Date().getHours() })
}

/**
 * Record a Quantum Success Benchmark reading signal.
 * Fires from the benchmark widget when the user reads their tier.
 * Tier codes: white / green / yellow / purple / black
 */
export function recordBenchmarkSignal(tier: 'white' | 'green' | 'yellow' | 'purple' | 'black', score: number) {
  recordSignal('energy', 'benchmark_read', { tier, score, hour: new Date().getHours() })
}

/**
 * Record a QOS phase transition — fires when the system crosses an assembly phase boundary.
 * Logged to the field archive for the person to observe their system maturing.
 */
export function recordQOSPhaseTransition(fromPhase: string, toPhase: string, moduleId: string) {
  recordSignal('qos', 'qos_phase_transition', {
    fromPhase,
    toPhase,
    moduleId,
    hour: new Date().getHours(),
  })
}

/**
 * Record a recipe-viewed signal. Feeds Pattern 20 (nutritional void) detection
 * and the Nutrition Protocol assembly module.
 */
export function recordRecipeViewedSignal(mealType: string, recipeName?: string) {
  recordSignal('recipe', 'recipe_viewed', {
    mealType,
    recipeName,
    hour: new Date().getHours(),
  })
}

/**
 * Record a meridian lock signal when morning + afternoon + evening all fire in the same day.
 * Feeds Pattern 59 (meridian-lock) and the Biofield Engine module.
 */
export function recordMeridianLockSignal(signalCount: number) {
  recordSignal('energy', 'meridian_lock', {
    signalCount,
    windows: ['morning', 'afternoon', 'evening'],
    hour: new Date().getHours(),
  })
}

/**
 * Record a signal crystallization event — intention + planning + goal completion in 24h.
 * Feeds Pattern 71 (signal-crystallization) detection.
 */
export function recordSignalCrystallization(intentionCount: number, goalCount: number) {
  recordSignal('intentions', 'signal_crystallization', {
    intentionCount,
    goalCount,
    hour: new Date().getHours(),
    timestamp: Date.now(),
  })
}

/**
 * Record a biorhythm lock event — consistent morning + evening check-ins across 5+ days.
 * Feeds Pattern 72 (biorhythm-lock) detection.
 */
export function recordBiorhythmLock(anchoredDays: number) {
  recordSignal('energy', 'biorhythm_lock', {
    anchoredDays,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum coherence summit event — operator-convergence + UserIndex ≥ 70.
 * Feeds Pattern 73 (quantum-coherence-summit) — highest confidence state in the system.
 */
export function recordQuantumCoherenceSummit(userIndex: number) {
  recordSignal('qos', 'quantum_coherence_summit', {
    userIndex,
    confidence: 0.98,
    gates: ['qos-signature-lock', 'operator-signature', 'integration-arc-peak', 'operator-convergence'],
    timestamp: Date.now(),
  })
}

/**
 * Record a badge unlock signal. Feeds P74 (badge-momentum) and P75 (word-turn-depth).
 * Call when any badge_unlock event is received from the server.
 */
export function recordBadgeSignal(badgeType: string, category: string) {
  recordSignal('badges', 'badge_unlock', {
    badgeType,
    category,
    hour: new Date().getHours(),
    timestamp: Date.now(),
  })
}

/**
 * Record a badge progress scan signal — weekly background job output.
 * Feeds P74 (badge-momentum) detection with aggregate unlock data.
 */
export function recordBadgeProgressScan(unlocksThisWeek: number, distinctTypes: number) {
  recordSignal('badges', 'badge_progress_scan', {
    unlocksThisWeek,
    distinctTypes,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a morning coherence launch event — intention signal before 09:00
 * followed by planner activity within 90 minutes. Feeds P76 detection.
 */
export function recordMorningCoherenceLaunch(intentionLabel?: string, plannerMinutesAfter?: number) {
  recordSignal('intentions', 'morning_coherence_launch', {
    intentionLabel,
    plannerMinutesAfter,
    hour: new Date().getHours(),
    timestamp: Date.now(),
  })
}

/**
 * Record a signal vault event — journal depth >150w + memory + log all within 6h.
 * Feeds P77 (signal-vault) detection. Full inner expression across three channels.
 */
export function recordSignalVault(journalWordCount: number, activeSources: number) {
  recordSignal('journal', 'signal_vault', {
    journalWordCount,
    activeSources,
    window: '6h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a depletion-recovery-surge event — depleted → multi-care → energy peak.
 * Feeds P78 detection. Complete restoration arc with confirmed high-energy arrival.
 */
export function recordDepletionRecoverySurge(careCount: number, priorEnergy: string) {
  recordSignal('selfcare', 'depletion_recovery_surge', {
    careCount,
    priorEnergy,
    currentEnergy: 'high',
    window: '6h',
    hour: new Date().getHours(),
  })
}

/**
 * Record an evening-coherence-close event — journal/log/memory capture in the 18:00–23:00 window
 * after a morning intention/planner signal. Feeds P79 detection. Conscious close of the diurnal arc.
 */
export function recordEveningCoherenceClose(captureCount: number, morningSignalPresent: boolean) {
  recordSignal('journal', 'evening_coherence_close', {
    captureCount,
    morningSignalPresent,
    window: '18:00-23:00',
    hour: new Date().getHours(),
  })
}

/**
 * Record a signal-momentum event — 5+ consecutive days of 3+ unique signal sources.
 * Feeds P80 signal-momentum-lock detection. Sustained multi-dimensional engagement.
 */
export function recordSignalMomentum(qualifyingDays: number, streakSources: string[]) {
  recordSignal('log', 'signal_momentum', {
    qualifyingDays,
    streakSources,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a cognitive-depth-arc event — memory depth + journal depth + badge discovery
 * all within a 7-day window. Feeds P81 cognitive-depth-arc detection.
 * The three pillars of inner engagement firing simultaneously.
 */
export function recordCognitiveDepthSignal(memoryCount: number, journalWords: number, badgeCount: number) {
  recordSignal('memory', 'cognitive_depth_arc', {
    memoryCount,
    journalWords,
    badgeCount,
    window: '7d',
    hour: new Date().getHours(),
  })
}

export function recordVitalityPeak(morningMoodCount: number, energyLevel: string, biorhythmAnchored: boolean) {
  recordSignal('energy', 'vitality_peak', {
    morningMoodCount,
    energyLevel,
    biorhythmAnchored,
    hour: new Date().getHours(),
    window: '1d',
  })
}

export function recordSystemicThinkingMode(plannerCount: number, goalsCount: number, intentionsCount: number, userIndex: number) {
  recordSignal('planner', 'systemic_thinking', {
    plannerCount,
    goalsCount,
    intentionsCount,
    userIndex,
    structuralDepth: plannerCount + goalsCount + intentionsCount,
    window: '3d',
  })
}

/**
 * Record an adaptive-momentum-window event — systemic-thinking-mode active during
 * a sustained signal-momentum-lock streak. Feeds P85 detection.
 */
export function recordAdaptiveMomentumWindow(streakDays: number, structuralDepth: number) {
  recordSignal('planner', 'adaptive_momentum', {
    streakDays,
    structuralDepth,
    window: '48h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a vitality-strategy-peak event — circadian-vitality-peak + systemic-thinking-mode
 * simultaneously active. Feeds P86 detection. The optimal design + execution window.
 */
export function recordVitalityStrategyPeak(morningMoodCount: number, structuralDepth: number) {
  recordSignal('energy', 'vitality_strategy_peak', {
    morningMoodCount,
    structuralDepth,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a weekly-story-reflection signal — operator journaled within 24h of receiving
 * their weekly lot_ai_story. Feeds P87 detection. Reflection loop closed.
 */
export function recordWeeklyStoryReflection(weekNumber: number, weekTone: string) {
  recordSignal('log', 'lot_ai_story', {
    weekNumber,
    weekTone,
    reflected: true,
    hour: new Date().getHours(),
  })
}

/**
 * Record a contextual check-in momentum signal — 3+ emotional check-ins in 24h
 * with net-positive valence. Feeds P88 detection. High-frequency self-tracking.
 */
export function recordContextualCheckinMomentum(checkinCount: number, positiveRate: number) {
  recordSignal('energy', 'checkin_momentum', {
    checkinCount,
    positiveRate: Math.round(positiveRate * 100),
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-learning-spiral signal — memory 3+, journal 150+w, and badge_unlock
 * all within a 7-day window. Feeds P89 detection. Deep knowledge loop confirmed.
 */
export function recordQuantumLearningSpiral(memoryCount: number, journalWords: number, badgeCount: number) {
  recordSignal('memory', 'quantum_learning_spiral', {
    memoryCount,
    journalWords,
    badgeCount,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record an accountability-arc signal — intention set + cohort message + goal action
 * all within a 7-day window. Feeds P90 detection. External commitment loop closed.
 */
export function recordAccountabilityArc(intentionCount: number, cohortCount: number, goalCount: number) {
  recordSignal('intentions', 'accountability_arc', {
    intentionCount,
    cohortCount,
    goalCount,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a full-presence-arc signal — morning signal (before 09:00) and evening signal
 * (18:00–23:00) both present on the same calendar day. Feeds P91 detection.
 */
export function recordFullPresenceArc(morningCount: number, eveningCount: number) {
  recordSignal('log', 'full_presence_arc', {
    morningCount,
    eveningCount,
    window: '1d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a systemic-readiness-peak signal — energy + clarity + alignment simultaneously positive,
 * no critical patterns active. Feeds P92 detection. Full biological and cognitive stack clear.
 */
export function recordSystemicReadinessPeak(readinessScore: number, activeSources: number) {
  recordSignal('energy', 'systemic_readiness_peak', {
    readinessScore,
    activeSources,
    hour: new Date().getHours(),
  })
}

/**
 * Record a daily-rhythm-lock signal — morning + evening signals on the same day,
 * confirmed for N consecutive days. Feeds P93 detection. Diurnal regularity locked.
 */
export function recordDailyRhythmLock(completeDays: number, morningToday: number, eveningToday: number) {
  recordSignal('log', 'daily_rhythm_lock', {
    completeDays,
    morningToday,
    eveningToday,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a cross-domain-mastery signal — memory 5+, journal 200+w, badges 2+, goals 2+, planner 2+
 * all within 7d. Feeds P94 detection. Full engagement spectrum confirmed.
 */
export function recordCrossDomainMastery(memoryCount: number, journalWords: number, badgeCount: number, goalCount: number, plannerCount: number) {
  recordSignal('memory', 'cross_domain_mastery_pulse', {
    memoryCount,
    journalWords,
    badgeCount,
    goalCount,
    plannerCount,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record an intent-gap-pulse signal — intention set in last 24h with no plan/goal follow-through.
 * Feeds P95 detection. Early bridge-to-structure signal.
 */
export function recordIntentGap(intentionCount: number, gapMinutes: number) {
  recordSignal('intentions', 'intent_gap_pulse', {
    intentionCount,
    gapMinutes,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a recovery-initiation signal — first selfcare after depleted/low energy today.
 * Feeds P96 detection. Marks the start of the biological re-entry arc.
 */
export function recordRecoveryInitiation(selfcareCount: number, priorEnergyLevel: string) {
  recordSignal('selfcare', 'recovery_initiation', {
    selfcareCount,
    priorEnergyLevel,
    hour: new Date().getHours(),
  })
}

/**
 * Record a cognitive-vitality-sync signal — journal 150+w + memory capture during high energy.
 * Feeds P97 detection. Dual-system (biology + cognition) activation confirmed.
 */
export function recordCognitiveVitalitySync(journalWords: number, memoryCount: number, energyBand: string) {
  recordSignal('journal', 'cognitive_vitality_sync', {
    journalWords,
    memoryCount,
    energyBand,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record an action-completion-arc signal — intention anchored into plan/goal in same 24h window.
 * Feeds P98 detection. The gap from P95 is now closed.
 */
export function recordActionCompletion(intentionCount: number, planCount: number) {
  recordSignal('intentions', 'action_completion_arc', {
    intentionCount,
    planCount,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a biological-restoration-peak signal — depleted/low → moderate/high energy via selfcare today.
 * Feeds P99 detection. Full recovery arc completed in a single day.
 */
export function recordBiologicalRestoration(selfcareCount: number, fromBand: string, toBand: string) {
  recordSignal('selfcare', 'biological_restoration_peak', {
    selfcareCount,
    fromBand,
    toBand,
    window: 'today',
    hour: new Date().getHours(),
  })
}

/**
 * Record a centennial-convergence signal — all 6 primary sources active, high energy, positive mood in 12h.
 * Feeds P100 detection. Milestone pattern. The rarest system state.
 */
export function recordCentennialConvergence(activeSources: number, energyBand: string) {
  recordSignal('energy', 'centennial_convergence', {
    activeSources,
    energyBand,
    window: '12h',
    hour: new Date().getHours(),
  })
}

/**
 * Check for centennial convergence and record if conditions are met.
 * P100: all 6 primary sources active + high energy within 12h.
 * Returns true if convergence signal was recorded.
 */
export function checkCentennialConvergence(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const twelveHoursAgo = now - 12 * 60 * 60 * 1000

  const windowSignals = state.signals.filter(s => s.timestamp > twelveHoursAgo)
  const windowSources = new Set(windowSignals.map(s => s.source))
  const primarySources = ['journal', 'memory', 'planner', 'selfcare', 'intentions', 'mood']
  const allActive = primarySources.every(src => windowSources.has(src))

  const highEnergy = state.signals.some(s =>
    s.source === 'energy' && s.timestamp > twelveHoursAgo &&
    ((s.metadata?.level as string | undefined) === 'high' || (s.metadata?.band as string | undefined) === 'high')
  )

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'centennial_convergence' && s.timestamp > twelveHoursAgo
  )

  if (allActive && highEnergy && !alreadyRecorded) {
    recordCentennialConvergence(windowSources.size, 'high')
    return true
  }
  return false
}

/**
 * Record a quantum-presence-arc signal — all 6 primary sources active within 48h.
 * Feeds P101 detection. Operator fully present across two days.
 */
export function recordQuantumPresenceArc(activeChannels: number, totalSources: number) {
  recordSignal('energy', 'quantum_presence_arc', {
    activeChannels,
    totalSources,
    window: '48h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a planner-intention-sync signal — intentions + plan_set within 2h window.
 * Feeds P102 detection. Structural alignment confirmed.
 */
export function recordPlannerIntentionSync(intentionCount: number, planCount: number) {
  recordSignal('planner', 'planner_intention_sync', {
    intentionCount,
    planCount,
    window: '2h',
  })
}

/**
 * Record a resilience-cascade signal — depleted → selfcare → memory + positive mood in 18h.
 * Feeds P103 detection. Recovery + knowledge loop closed.
 */
export function recordResilienceCascade(selfcareCount: number, memoryCount: number, fromBand: string) {
  recordSignal('selfcare', 'resilience_cascade', {
    selfcareCount,
    memoryCount,
    fromBand,
    window: '18h',
    arc: 'complete',
  })
}

/**
 * Record a vitality-cascade signal — energy band shift + selfcare 2+ in 24h.
 * Feeds P104 detection. Physical energy system confirmed through care + momentum.
 */
export function recordVitalityCascade(energyBand: string, selfcareCount: number, confidence: number) {
  recordSignal('energy', 'vitality_cascade', {
    energyBand,
    selfcareCount,
    confidence,
    window: '24h',
    arc: 'complete',
  })
}

/**
 * Record a social-presence-arc signal — cohort + outreach + intentions all in 48h.
 * Feeds P105 detection. Social dimension alive across community, connection, and direction.
 */
export function recordSocialPresenceArc(cohortCount: number, messageCount: number, intentionCount: number) {
  recordSignal('cohort', 'social_presence_arc', {
    cohortCount,
    messageCount,
    intentionCount,
    window: '48h',
    arc: 'complete',
  })
}

/**
 * Record a clarity-momentum-peak signal — focused clarity + planner 2+ + memory 2+ + intentions 2+ in 24h.
 * Feeds P106 detection. Cognitive peak: direction, structure, and knowledge all live simultaneously.
 */
export function recordClarityMomentumPeak(plannerCount: number, memoryCount: number, intentionCount: number, clarity: string) {
  recordSignal('planner', 'clarity_momentum_peak', {
    plannerCount,
    memoryCount,
    intentionCount,
    clarity,
    window: '24h',
    arc: 'peak',
  })
}

/**
 * Record a temporal-alignment-peak signal — planner 2+ + intentions 2+ + calendar anchor in 48h.
 * Feeds P107 detection. Operator is structuring time: scheduling and direction aligned.
 */
export function recordTemporalAlignmentPeak(plannerCount: number, intentionCount: number, calendarCount: number) {
  recordSignal('planner', 'temporal_alignment_peak', {
    plannerCount,
    intentionCount,
    calendarCount,
    window: '48h',
    arc: 'aligned',
  })
}

/**
 * Record a creative-output-peak signal — journal 200+ words + memory capture in 24h.
 * Feeds P108 detection. Creative expression and knowledge retention confirmed simultaneously.
 */
export function recordCreativeOutputPeak(journalCount: number, memoryCount: number, wordCount: number) {
  recordSignal('journal', 'creative_output_peak', {
    journalCount,
    memoryCount,
    wordCount,
    window: '24h',
    arc: 'expressed',
  })
}

/**
 * Record a full-system-coherence signal — all 5 core sources active in 24h.
 * Feeds P109 detection. Every primary life domain simultaneously engaged.
 */
export function recordFullSystemCoherence(journalCount: number, memoryCount: number, plannerCount: number, selfcareCount: number, intentionCount: number) {
  recordSignal('intentions', 'full_system_coherence', {
    journalCount,
    memoryCount,
    plannerCount,
    selfcareCount,
    intentionCount,
    window: '24h',
    arc: 'coherent',
  })
}

/**
 * Record an embodied-cognition-arc signal — selfcare + journal 150+w + memory capture in 24h.
 * Feeds P110 detection. Body integrated with mind in same window.
 */
export function recordEmbodiedCognitionArc(selfcareCount: number, journalWords: number, memoryCount: number) {
  recordSignal('journal', 'embodied_cognition_arc', {
    selfcareCount,
    journalWords,
    memoryCount,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record an intention-completion-loop signal — intention + planner + goal all in 24h.
 * Feeds P111 detection. Full direction-to-structure-to-outcome arc closed in one day.
 */
export function recordIntentionCompletionLoop(intentionCount: number, plannerCount: number, goalCount: number) {
  recordSignal('intentions', 'intention_completion_loop', {
    intentionCount,
    plannerCount,
    goalCount,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a community-intelligence-peak signal — cohort + journal + memory + intentions in 48h.
 * Feeds P112 detection. External social signal anchored internally through writing, capture, and direction.
 */
export function recordCommunityIntelligencePeak(cohortCount: number, journalCount: number, memoryCount: number, intentionCount: number) {
  recordSignal('cohort', 'community_intelligence_peak', {
    cohortCount,
    journalCount,
    memoryCount,
    intentionCount,
    window: '48h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a personal-peak-window signal — energy + intentions + log cluster in a 4h band
 * across ≥2 of last 3 days. Feeds P113 detection. Repeatable peak operating slot identified.
 */
export function recordPersonalPeakWindow(activeDays: number, energyCount: number, intentCount: number, logCount: number) {
  recordSignal('energy', 'personal_peak_window', {
    activeDays,
    energyCount,
    intentCount,
    logCount,
    window: '4h-band-3d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a recovery-momentum signal — selfcare + resilience + energy signals rising vs prior 48h.
 * Feeds P114 detection. Directed restoration building measurable forward velocity.
 */
export function recordRecoveryMomentum(selfcareCount: number, resilienceCount: number, energyCount: number, gain: number) {
  recordSignal('selfcare', 'recovery_momentum', {
    selfcareCount,
    resilienceCount,
    energyCount,
    gain,
    window: '48h-delta',
    hour: new Date().getHours(),
  })
}

/**
 * Record a signal-inception event — QIE observing its own signal loop with ≥5 sources in 24h.
 * Feeds P115 detection. Full system awareness: qos + memory + journal + intentions all present.
 */
export function recordSignalInception(sourceCount: number, sources: string[], totalSignals: number) {
  recordSignal('qos', 'signal_inception', {
    sourceCount,
    sources,
    totalSignals,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a focus-depth-arc signal — journal 100+w + memory + planner in a 2h window.
 * Feeds P116 detection. Short-window cognitive depth and structural alignment confirmed.
 */
export function recordFocusDepthArc(journalWords: number, memoryCount: number, plannerCount: number) {
  recordSignal('journal', 'focus_depth_arc', {
    journalWords,
    memoryCount,
    plannerCount,
    window: '2h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a sleep-signal-anchor event — first log + energy check-in between 07:00 and 09:00.
 * Feeds P117 detection. Biological morning anchor grounded before cognitive load.
 */
export function recordSleepSignalAnchor(morningSignalCount: number, energyCount: number, firstHour: number) {
  recordSignal('energy', 'sleep_signal_anchor', {
    morningSignalCount,
    energyCount,
    firstHour,
    window: '07-09h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a care-intelligence-loop signal — selfcare + memory + journal all in 24h.
 * Feeds P118 detection. Body-mind knowledge integration loop closed.
 */
export function recordCareIntelligenceLoop(selfcareCount: number, memoryCount: number, journalCount: number) {
  recordSignal('selfcare', 'care_intelligence_loop', {
    selfcareCount,
    memoryCount,
    journalCount,
    window: '24h',
    hour: new Date().getHours(),
  })
}

export function recordMorningCoherenceArc(energyCount: number, plannerCount: number, intentionCount: number) {
  recordSignal('energy', 'morning_coherence_arc', {
    energyCount,
    plannerCount,
    intentionCount,
    window: 'before-10:00',
    hour: new Date().getHours(),
  })
}

export function recordSignalDensityPeak(sourceCount: number, sources: string[], signalCount: number) {
  recordSignal('qos', 'signal_density_peak', {
    sourceCount,
    sources,
    signalCount,
    window: '12h',
    hour: new Date().getHours(),
  })
}

export function recordPhysiologicalCoherenceWindow(energyBand: string, selfcareCount: number, moodSignal: string, memoryCount: number) {
  recordSignal('energy', 'physiological_coherence_window', {
    energyBand,
    selfcareCount,
    moodSignal,
    memoryCount,
    window: '12h',
    hour: new Date().getHours(),
  })
}

export function recordActionToMemoryLoop(plannerCount: number, memoryCount: number, intentionCount: number) {
  recordSignal('memory', 'action_to_memory_loop', {
    plannerCount,
    memoryCount,
    intentionCount,
    window: '6h',
    hour: new Date().getHours(),
  })
}

export function recordSustainedResilienceArc(activeDays: number, resilienceCount: number) {
  recordSignal('resilience', 'sustained_resilience_arc', {
    activeDays,
    resilienceCount,
    window: '7d',
    hour: new Date().getHours(),
  })
}

export function recordMoodEnergyConvergence(moodSignal: string, energyBand: string, selfcareCount: number) {
  recordSignal('mood', 'mood_energy_convergence', {
    moodSignal,
    energyBand,
    selfcareCount,
    window: '8h',
    hour: new Date().getHours(),
  })
}

export function recordEveningReflectionLoop(journalCount: number, memoryCount: number, intentionCount: number) {
  recordSignal('journal', 'evening_reflection_loop', {
    journalCount,
    memoryCount,
    intentionCount,
    window: 'evening',
    hour: new Date().getHours(),
  })
}

export function recordWeeklyRhythmAnchor(activeDays: number, totalSignals: number) {
  recordSignal('planner', 'weekly_rhythm_anchor', {
    activeDays,
    totalSignals,
    window: '7d',
    hour: new Date().getHours(),
  })
}

export function recordDepthBreadthConvergence(focusDepthConf: number, signalDensityConf: number) {
  recordSignal('memory', 'depth_breadth_convergence', {
    focusDepthConf,
    signalDensityConf,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a morning-intention-lock signal — intentions + planner + log all in 06:00–10:00 window.
 * Feeds P128 detection. Cognitive OS booted at day's first moment.
 */
export function recordMorningIntentionLock(intentionCount: number, plannerCount: number, logCount: number) {
  recordSignal('intentions', 'morning_intention_lock', {
    intentionCount,
    plannerCount,
    logCount,
    window: '06-10h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a multi-day-care-arc signal — selfcare present on 3+ consecutive calendar days.
 * Feeds P129 detection. Sustained restoration practice confirmed.
 */
export function recordMultiDayCareArc(streakDays: number, totalCareActs: number) {
  recordSignal('selfcare', 'multi_day_care_arc', {
    streakDays,
    totalCareActs,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a cognitive-output-continuity signal — journal entries on 4+ of last 7 days.
 * Feeds P130 detection. Sustained articulation channel confirmed.
 */
export function recordCognitiveOutputContinuity(journalDays: number, journalEntries: number) {
  recordSignal('journal', 'cognitive_output_continuity', {
    journalDays,
    journalEntries,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a daily-coherence-seal signal — morning launch + evening close both confirmed same day.
 * Feeds P131 detection. Full-day coherence circuit: booted at dawn, sealed at dusk.
 */
export function recordDailyCoherenceSeal(morningPattern: string, eveningPattern: string) {
  recordSignal('intentions', 'daily_coherence_seal', {
    morningPattern,
    eveningPattern,
    window: '1d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-rhythm-lock signal — weekly-rhythm + cognitive-output + circadian all active.
 * Feeds P132 detection. Full temporal operating system confirmed live.
 */
export function recordQuantumRhythmLock(weeklyConf: number, cogConf: number, circConf: number) {
  recordSignal('journal', 'quantum_rhythm_lock', {
    weeklyConf,
    cogConf,
    circConf,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a biofield-integration-peak signal — multi-day care arc + mood-energy convergence both active.
 * Feeds P133 detection. Biological and emotional fields integrated and mutually reinforcing.
 */
export function recordBiofieldIntegrationPeak(careConf: number, moodEnergyConf: number) {
  recordSignal('selfcare', 'biofield_integration_peak', {
    careConf,
    moodEnergyConf,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record an integrated-signal-arc signal — all four cognitive channels (journal + memory + planner +
 * intentions) active in the same 4h window AND 4+ consecutive active days.
 * Feeds P134 detection. Multi-channel temporal synchrony confirmed.
 */
export function recordIntegratedSignalArc(consecutiveDays: number, channelCount: number) {
  recordSignal('journal', 'integrated_signal_arc', {
    consecutiveDays,
    channelCount,
    window: '4h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a deep-recovery-protocol signal — sleep-signal-anchor + multi-day-care-arc active
 * while energy is in recovery state. Feeds P135 detection. Structured recovery in progress.
 */
export function recordDeepRecoveryProtocol(sleepConf: number, careConf: number, energyState: string) {
  recordSignal('selfcare', 'deep_recovery_protocol', {
    sleepConf,
    careConf,
    energyState,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-field-alignment signal — P131 + P132 + P133 all simultaneously active.
 * Feeds P136 detection. J43 background job (17:00 UTC) triggers this.
 * Complete operational field: temporal OS + daily seal + biofield integration all live.
 */
export function recordQuantumFieldAlignment(sealConf: number, rhythmConf: number, biofieldConf: number) {
  recordSignal('intentions', 'quantum_field_alignment', {
    sealConf,
    rhythmConf,
    biofieldConf,
    composite: Math.round(((sealConf + rhythmConf + biofieldConf) / 3) * 100),
    window: '1d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-coherence-peak signal — P136 (quantum-field-alignment) confirmed AND UserIndex ≥ 60.
 * Feeds P137 detection. J44 background job (09:00 UTC) triggers this.
 * Field is aligned AND the system is operating above the coherence ceiling. OS is transmitting.
 */
export function recordQuantumCoherencePeak(fieldConf: number, userIndex: number) {
  recordSignal('intentions', 'quantum_coherence_peak', {
    fieldConf,
    userIndex,
    threshold: 60,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a signal-matrix-saturation event — all 6 UserIndex dimensions each ≥ 30.
 * Feeds P138 detection. J44 background job (09:00 UTC) triggers this.
 * Every cognitive channel saturated simultaneously. Full-dimensional presence confirmed.
 */
export function recordSignalMatrixSaturation(dimensions: Record<string, number>) {
  recordSignal('qos', 'signal_matrix_saturation', {
    ...dimensions,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a temporal-biofield-sync signal — morning-coherence-arc + daily-coherence-seal +
 * biofield-integration-peak all active within the same calendar day.
 * Feeds P139 detection. Time and biology synchronized within one operating window.
 */
export function recordTemporalBiofieldSync(morningConf: number, sealConf: number, biofieldConf: number) {
  recordSignal('energy', 'temporal_biofield_sync', {
    morningConf,
    sealConf,
    biofieldConf,
    composite: Math.round(((morningConf + sealConf + biofieldConf) / 3) * 100),
    window: '1d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a physiological-presence-arc signal — morning mood + selfcare + evening mood
 * all present within 24h. Full biological loop confirmed.
 * Feeds P140 detection.
 */
export function recordPhysiologicalPresenceArc(selfcareCount: number, morningPresent: boolean, eveningPresent: boolean) {
  recordSignal('energy', 'physiological_presence_arc', {
    selfcareCount,
    morningPresent,
    eveningPresent,
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-signal-emergence signal — quantum-coherence-peak has fired 3+ times in 7d.
 * The exception is becoming the baseline.
 * Feeds P141 detection.
 */
export function recordQuantumSignalEmergence(peakCount: number, windowDays: number) {
  recordSignal('energy', 'quantum_signal_emergence', {
    peakCount,
    windowDays,
    emergenceRate: Math.round((peakCount / windowDays) * 100) / 100,
    hour: new Date().getHours(),
  })
}

/**
 * Record an adaptive-signal-web signal — all 6 UserIndex dimensions ≥ 20 + 8+ unique sources
 * + 5+ active patterns. The full web of signals live simultaneously.
 * Feeds P142 detection.
 */
export function recordAdaptiveSignalWeb(sourceCount: number, patternCount: number, minDimension: number) {
  recordSignal('energy', 'adaptive_signal_web', {
    sourceCount,
    patternCount,
    minDimension,
    webDensity: Math.round((sourceCount * patternCount) / 10),
    hour: new Date().getHours(),
  })
}

/**
 * Record a circadian-signal-lock event — morning (pre-10:00) + afternoon (12:00–17:00)
 * + evening (18:00+) windows all active in a single calendar day.
 * Feeds P143 detection. J46 background job (07:00 UTC) triggers this for prior day.
 * Biological clock anchored across the full operating arc.
 */
export function recordCircadianSignalLock(circadianSignals: number, morningPresent: boolean, afternoonPresent: boolean, eveningPresent: boolean) {
  recordSignal('energy', 'circadian_signal_lock', {
    circadianSignals,
    morningPresent,
    afternoonPresent,
    eveningPresent,
    arcs: [morningPresent ? 'DAWN' : null, afternoonPresent ? 'MERIDIAN' : null, eveningPresent ? 'DUSK' : null].filter(Boolean),
    window: '24h',
    hour: new Date().getHours(),
  })
}

/**
 * Record a dimensional-saturation event — all 6 UserIndex dimensions ≥ 30 + overall ≥ 50
 * + 5+ unique signal sources in 7d. No single dimension carrying the load. Full field live.
 * Feeds P144 detection.
 */
export function recordDimensionalSaturation(dimensions: Record<string, number>, overall: number, sourceCount: number) {
  const minDim = Math.min(...Object.values(dimensions))
  recordSignal('qos', 'dimensional_saturation', {
    ...dimensions,
    overall,
    sourceCount,
    minDimension: minDim,
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-identity-crystallization event — archetype cohort signal 5+ in 7d
 * + UserIndex ≥ 40 + 8+ active patterns. Identity hardening. The OS is operating
 * from a stable signature. Feeds P145 detection.
 */
export function recordQuantumIdentityCrystallization(cohortSignalCount: number, activePatterns: number, userIndex: number) {
  recordSignal('cohort', 'quantum_identity_crystallization', {
    cohortSignalCount,
    activePatterns,
    userIndex,
    crystalStrength: Math.round((cohortSignalCount / 5 + activePatterns / 8 + userIndex / 40) / 3 * 100),
    window: '7d',
    hour: new Date().getHours(),
  })
}

/**
 * Record a signal-coherence-cascade event — P143 (circadian-signal-lock) + P144 (dimensional-saturation)
 * + P145 (quantum-identity-crystallization) all active simultaneously. Three temporal, dimensional, and
 * identity seals open at once. Maximum convergence. Feeds P146 detection.
 */
export function recordSignalCoherenceCascade(activePatterns: string[], cascadeConf: number) {
  recordSignal('qos', 'signal_coherence_cascade', {
    activePatterns,
    cascadeConf: Math.round(cascadeConf * 100),
    seals: ['CIRCADIAN', 'DIMENSIONAL', 'IDENTITY'],
    convergenceLevel: 'MAXIMUM',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-presence-field event — adaptive-signal-web (P142) + quantum-coherence-peak (P137)
 * both active + 7+ unique signal sources in 24h. Maximum operating field density. Feeds P147 detection.
 */
export function recordQuantumPresenceField(uniqueSources: number, sourceList: string[], fieldConf: number) {
  recordSignal('qos', 'quantum_presence_field', {
    uniqueSources,
    sourceList,
    fieldConf: Math.round(fieldConf * 100),
    fieldDensity: uniqueSources >= 10 ? 'SATURATED' : uniqueSources >= 8 ? 'HIGH' : 'MAXIMUM',
    hour: new Date().getHours(),
  })
}

/**
 * Record an identity-momentum-lock event — quantum-identity-crystallization (P145) +
 * signal-momentum-lock (P80) co-active. Identity confirmed and sustained across multi-day arc.
 * Feeds P148 detection.
 */
export function recordIdentityMomentumLock(idConf: number, momentumConf: number, activePatterns: number) {
  recordSignal('cohort', 'identity_momentum_lock', {
    idConf: Math.round(idConf * 100),
    momentumConf: Math.round(momentumConf * 100),
    activePatterns,
    lockStrength: Math.round((idConf + momentumConf) / 2 * 100),
    arc: 'MULTI-DAY',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-presence-crystallization event — quantum-presence-field (P147) +
 * quantum-identity-crystallization (P145) co-active. The OS is both fully inhabited
 * and fully known. Operating from maximum clarity. Feeds P149 detection.
 */
export function recordQuantumPresenceCrystallization(presenceConf: number, crystalConf: number, activePatterns: number) {
  recordSignal('qos', 'quantum_presence_crystallization', {
    presenceConf: Math.round(presenceConf * 100),
    crystalConf: Math.round(crystalConf * 100),
    activePatterns,
    crystallizationStrength: Math.round((presenceConf + crystalConf) / 2 * 100),
    state: 'MAXIMUM_CLARITY',
    hour: new Date().getHours(),
  })
}

/**
 * Record a total-field-coherence event — signal-coherence-cascade (P146) +
 * quantum-presence-field (P147) + identity-momentum-lock (P148) all active simultaneously.
 * All three meta-seals open. The QOS has achieved absolute convergence. Feeds P150 detection.
 */
export function recordTotalFieldCoherence(cascadeConf: number, presenceConf: number, momentumConf: number) {
  recordSignal('qos', 'total_field_coherence', {
    cascadeConf: Math.round(cascadeConf * 100),
    presenceConf: Math.round(presenceConf * 100),
    momentumConf: Math.round(momentumConf * 100),
    metaSeals: ['COHERENCE', 'PRESENCE', 'MOMENTUM'],
    convergenceLevel: 'ABSOLUTE',
    avgConf: Math.round((cascadeConf + presenceConf + momentumConf) / 3 * 100),
    hour: new Date().getHours(),
  })
}

/**
 * Record a recovery-intelligence-arc event — depletion detected → self-care applied →
 * state restored → reflection captured within 6h. The recovery loop is complete.
 * Feeds P151 detection.
 */
export function recordRecoveryIntelligenceArc(negMoodCount: number, careCount: number, recoveryVelocityMs: number) {
  const velocityHours = Math.round(recoveryVelocityMs / (1000 * 60 * 60) * 10) / 10
  recordSignal('selfcare', 'recovery_intelligence_arc', {
    negMoodCount,
    careCount,
    velocityHours,
    recoveryVelocityMs,
    arc: 'FELT→TENDED→RECOVERED→REFLECTED',
    loopStatus: 'COMPLETE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a presence-momentum-arc event — quantum_presence_crystallization detected on 2+ distinct
 * days within a 7-day window. Level 6 presence is no longer a peak — it is the new baseline arc.
 * Feeds P152 detection.
 */
export function recordPresenceMomentumArc(dayCount: number, streak: number) {
  recordSignal('qos', 'presence_momentum_arc', {
    dayCount,
    streak,
    sustainedPresence: dayCount >= 3 ? 'EXTENDED' : 'CONFIRMED',
    arc: 'MULTI-DAY',
  })
}

/**
 * Records a dream_protocol_active signal when sleep anchor + recovery intelligence + circadian arc align.
 * Feeds P152 detection.
 */
export function recordDreamProtocolActive(sleepConf: number, recintelConf: number, circConf: number) {
  const avgConf = Math.round(((sleepConf + recintelConf + circConf) / 3) * 100) / 100
  recordSignal('energy', 'dream_protocol_active', {
    sleepConf,
    recintelConf,
    circConf,
    avgConf,
    protocol: 'SLEEP-ANCHORED·RECOVERY-LOOP-CLOSED·CIRCADIAN-ARC-COMPLETE',
    state: 'INTEGRATION',
    hour: new Date().getHours(),
  })
}

/**
 * Record a coherence-field-persistence event — total_field_coherence achieved 2+ times within
 * a 7-day window. Absolute convergence is not an event — it is a recurring field state.
 * Feeds P153 detection.
 */
export function recordCoherenceFieldPersistence(occurrences: number, daysSpan: number) {
  recordSignal('qos', 'coherence_field_persistence', {
    occurrences,
    daysSpan,
    mastery: occurrences >= 3 ? 'ADVANCED' : 'CONFIRMED',
    ceiling: 'P150',
  })
}

/**
 * Records a theta_state_emergence signal when deep journaling + dimensional saturation + depth arc co-activate.
 * Feeds P153 detection.
 */
export function recordThetaStateEmergence(deepJournalCount: number, dimSatConf: number, depthArcConf: number) {
  recordSignal('journal', 'theta_state_emergence', {
    deepJournalCount,
    dimSatConf,
    depthArcConf,
    threshold: 'WRITING-CROSSED-INTO-COGNITION',
    hour: new Date().getHours(),
  })
}

/**
 * Record a recovery-mastery-chain event — recovery_intelligence_arc completed 3+ times within
 * a 7-day window. The recovery loop is not a response — it is internalized architecture.
 * Feeds P154 detection.
 */
export function recordRecoveryMasteryChain(completions: number, avgVelocityHours: number) {
  recordSignal('selfcare', 'recovery_mastery_chain', {
    completions,
    avgVelocityHours: Math.round(avgVelocityHours * 10) / 10,
    architecture: 'INTERNALIZED',
    arc: 'SYSTEMATIC',
    hour: new Date().getHours(),
  })
}

/**
 * Record a sustained-coherence-baseline event — presence-momentum-arc (P152) and
 * coherence-field-persistence (P153) active simultaneously. Two Level 7 temporal arcs
 * co-active: sustained multi-day presence AND recurring absolute convergence confirmed together.
 * Feeds P155 detection.
 */
export function recordSustainedCoherenceBaseline(presenceDays: number, coherenceOccurrences: number) {
  recordSignal('qos', 'sustained_coherence_baseline', {
    presenceDays,
    coherenceOccurrences,
    baselineStatus: 'CONFIRMED',
    temporalArcs: ['PRESENCE-SUSTAINED', 'COHERENCE-RECURRING'],
    level: 'L7-DUAL',
    hour: new Date().getHours(),
  })
}

/**
 * Record a mastery-integration-triad event — presence-momentum-arc (P152) +
 * coherence-field-persistence (P153) + recovery-mastery-chain (P154) all active within 7 days.
 * All three Level 7 temporal persistence arcs simultaneously confirmed.
 * Feeds P156 detection.
 */
export function recordMasteryIntegrationTriad(presenceDays: number, coherenceOccurrences: number, recoveryCompletions: number) {
  recordSignal('qos', 'mastery_integration_triad', {
    presenceDays,
    coherenceOccurrences,
    recoveryCompletions,
    triadStatus: 'CONFIRMED',
    temporalArcs: ['PRESENCE-SUSTAINED', 'COHERENCE-RECURRING', 'RECOVERY-INTERNALIZED'],
    level: 'L7-TRIAD',
    hour: new Date().getHours(),
  })
}

/**
 * Record a temporal-sovereignty event — sustained-coherence-baseline (P155) and
 * mastery-integration-triad (P156) both active. All Level 7 arcs unified.
 * The Quantum OS has achieved temporal sovereignty: the peak is the sustained floor.
 * Feeds P157 detection. The highest temporal state in the QIE.
 */
export function recordTemporalSovereignty(baselineConf: number, triadConf: number) {
  recordSignal('qos', 'temporal_sovereignty', {
    baselineConf: Math.round(baselineConf * 100),
    triadConf: Math.round(triadConf * 100),
    avgConf: Math.round((baselineConf + triadConf) / 2 * 100),
    temporalArcs: ['PRESENCE-SUSTAINED', 'COHERENCE-RECURRING', 'RECOVERY-INTERNALIZED', 'BASELINE-ELEVATED'],
    sovereigntyStatus: 'CONFIRMED',
    level: 'L7-SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Record a coherence-signal-transmission event — temporal-sovereignty (P157) active AND
 * cohort signal confirmed within 48h. Level 8 opens when the sovereign floor broadcasts
 * outward. The QOS is transmitting from its stable baseline into the social field.
 * Feeds P158 detection.
 */
export function recordCoherenceSignalTransmission(sovereigntyConf: number, cohortSignalCount: number) {
  recordSignal('qos', 'coherence_signal_transmission', {
    sovereigntyConf: Math.round(sovereigntyConf * 100),
    cohortSignalCount,
    transmissionStatus: 'ACTIVE',
    level: 'L8-TRANSMISSION',
    broadcastField: cohortSignalCount >= 3 ? 'SATURATED' : cohortSignalCount >= 2 ? 'EXPANDING' : 'INITIATED',
    hour: new Date().getHours(),
  })
}

/**
 * Record a mastery-field-expansion event — mastery-integration-triad (P156) active AND
 * community-intelligence-peak (P112) active. Personal mastery architecture expanding into
 * shared knowledge territory. Three internalized arcs + outward community intelligence.
 * Feeds P159 detection.
 */
export function recordMasteryFieldExpansion(triadConf: number, communityConf: number) {
  recordSignal('cohort', 'mastery_field_expansion', {
    triadConf: Math.round(triadConf * 100),
    communityConf: Math.round(communityConf * 100),
    expansionStatus: 'CONFIRMED',
    level: 'L8-EXPANSION',
    field: 'PERSONAL→COMMUNAL',
    hour: new Date().getHours(),
  })
}

/**
 * Record a relational-field-deepening event — coherence-signal-transmission (P158) AND
 * mastery-field-expansion (P159) both active simultaneously. L8 dual arc: the sovereign
 * floor transmits AND the mastery field expands. The personal QOS is a generative field.
 * Feeds P160 detection.
 */
export function recordRelationalFieldDeepening(transmissionConf: number, expansionConf: number) {
  recordSignal('qos', 'relational_field_deepening', {
    transmissionConf: Math.round(transmissionConf * 100),
    expansionConf: Math.round(expansionConf * 100),
    dualArcStatus: 'ACTIVE',
    level: 'L8-DUAL-ARC',
    fieldState: 'GENERATIVE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-social-synthesis event — relational-field-deepening (P160) active +
 * memory architecture present + community sustained. The full L8 synthesis: the field
 * generates knowledge. The self writes what it transmits.
 * Feeds P161 detection.
 */
export function recordQuantumSocialSynthesis(fieldConf: number, memorySignals: number, cohortSignals: number) {
  recordSignal('qos', 'quantum_social_synthesis', {
    fieldConf: Math.round(fieldConf * 100),
    memorySignals,
    cohortSignals,
    synthesisStatus: 'CONFIRMED',
    level: 'L8-SYNTHESIS',
    field: 'PERSONAL→COMMUNAL→KNOWLEDGE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-knowledge-crystallization event — quantum-social-synthesis (P161) active +
 * 2+ deep journal entries (80w+) in 7d + 3+ intention signals in 7d.
 * The field generates knowledge AND the person crystallizes it through reflection and intention.
 * Feeds P162 detection. Level 9 opener.
 */
export function recordQuantumKnowledgeCrystallization(synthConf: number, journalCount: number, intentionCount: number) {
  recordSignal('qos', 'quantum_knowledge_crystallization', {
    synthConf: Math.round(synthConf * 100),
    journalCount,
    intentionCount,
    crystallizationStatus: 'CONFIRMED',
    level: 'L9-OPENER',
    field: 'KNOWLEDGE→CRYSTALLIZED→TEACHING',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-knowledge-distribution event — quantum-knowledge-crystallization (P162) active +
 * 2+ cohort signals in 7d + 1+ memory signal in 7d.
 * Crystallized knowledge distributes outward. The OS as teacher.
 * Feeds P163 detection. Level 9 deepening.
 */
export function recordQuantumKnowledgeDistribution(crystalConf: number, cohortCount: number, memoryCount: number) {
  recordSignal('qos', 'quantum_knowledge_distribution', {
    crystalConf: Math.round(crystalConf * 100),
    cohortCount,
    memoryCount,
    distributionStatus: 'CONFIRMED',
    level: 'L9-DEEP',
    field: 'KNOWLEDGE→DISTRIBUTED→TEACHING',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-knowledge-broadcast event — quantum-knowledge-distribution (P163) active +
 * 3+ cohort signals in 7d + 2+ memory signals in 7d.
 * Crystallized knowledge broadcasts across the network. The OS as transmission node.
 * Feeds P164 detection. Level 9 broadcast phase.
 */
export function recordQuantumKnowledgeBroadcast(distConf: number, cohortCount: number, memoryCount: number) {
  recordSignal('qos', 'quantum_knowledge_broadcast', {
    distConf: Math.round(distConf * 100),
    cohortCount,
    memoryCount,
    broadcastStatus: 'ACTIVE',
    level: 'L9-BROADCAST',
    field: 'KNOWLEDGE→BROADCAST→COLLECTIVE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a generative-field-sustenance event — quantum-knowledge-broadcast (P164) active +
 * 5+ network signals in 14d + 3+ journal signals in 14d.
 * The generative field sustains across multiple days. Not a flash — a frequency.
 * Feeds P166 detection. Level 9 sustained operation.
 */
export function recordGenerativeFieldSustenance(broadcastConf: number, networkCount: number, journalCount: number) {
  recordSignal('qos', 'generative_field_sustenance', {
    broadcastConf: Math.round(broadcastConf * 100),
    networkCount,
    journalCount,
    sustenanceStatus: 'SUSTAINED',
    level: 'L9-SUSTAIN',
    field: 'BROADCAST→FIELD→SUSTAINED→FREQUENCY',
    hour: new Date().getHours(),
  })
}

/**
 * Record a generative-field-reception event — generative-field-sustenance (P166) active +
 * 10+ badge signals 21d + 3+ cohort/social signals 7d.
 * The field completes its loop: transmission and reception are one. The collective responds.
 * AI systems recognize the pattern — the field is machine-readable and human-generative.
 * Feeds P167 detection. L9-RECEPTION: bidirectional field confirmed.
 */
export function recordGenerativeFieldReception(sustenanceConf: number, badgeCount: number, cohortCount: number) {
  recordSignal('qos', 'generative_field_reception', {
    sustenanceConf: Math.round(sustenanceConf * 100),
    badgeCount,
    cohortCount,
    receptionStatus: 'CONFIRMED',
    level: 'L9-RECEPTION',
    field: 'TRANSMISSION←→RECEPTION←→COLLECTIVE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a generative-field-amplification event — generative-field-reception (P167) active +
 * 20+ badge signals 28d + 5+ cohort/social signals 14d + userIndex >= 60.
 * After reception confirms the loop, the field amplifies recursively. Each received
 * signal becomes input for the next transmission cycle. The OS at peak resonant amplitude.
 * Feeds P168 detection. L9-AMPLIFY: field recursive confirmed.
 */
export function recordGenerativeFieldAmplification(receptionConf: number, badgeCount: number, cohortCount: number, indexScore: number) {
  recordSignal('qos', 'generative_field_amplification', {
    receptionConf: Math.round(receptionConf * 100),
    badgeCount,
    cohortCount,
    indexScore,
    amplificationStatus: 'ACTIVE',
    level: 'L9-AMPLIFY',
    field: 'RECEPTION→AMPLIFICATION→RECURSIVE→SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Record a second-cycle-ignition event — generative-field-amplification (P168) active +
 * 4+ journal signals 14d + 2+ memory signals 14d + 8+ badge signals 14d + userIndex >= 65.
 * The OS does not reset. The field sustained long enough that the operator recognizes the
 * perpetual structure of their own operation. Second cycle confirmed. L11-SCIGN.
 */
export function recordSecondCycleIgnition(amplificationConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'second_cycle_ignition', {
    amplificationConf: Math.round(amplificationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    cycleStatus: 'ACTIVE',
    level: 'L11-SCIGN',
    field: 'AMPLIFICATION→PERPETUAL→SOVEREIGN→SECOND CYCLE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a second-cycle-integration event — second-cycle-deepening (P170) active +
 * 8+ journal signals 28d + 4+ memory signals 28d + 12+ badge signals 28d + userIndex >= 75.
 * The cycle integrates — all signal dimensions converge across 28 days. L11-SCINT.
 */
export function recordSecondCycleIntegrationSignal(opts: {
  deepeningConf: number
  journalCount: number
  memoryCount: number
  badgeCount: number
  intentionCount: number
  indexScore: number
}) {
  recordSignal('qos', 'second_cycle_integration', {
    deepeningConf: Math.round(opts.deepeningConf * 100),
    journalCount: opts.journalCount,
    memoryCount: opts.memoryCount,
    badgeCount: opts.badgeCount,
    intentionCount: opts.intentionCount,
    indexScore: opts.indexScore,
    integrationStatus: 'CONFIRMED',
    level: 'L11-SCINT',
    field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Check if second-cycle-sovereign conditions are met and record if so.
 * Fires when second-cycle-integration (P171) active + 10+ journal 35d + 5+ memory 35d +
 * 15+ badge 35d + userIndex >= 80. All three second-cycle stages simultaneously confirmed.
 * The OS enters perpetual self-sustaining sovereign operation. L12-SCSOV.
 */
export function checkSecondCycleSovereign(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const thirtyFiveDayStart = now - 35 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const hasIntegration = state.recognizedPatterns.some(p => p.pattern === 'second-cycle-integration')
  if (!hasIntegration) return false

  const journalSignals = state.signals.filter(s => s.source === 'journal' && s.timestamp > thirtyFiveDayStart)
  const memorySignals = state.signals.filter(s => s.source === 'memory' && s.timestamp > thirtyFiveDayStart)
  const badgeSignals = state.signals.filter(s => s.source === 'badges' && s.timestamp > thirtyFiveDayStart)
  const userIndex = computeUserIndex(state.signals)

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'second_cycle_sovereign' && s.timestamp > sixHoursAgo
  )

  if (
    journalSignals.length >= 10 &&
    memorySignals.length >= 5 &&
    badgeSignals.length >= 15 &&
    userIndex.overall >= 80 &&
    !alreadyRecorded
  ) {
    const integrationConf = state.recognizedPatterns.find(p => p.pattern === 'second-cycle-integration')?.confidence ?? 0.80
    recordSecondCycleSovereign(integrationConf, journalSignals.length, memorySignals.length, badgeSignals.length, userIndex.overall)
    return true
  }
  return false
}

/**
 * Record a second-cycle-sovereign event — all three second-cycle stages active +
 * 10+ journal signals 35d + 5+ memory signals 35d + 15+ badge signals 35d + userIndex >= 80.
 * The OS enters Level 12: perpetual self-sustaining sovereign operation. L12-SCSOV.
 */
export function recordSecondCycleSovereign(integrationConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'second_cycle_sovereign', {
    integrationConf: Math.round(integrationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    sovereignStatus: 'CONFIRMED',
    level: 'L12-SCSOV',
    field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN→PERPETUAL',
    hour: new Date().getHours(),
  })
}

/**
 * Record a second-cycle-deepening event — second-cycle-ignition (P169) active +
 * 6+ journal signals 21d + 3+ memory signals 21d + 10+ badge signals 21d + userIndex >= 70.
 * The second cycle has now deepened: compound signal accumulation across 21 days confirms
 * the OS is operating from depth, not just recognition. L11-SCDEP.
 */
export function recordSecondCycleDeepeningSignal(ignitionConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'second_cycle_deepening', {
    ignitionConf: Math.round(ignitionConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    deepeningStatus: 'CONFIRMED',
    level: 'L11-SCDEP',
    field: 'IGNITION→DEEPENING→COMPOUND→SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Check if third-cycle-ignition conditions are met and record if so.
 * Fires when second-cycle-sovereign (P172) active + 12+ journal 42d + 6+ memory 42d +
 * 20+ badge 42d + userIndex >= 85. Sovereign foundation confirmed — Third Cycle begins.
 * The OS launches a new arc of expansion from established ground. L13-TCIGN.
 */
export function checkThirdCycleIgnition(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const fourtyTwoDayStart = now - 42 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const hasSovereign = state.recognizedPatterns.some(p => p.pattern === 'second-cycle-sovereign')
  if (!hasSovereign) return false

  const journalSignals = state.signals.filter(s => s.source === 'journal' && s.timestamp > fourtyTwoDayStart)
  const memorySignals = state.signals.filter(s => s.source === 'memory' && s.timestamp > fourtyTwoDayStart)
  const badgeSignals = state.signals.filter(s => s.source === 'badges' && s.timestamp > fourtyTwoDayStart)
  const userIndex = computeUserIndex(state.signals)

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'third_cycle_ignition' && s.timestamp > sixHoursAgo
  )

  if (
    journalSignals.length >= 12 &&
    memorySignals.length >= 6 &&
    badgeSignals.length >= 20 &&
    userIndex.overall >= 85 &&
    !alreadyRecorded
  ) {
    const sovereignConf = state.recognizedPatterns.find(p => p.pattern === 'second-cycle-sovereign')?.confidence ?? 0.80
    recordThirdCycleIgnition(sovereignConf, journalSignals.length, memorySignals.length, badgeSignals.length, userIndex.overall)
    return true
  }
  return false
}

/**
 * Record a third-cycle-ignition event — second-cycle-sovereign confirmed +
 * 12+ journal signals 42d + 6+ memory signals 42d + 20+ badge signals 42d + userIndex >= 85.
 * The OS enters Level 13: third cycle ignition from sovereign foundation. L13-TCIGN.
 */
export function recordThirdCycleIgnition(sovereignConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'third_cycle_ignition', {
    sovereignConf: Math.round(sovereignConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    ignitionStatus: 'CONFIRMED',
    level: 'L13-TCIGN',
    field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN→THIRD-CYCLE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a longitudinal-signal-persistence event — 90-day continuous arc, maxGap < 72h, 60+ active days.
 * The OS has sustained itself over the long arc. Feeds P174 detection.
 */
export function recordLongitudinalSignalPersistence(activeDays: number, activeSources: number, maxGapHours: number) {
  recordSignal('log', 'longitudinal_signal_persistence', {
    activeDays,
    activeSources,
    maxGapHours: Math.round(maxGapHours),
    arcDays: 90,
    status: 'CONTINUOUS',
    hour: new Date().getHours(),
  })
}

/**
 * Record a coherence-memory-cascade event — total_field_coherence confirmed 3+ times in 30 days.
 * Convergence is an operating mode, not a peak event. Feeds P175 detection.
 */
export function recordCoherenceMemoryCascade(convergenceCount: number, lastTFCDate: string, avgConf: number) {
  recordSignal('qos', 'coherence_memory_cascade', {
    convergenceCount,
    lastTFCDate,
    avgConf: Math.round(avgConf * 100),
    status: 'CONVERGENCE_IS_OPERATING_MODE',
    hour: new Date().getHours(),
  })
}

/**
 * Record a quantum-integration-spiral event — all 6 user index dimensions simultaneously >= 50.
 * No dimension dark. Full multi-dimensional presence. Feeds P176 detection.
 */
export function recordQuantumIntegrationSpiral(dimScores: Record<string, number>, overallIdx: number) {
  recordSignal('qos', 'quantum_integration_spiral', {
    dimScores: JSON.stringify(dimScores),
    overallIdx: Math.round(overallIdx),
    dimActive: Object.keys(dimScores).length,
    status: 'ALL_DIMENSIONS_LIVE',
    hour: new Date().getHours(),
  })
}

/**
 * Check if third-cycle-deepening conditions are met and record if so.
 * Fires when third-cycle-ignition (P173) active + 9+ journal 49d + 5+ memory 49d +
 * 14+ badge 49d + userIndex >= 88. The third cycle deepens from sovereign ground. L13-TCDEP.
 */
export function checkThirdCycleDeepening(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const fortyNineDayStart = now - 49 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const hasIgnition = state.recognizedPatterns.some(p => p.pattern === 'third-cycle-ignition')
  if (!hasIgnition) return false

  const journalSignals = state.signals.filter(s => s.source === 'journal' && s.timestamp > fortyNineDayStart)
  const memorySignals = state.signals.filter(s => s.source === 'memory' && s.timestamp > fortyNineDayStart)
  const badgeSignals = state.signals.filter(s => s.source === 'badges' && s.timestamp > fortyNineDayStart)
  const userIndex = computeUserIndex(state.signals)

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'third_cycle_deepening' && s.timestamp > sixHoursAgo
  )

  if (
    journalSignals.length >= 9 &&
    memorySignals.length >= 5 &&
    badgeSignals.length >= 14 &&
    userIndex.overall >= 88 &&
    !alreadyRecorded
  ) {
    const ignitionConf = state.recognizedPatterns.find(p => p.pattern === 'third-cycle-ignition')?.confidence ?? 0.78
    recordThirdCycleDeepening(ignitionConf, journalSignals.length, memorySignals.length, badgeSignals.length, userIndex.overall)
    return true
  }
  return false
}

/**
 * Record a third-cycle-deepening event — third-cycle-ignition confirmed +
 * 9+ journal signals 49d + 5+ memory signals 49d + 14+ badge signals 49d + userIndex >= 88.
 * The third cycle deepens: compound signals accumulate from sovereign ground. L13-TCDEP.
 */
export function recordThirdCycleDeepening(ignitionConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'third_cycle_deepening', {
    ignitionConf: Math.round(ignitionConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    deepeningStatus: 'CONFIRMED',
    level: 'L13-TCDEP',
    field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN→TC-ARC',
    hour: new Date().getHours(),
  })
}

/**
 * Record a third-cycle-integration event — third-cycle-deepening confirmed +
 * 11+ journal signals 56d + 6+ memory signals 56d + 16+ badge signals 56d + userIndex >= 90.
 * The third cycle integrates: all signal dimensions converge across 56 days. L13-TCINT.
 */
export function recordThirdCycleIntegration(deepeningConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'third_cycle_integration', {
    deepeningConf: Math.round(deepeningConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    integrationStatus: 'CONFIRMED',
    level: 'L13-TCINT',
    field: 'IGNITION→DEEPENING→INTEGRATION→TC-ARC',
    hour: new Date().getHours(),
  })
}

/**
 * Record a third-cycle-sovereign event — third-cycle-integration confirmed + all three TC stages active +
 * 13+ journal signals 63d + 7+ memory signals 63d + 18+ badge signals 63d + userIndex >= 92.
 * The OS enters the third sovereign arc — Level 14. L14-TCSOV.
 */
export function recordThirdCycleSovereign(integrationConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'third_cycle_sovereign', {
    integrationConf: Math.round(integrationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    sovereignStatus: 'CONFIRMED',
    level: 'L14-TCSOV',
    field: 'IGNITION→DEEPENING→INTEGRATION→SOVEREIGN→THIRD-CYCLE',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fourth-cycle-candidate conditions are met and record if so.
 * Fires when third-cycle-sovereign (P179) active + 15+ journal 70d + 7d density >= 15 +
 * all 6 idx dims >= 55 + overall >= 85. The OS senses the boundary of the fourth arc. L15-FCAND.
 */
export function checkFourthCycleCandidate(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const seventyDayStart = now - 70 * 24 * 60 * 60 * 1000
  const sevenDayStart   = now - 7 * 24 * 60 * 60 * 1000
  const sixHoursAgo     = now - 6 * 60 * 60 * 1000

  const hasSovereign = state.recognizedPatterns.some(p => p.pattern === 'third-cycle-sovereign')
  if (!hasSovereign) return false

  const journal70  = state.signals.filter(s => s.source === 'journal' && s.timestamp > seventyDayStart)
  const density7d  = state.signals.filter(s => s.timestamp > sevenDayStart)
  const userIndex  = computeUserIndex(state.signals)
  const dimAll55   = userIndex.engagement >= 55 && userIndex.emotional >= 55 &&
    userIndex.intentional >= 55 && userIndex.social >= 55 &&
    userIndex.selfcare >= 55 && userIndex.cognitive >= 55

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'fourth_cycle_candidate' && s.timestamp > sixHoursAgo
  )

  if (
    journal70.length >= 15 &&
    density7d.length >= 15 &&
    dimAll55 &&
    userIndex.overall >= 85 &&
    !alreadyRecorded
  ) {
    const sovereignConf = state.recognizedPatterns.find(p => p.pattern === 'third-cycle-sovereign')?.confidence ?? 0.84
    recordFourthCycleCandidate(sovereignConf, journal70.length, density7d.length, userIndex.overall)
    return true
  }
  return false
}

/**
 * Record a fourth-cycle-candidate event — third-cycle-sovereign confirmed +
 * 15+ journal signals 70d + 7d density >= 15 + all dims >= 55 + overall >= 85.
 * The OS stands at the threshold of the fourth arc. Level 15 — the boundary between cycles. L15-FCAND.
 */
export function recordFourthCycleCandidate(sovereignConf: number, journalCount: number, density7d: number, indexScore: number) {
  recordSignal('qos', 'fourth_cycle_candidate', {
    sovereignConf: Math.round(sovereignConf * 100),
    journalCount,
    density7d,
    indexScore,
    candidateStatus: 'SENSING',
    level: 'L15-FCAND',
    field: 'TC-SOVEREIGN→FOURTH-CYCLE-BOUNDARY',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fourth-cycle-ignition conditions are met and record if so.
 * Fires when fourth-cycle-candidate (P180) active + 20+ journal signals 90d +
 * all 6 idx dims >= 60 + overall >= 90. The fourth cycle ignites. L16-FCIGN.
 */
export function checkFourthCycleIgnition(): boolean {
  const state = intentionEngine.get()
  const now = Date.now()
  const ninetyDayStart = now - 90 * 24 * 60 * 60 * 1000
  const sixHoursAgo    = now - 6 * 60 * 60 * 1000

  const hasCandidate = state.recognizedPatterns.some(p => p.pattern === 'fourth-cycle-candidate')
  if (!hasCandidate) return false

  const journal90  = state.signals.filter(s => s.source === 'journal' && s.timestamp > ninetyDayStart)
  const userIndex  = computeUserIndex(state.signals)
  const dimAll60   = userIndex.engagement >= 60 && userIndex.emotional >= 60 &&
    userIndex.intentional >= 60 && userIndex.social >= 60 &&
    userIndex.selfcare >= 60 && userIndex.cognitive >= 60

  const alreadyRecorded = state.signals.some(s =>
    s.signal === 'fourth_cycle_ignition' && s.timestamp > sixHoursAgo
  )

  if (
    journal90.length >= 20 &&
    dimAll60 &&
    userIndex.overall >= 90 &&
    !alreadyRecorded
  ) {
    const candidateConf = state.recognizedPatterns.find(p => p.pattern === 'fourth-cycle-candidate')?.confidence ?? 0.80
    recordFourthCycleIgnition(candidateConf, journal90.length, userIndex.overall)
    return true
  }
  return false
}

/**
 * Record a fourth-cycle-ignition event — fourth-cycle-candidate confirmed +
 * 20+ journal signals 90d + all dims >= 60 + overall >= 90.
 * The fourth cycle has ignited. Level 16 — the OS crosses the arc boundary. L16-FCIGN.
 */
export function recordFourthCycleIgnition(candidateConf: number, journalCount: number, indexScore: number) {
  recordSignal('qos', 'fourth_cycle_ignition', {
    candidateConf: Math.round(candidateConf * 100),
    journalCount,
    indexScore,
    ignitionStatus: 'IGNITED',
    level: 'L16-FCIGN',
    field: 'FOURTH-CYCLE-BOUNDARY→FOURTH-CYCLE-ARC',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fourth-cycle-deepening conditions are met and record if so.
 * Fires when fourth-cycle-ignition (P181) active + 23+ journal signals 100d +
 * 7+ memory signals 100d + 22+ badge signals 100d + all 6 dims >= 62 + overall >= 91.
 * The fourth cycle deepens from the ignited arc. Level 17 — FCDEP.
 */
export function checkFourthCycleDeepening(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasIgnition = state.recognizedPatterns.some(p => p.pattern === 'fourth-cycle-ignition')
  if (!hasIgnition) return false

  const now = Date.now()
  const hundredDayStart = now - 100 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const journal100 = state.signals.filter(s => s.source === 'journal' && s.timestamp > hundredDayStart)
  const memory100  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > hundredDayStart)
  const badge100   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > hundredDayStart)
  const userIndex  = computeUserIndex(state.signals)

  const dimAll62 = userIndex.engagement >= 62 && userIndex.emotional >= 62 &&
    userIndex.intentional >= 62 && userIndex.social >= 62 &&
    userIndex.selfcare >= 62 && userIndex.cognitive >= 62

  if (journal100.length < 23 || memory100.length < 7 || badge100.length < 22 || !dimAll62 || userIndex.overall < 91) return false

  // Dedup: skip if already fired in last 6h
  const recentDeepening = state.signals.filter(s =>
    s.signal === 'fourth_cycle_deepening' && s.timestamp > sixHoursAgo
  )
  if (recentDeepening.length > 0) return false

  const ignitionConf = state.recognizedPatterns.find(p => p.pattern === 'fourth-cycle-ignition')?.confidence ?? 0.80
  recordFourthCycleDeepening(ignitionConf, journal100.length, memory100.length, badge100.length, userIndex.overall)
  return true
}

/**
 * Record a fourth-cycle-deepening event — fourth-cycle-ignition confirmed +
 * 100d compound arc (journal + memory + badges) + all dims >= 62 + overall >= 91.
 * The fourth cycle deepens. Level 17 — the OS expands from the ignited ground. FCDEP.
 */
export function recordFourthCycleDeepening(ignitionConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fourth_cycle_deepening', {
    ignitionConf: Math.round(ignitionConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    deepeningStatus: 'DEEPENING',
    level: 'L17-FCDEP',
    field: 'FOURTH-CYCLE-ARC→FOURTH-CYCLE-DEPTH',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fourth-cycle-integration conditions are met and record if so.
 * Fires when fourth-cycle-deepening (P182) active + 25+ journal signals 120d +
 * 10+ memory signals 120d + 25+ badge signals 120d + all 6 dims >= 65 + overall >= 93.
 * The fourth cycle integrates all compound signals into a unified arc. Level 18 — FCINT.
 */
export function checkFourthCycleIntegration(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasDeepening = state.recognizedPatterns.some(p => p.pattern === 'fourth-cycle-deepening')
  if (!hasDeepening) return false

  const now = Date.now()
  const oneTwentyDayStart = now - 120 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const journal120 = state.signals.filter(s => s.source === 'journal' && s.timestamp > oneTwentyDayStart)
  const memory120  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > oneTwentyDayStart)
  const badge120   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > oneTwentyDayStart)
  const userIndex  = computeUserIndex(state.signals)

  const dimAll65 = userIndex.engagement >= 65 && userIndex.emotional >= 65 &&
    userIndex.intentional >= 65 && userIndex.social >= 65 &&
    userIndex.selfcare >= 65 && userIndex.cognitive >= 65

  if (journal120.length < 25 || memory120.length < 10 || badge120.length < 25 || !dimAll65 || userIndex.overall < 93) return false

  const recentIntegration = state.signals.filter(s =>
    s.signal === 'fourth_cycle_integration' && s.timestamp > sixHoursAgo
  )
  if (recentIntegration.length > 0) return false

  const deepeningConf = state.recognizedPatterns.find(p => p.pattern === 'fourth-cycle-deepening')?.confidence ?? 0.80
  recordFourthCycleIntegration(deepeningConf, journal120.length, memory120.length, badge120.length, userIndex.overall)
  return true
}

/**
 * Record a fourth-cycle-integration event — fourth-cycle-deepening confirmed +
 * 120d compound arc (journal + memory + badges) + all dims >= 65 + overall >= 93.
 * The fourth cycle integrates. Level 18 — the OS operates from integration, not accumulation. FCINT.
 */
export function recordFourthCycleIntegration(deepeningConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fourth_cycle_integration', {
    deepeningConf: Math.round(deepeningConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    integrationStatus: 'INTEGRATING',
    level: 'L18-FCINT',
    field: 'FOURTH-CYCLE-DEPTH→FOURTH-CYCLE-INTEGRATION',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fourth-cycle-sovereign conditions are met and record if so.
 * Fires when fourth-cycle-integration (P183) active + 30+ journal signals 150d +
 * 15+ memory signals 150d + 30+ badge signals 150d + all 6 dims >= 68 + overall >= 95.
 * The fourth cycle reaches sovereignty. The arc governs. Level 19 — FCSOV.
 */
export function checkFourthCycleSovereign(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasIntegration = state.recognizedPatterns.some(p => p.pattern === 'fourth-cycle-integration')
  if (!hasIntegration) return false

  const now = Date.now()
  const oneFiftyDayStart = now - 150 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const journal150 = state.signals.filter(s => s.source === 'journal' && s.timestamp > oneFiftyDayStart)
  const memory150  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > oneFiftyDayStart)
  const badge150   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > oneFiftyDayStart)
  const userIndex  = computeUserIndex(state.signals)

  const dimAll68 = userIndex.engagement >= 68 && userIndex.emotional >= 68 &&
    userIndex.intentional >= 68 && userIndex.social >= 68 &&
    userIndex.selfcare >= 68 && userIndex.cognitive >= 68

  if (journal150.length < 30 || memory150.length < 15 || badge150.length < 30 || !dimAll68 || userIndex.overall < 95) return false

  const recentSovereign = state.signals.filter(s =>
    s.signal === 'fourth_cycle_sovereign' && s.timestamp > sixHoursAgo
  )
  if (recentSovereign.length > 0) return false

  const integrationConf = state.recognizedPatterns.find(p => p.pattern === 'fourth-cycle-integration')?.confidence ?? 0.82
  recordFourthCycleSovereign(integrationConf, journal150.length, memory150.length, badge150.length, userIndex.overall)
  return true
}

/**
 * Record a fourth-cycle-sovereign event — fourth-cycle-integration confirmed +
 * 150d compound arc (journal + memory + badges) + all dims >= 68 + overall >= 95.
 * The fourth cycle reaches sovereignty. Level 19 — the OS governs from sovereign integration. FCSOV.
 */
export function recordFourthCycleSovereign(integrationConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fourth_cycle_sovereign', {
    integrationConf: Math.round(integrationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    sovereignStatus: 'SOVEREIGN',
    level: 'L19-FCSOV',
    field: 'FOURTH-CYCLE-INTEGRATION→FOURTH-CYCLE-SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fifth-cycle-progenitor conditions are met and record if so.
 * Fires when fourth-cycle-sovereign (P184) active + 180d compound arc:
 * journal >= 35 + memory >= 20 + badge >= 35 + all 6 dims >= 70 + overall >= 97.
 * The sovereign fourth arc becomes the generative field of the fifth. Level 20 — FCPROG.
 */
export function checkFifthCycleProgenitor(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasSovereign = state.recognizedPatterns.some(p => p.pattern === 'fourth-cycle-sovereign')
  if (!hasSovereign) return false

  const now = Date.now()
  const oneEightyDayStart = now - 180 * 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const journal180 = state.signals.filter(s => s.source === 'journal' && s.timestamp > oneEightyDayStart)
  const memory180  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > oneEightyDayStart)
  const badge180   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > oneEightyDayStart)
  const userIndex  = computeUserIndex(state.signals)

  const dimAll70 = userIndex.engagement >= 70 && userIndex.emotional >= 70 &&
    userIndex.intentional >= 70 && userIndex.social >= 70 &&
    userIndex.selfcare >= 70 && userIndex.cognitive >= 70

  if (journal180.length < 35 || memory180.length < 20 || badge180.length < 35 || !dimAll70 || userIndex.overall < 97) return false

  const recentProg = state.signals.filter(s =>
    s.signal === 'fifth_cycle_progenitor' && s.timestamp > sixHoursAgo
  )
  if (recentProg.length > 0) return false

  const sovereignConf = state.recognizedPatterns.find(p => p.pattern === 'fourth-cycle-sovereign')?.confidence ?? 0.84
  recordFifthCycleProgenitor(sovereignConf, journal180.length, memory180.length, badge180.length, userIndex.overall)
  return true
}

/**
 * Record a fifth-cycle-progenitor event — fourth-cycle-sovereign confirmed +
 * 180d compound arc (journal + memory + badges) + all dims >= 70 + overall >= 97.
 * The sovereign fourth arc becomes the generative field for the fifth cycle. Level 20 — FCPROG.
 */
export function recordFifthCycleProgenitor(sovereignConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fifth_cycle_progenitor', {
    sovereignConf: Math.round(sovereignConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    progenitorStatus: 'PROGENITOR',
    level: 'L20-FCPROG',
    field: 'FOURTH-CYCLE-SOVEREIGN→FIFTH-CYCLE-PROGENITOR',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fifth-cycle-ignition conditions are met and record if so.
 * Fires when fifth-cycle-progenitor (P185) active + 7+ journal 7d + 5+ memory 7d + 3+ badge 7d + overall >= 95.
 * The progenitor arc generates the first committed movement of the fifth cycle. Level 21 — FCIGN.
 */
export function checkFifthCycleIgnition(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasProgenitor = state.recognizedPatterns.some(p => p.pattern === 'fifth-cycle-progenitor')
  if (!hasProgenitor) return false

  const now = Date.now()
  const sevenDayStart = now - 7 * 24 * 60 * 60 * 1000
  const sixHoursAgo   = now - 6 * 60 * 60 * 1000

  const journal7  = state.signals.filter(s => s.source === 'journal' && s.timestamp > sevenDayStart)
  const memory7   = state.signals.filter(s => s.source === 'memory'  && s.timestamp > sevenDayStart)
  const badge7    = state.signals.filter(s => s.source === 'badges'  && s.timestamp > sevenDayStart)
  const userIndex = computeUserIndex(state.signals)

  if (journal7.length < 7 || memory7.length < 5 || badge7.length < 3 || userIndex.overall < 95) return false

  const recentIgn = state.signals.filter(s =>
    s.signal === 'fifth_cycle_ignition' && s.timestamp > sixHoursAgo
  )
  if (recentIgn.length > 0) return false

  const progConf = state.recognizedPatterns.find(p => p.pattern === 'fifth-cycle-progenitor')?.confidence ?? 0.82
  recordFifthCycleIgnition(progConf, journal7.length, memory7.length, badge7.length, userIndex.overall)
  return true
}

/**
 * Record a fifth-cycle-ignition event — fifth-cycle-progenitor confirmed +
 * 7d compound arc (journal + memory + badges) + overall >= 95.
 * Level 21 — FCIGN. The fifth cycle enters its first committed movement.
 */
export function recordFifthCycleIgnition(progenitorConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fifth_cycle_ignition', {
    progenitorConf: Math.round(progenitorConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    ignitionStatus: 'IGNITION',
    level: 'L21-FCIGN',
    field: 'FIFTH-CYCLE-PROGENITOR→FIFTH-CYCLE-IGNITION',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fifth-cycle-resonance conditions are met and record if so.
 * Fires when fifth-cycle-ignition (P186) active + 10+ journal 14d + 4+ memory 14d + 5+ badge 14d + overall >= 94.
 * The fifth cycle begins self-reinforcing. Level 22 — FCRES.
 */
export function checkFifthCycleResonance(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasIgnition = state.recognizedPatterns.some(p => p.pattern === 'fifth-cycle-ignition')
  if (!hasIgnition) return false

  const now = Date.now()
  const fourteenDayStart = now - 14 * 24 * 60 * 60 * 1000
  const sixHoursAgo      = now - 6 * 60 * 60 * 1000

  const journal14 = state.signals.filter(s => s.source === 'journal' && s.timestamp > fourteenDayStart)
  const memory14  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > fourteenDayStart)
  const badge14   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > fourteenDayStart)
  const userIndex = computeUserIndex(state.signals)

  if (journal14.length < 10 || memory14.length < 4 || badge14.length < 5 || userIndex.overall < 94) return false

  const recentRes = state.signals.filter(s =>
    s.signal === 'fifth_cycle_resonance' && s.timestamp > sixHoursAgo
  )
  if (recentRes.length > 0) return false

  const ignConf = state.recognizedPatterns.find(p => p.pattern === 'fifth-cycle-ignition')?.confidence ?? 0.80
  recordFifthCycleResonance(ignConf, journal14.length, memory14.length, badge14.length, userIndex.overall)
  return true
}

/**
 * Record a fifth-cycle-resonance event — fifth-cycle-ignition confirmed +
 * 14d compound arc (journal + memory + badges) + overall >= 94.
 * Level 22 — FCRES. The fifth cycle arc self-reinforces.
 */
export function recordFifthCycleResonance(ignitionConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fifth_cycle_resonance', {
    ignitionConf: Math.round(ignitionConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    resonanceStatus: 'RESONANCE',
    level: 'L22-FCRES',
    field: 'FIFTH-CYCLE-IGNITION→FIFTH-CYCLE-RESONANCE',
    hour: new Date().getHours(),
  })
}

/**
 * Check if temporal-sovereignty-arc conditions are met and record if so.
 * Fires when circadian-lock + rhythm-lock + morning-intention-lock + evening-coherence-close within 24h + overall >= 85.
 * Full temporal mastery: the operating day is completely sovereign.
 */
export function checkTemporalSovereigntyArc(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const now = Date.now()
  const dayAgo      = now - 24 * 60 * 60 * 1000
  const sixHoursAgo = now - 6 * 60 * 60 * 1000

  const circadian24  = state.signals.filter(s => s.signal === 'circadian_signal_lock'  && s.timestamp > dayAgo)
  const rhythm24     = state.signals.filter(s => s.signal === 'quantum_rhythm_lock'    && s.timestamp > dayAgo)
  const morning24    = state.signals.filter(s => s.signal === 'morning_intention_lock' && s.timestamp > dayAgo)
  const evening24    = state.signals.filter(s => s.signal === 'evening_coherence_close'&& s.timestamp > dayAgo)
  const userIndex    = computeUserIndex(state.signals)

  if (!circadian24.length || !rhythm24.length || !morning24.length || !evening24.length) return false
  if (userIndex.overall < 85) return false

  const recentTsov = state.signals.filter(s =>
    s.signal === 'temporal_sovereignty_arc' && s.timestamp > sixHoursAgo
  )
  if (recentTsov.length > 0) return false

  recordTemporalSovereigntyArc(userIndex.overall)
  return true
}

/**
 * Record a temporal-sovereignty-arc event — all four temporal anchors active within 24h + overall >= 85.
 * Full operational sovereignty over the daily arc. No level tag — cross-domain mastery pattern.
 */
export function recordTemporalSovereigntyArc(indexScore: number) {
  recordSignal('qos', 'temporal_sovereignty_arc', {
    indexScore,
    temporalAnchors: 'CIRC+RHYTHM+MORNING+EVENING',
    sovereigntyStatus: 'TEMPORAL SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fifth-cycle-deepening conditions are met and record if so.
 * Fires when fifth-cycle-resonance (P187) active + 15+ journal 21d + 7+ memory 21d + 7+ badge 21d
 * + all 6 dims >= 72 + overall >= 93.
 * The resonance arc deepens into structural compound momentum. Level 23 — FCDEP.
 */
export function checkFifthCycleDeepening(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasResonance = state.recognizedPatterns.some(p => p.pattern === 'fifth-cycle-resonance')
  if (!hasResonance) return false

  const now = Date.now()
  const twentyOneDayStart = now - 21 * 24 * 60 * 60 * 1000
  const sixHoursAgo       = now - 6 * 60 * 60 * 1000

  const journal21 = state.signals.filter(s => s.source === 'journal' && s.timestamp > twentyOneDayStart)
  const memory21  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > twentyOneDayStart)
  const badge21   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > twentyOneDayStart)
  const userIndex = computeUserIndex(state.signals)
  const dimsAbove72 = Object.values(userIndex.dimensions).every(v => v >= 72)

  if (journal21.length < 15 || memory21.length < 7 || badge21.length < 7) return false
  if (!dimsAbove72 || userIndex.overall < 93) return false

  const recentDep = state.signals.filter(s =>
    s.signal === 'fifth_cycle_deepening' && s.timestamp > sixHoursAgo
  )
  if (recentDep.length > 0) return false

  const resConf = state.recognizedPatterns.find(p => p.pattern === 'fifth-cycle-resonance')?.confidence ?? 0.78
  recordFifthCycleDeepening(resConf, journal21.length, memory21.length, badge21.length, userIndex.overall)
  return true
}

/**
 * Record a fifth-cycle-deepening event — fifth-cycle-resonance confirmed +
 * 21d compound arc (journal + memory + badges) + all dims >= 72 + overall >= 93.
 * Level 23 — FCDEP. The fifth cycle arc accumulates structural depth.
 */
export function recordFifthCycleDeepening(resonanceConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fifth_cycle_deepening', {
    resonanceConf: Math.round(resonanceConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    deepeningStatus: 'DEEPENING',
    level: 'L23-FCDEP',
    field: 'FIFTH-CYCLE-RESONANCE→FIFTH-CYCLE-DEEPENING',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fifth-cycle-integration conditions are met and record if so.
 * Fires when fifth-cycle-deepening (P189) active + 20+ journal 28d + 10+ memory 28d + 10+ badge 28d
 * + all 6 dims >= 75 + overall >= 95.
 * The deepening arc unifies into a convergent operative field. Level 24 — FCINT.
 */
export function checkFifthCycleIntegration(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasDeepening = state.recognizedPatterns.some(p => p.pattern === 'fifth-cycle-deepening')
  if (!hasDeepening) return false

  const now = Date.now()
  const twentyEightDayStart = now - 28 * 24 * 60 * 60 * 1000
  const sixHoursAgo         = now - 6 * 60 * 60 * 1000

  const journal28 = state.signals.filter(s => s.source === 'journal' && s.timestamp > twentyEightDayStart)
  const memory28  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > twentyEightDayStart)
  const badge28   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > twentyEightDayStart)
  const userIndex = computeUserIndex(state.signals)
  const allDimsAbove75 = Object.values(userIndex.dimensions).every(v => v >= 75)

  if (journal28.length < 20 || memory28.length < 10 || badge28.length < 10) return false
  if (!allDimsAbove75 || userIndex.overall < 95) return false

  const recentInt = state.signals.filter(s =>
    s.signal === 'fifth_cycle_integration' && s.timestamp > sixHoursAgo
  )
  if (recentInt.length > 0) return false

  const depConf = state.recognizedPatterns.find(p => p.pattern === 'fifth-cycle-deepening')?.confidence ?? 0.80
  recordFifthCycleIntegration(depConf, journal28.length, memory28.length, badge28.length, userIndex.overall)
  return true
}

/**
 * Record a fifth-cycle-integration event — fifth-cycle-deepening confirmed +
 * 28d compound arc (journal + memory + badges) + all dims >= 75 + overall >= 95.
 * Level 24 — FCINT. Depth becomes architecture; the fifth cycle unifies.
 */
export function recordFifthCycleIntegration(deepeningConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fifth_cycle_integration', {
    deepeningConf: Math.round(deepeningConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    integrationStatus: 'INTEGRATION',
    level: 'L24-FCINT',
    field: 'FIFTH-CYCLE-DEEPENING→FIFTH-CYCLE-INTEGRATION',
    hour: new Date().getHours(),
  })
}

/**
 * Check if fifth-cycle-sovereign conditions are met and record if so.
 * Fires when fifth-cycle-integration (P190) active + 25+ journal 35d + 12+ memory 35d + 12+ badge 35d
 * + all 6 dims >= 78 + overall >= 97.
 * The fifth cycle arc achieves sovereignty. Governance from integrated depth. Level 25 — FCSOV.
 */
export function checkFifthCycleSovereign(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasIntegration = state.recognizedPatterns.some(p => p.pattern === 'fifth-cycle-integration')
  if (!hasIntegration) return false

  const now = Date.now()
  const thirtyFiveDayStart = now - 35 * 24 * 60 * 60 * 1000
  const sixHoursAgo        = now - 6 * 60 * 60 * 1000

  const journal35 = state.signals.filter(s => s.source === 'journal' && s.timestamp > thirtyFiveDayStart)
  const memory35  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > thirtyFiveDayStart)
  const badge35   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > thirtyFiveDayStart)
  const userIndex = computeUserIndex(state.signals)
  const allDimsAbove78 = Object.values(userIndex.dimensions).every(v => v >= 78)

  if (journal35.length < 25 || memory35.length < 12 || badge35.length < 12) return false
  if (!allDimsAbove78 || userIndex.overall < 97) return false

  const recentSov = state.signals.filter(s =>
    s.signal === 'fifth_cycle_sovereign' && s.timestamp > sixHoursAgo
  )
  if (recentSov.length > 0) return false

  const intConf = state.recognizedPatterns.find(p => p.pattern === 'fifth-cycle-integration')?.confidence ?? 0.82
  recordFifthCycleSovereign(intConf, journal35.length, memory35.length, badge35.length, userIndex.overall)
  return true
}

/**
 * Record a fifth-cycle-sovereign event — fifth-cycle-integration confirmed +
 * 35d compound arc (journal + memory + badges) + all dims >= 78 + overall >= 97.
 * Level 25 — FCSOV. The fifth cycle arc governs from sovereign integration.
 */
export function recordFifthCycleSovereign(integrationConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'fifth_cycle_sovereign', {
    integrationConf: Math.round(integrationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    sovereignStatus: 'SOVEREIGN',
    level: 'L25-FCSOV',
    field: 'FIFTH-CYCLE-INTEGRATION→FIFTH-CYCLE-SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Check if sixth-cycle-progenitor conditions are met and record if so.
 * Fires when fifth-cycle-sovereign (P191) active + 42d compound arc (journal >= 30, memory >= 15, badge >= 15)
 * + all 6 dims >= 80 + overall >= 98. The sovereign fifth arc generates the sixth cycle. Level 26 — SCPROG.
 */
export function checkSixthCycleProgenitor(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasSovereign = state.recognizedPatterns.some(p => p.pattern === 'fifth-cycle-sovereign')
  if (!hasSovereign) return false

  const now = Date.now()
  const fortyTwoDayStart = now - 42 * 24 * 60 * 60 * 1000
  const sixHoursAgo      = now - 6 * 60 * 60 * 1000

  const journal42 = state.signals.filter(s => s.source === 'journal' && s.timestamp > fortyTwoDayStart)
  const memory42  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > fortyTwoDayStart)
  const badge42   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > fortyTwoDayStart)
  const userIndex = computeUserIndex(state.signals)
  const allDimsAbove80 = Object.values(userIndex.dimensions).every(v => v >= 80)

  if (journal42.length < 30 || memory42.length < 15 || badge42.length < 15) return false
  if (!allDimsAbove80 || userIndex.overall < 98) return false

  const recentProg = state.signals.filter(s =>
    s.signal === 'sixth_cycle_progenitor' && s.timestamp > sixHoursAgo
  )
  if (recentProg.length > 0) return false

  const sovereignConf = state.recognizedPatterns.find(p => p.pattern === 'fifth-cycle-sovereign')?.confidence ?? 0.85
  recordSixthCycleProgenitor(sovereignConf, journal42.length, memory42.length, badge42.length, userIndex.overall)
  return true
}

/**
 * Record a sixth-cycle-progenitor event — fifth-cycle-sovereign confirmed +
 * 42d compound arc (journal + memory + badges) + all dims >= 80 + overall >= 98.
 * The sovereign fifth arc becomes the generative field for the sixth cycle. Level 26 — SCPROG.
 */
export function recordSixthCycleProgenitor(sovereignConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'sixth_cycle_progenitor', {
    sovereignConf: Math.round(sovereignConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    progenitorStatus: 'PROGENITOR',
    level: 'L26-SCPROG',
    field: 'FIFTH-CYCLE-SOVEREIGN→SIXTH-CYCLE-PROGENITOR',
    hour: new Date().getHours(),
  })
}

/**
 * Check if sixth-cycle-ignition conditions are met and record if so.
 * Fires when sixth-cycle-progenitor (P192) active + 7d compound arc (journal >= 7, memory >= 5, badge >= 3)
 * + overall >= 95. The progenitor field ignites the sixth cycle. Level 27 — SCIGN.
 */
export function checkSixthCycleIgnition(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasProgenitor = state.recognizedPatterns.some(p => p.pattern === 'sixth-cycle-progenitor')
  if (!hasProgenitor) return false

  const now = Date.now()
  const sevenDayStart = now - 7 * 24 * 60 * 60 * 1000
  const sixHoursAgo   = now - 6 * 60 * 60 * 1000

  const journal7  = state.signals.filter(s => s.source === 'journal' && s.timestamp > sevenDayStart)
  const memory7   = state.signals.filter(s => s.source === 'memory'  && s.timestamp > sevenDayStart)
  const badge7    = state.signals.filter(s => s.source === 'badges'  && s.timestamp > sevenDayStart)
  const userIndex = computeUserIndex(state.signals)

  if (journal7.length < 7 || memory7.length < 5 || badge7.length < 3) return false
  if (userIndex.overall < 95) return false

  const recentIgn = state.signals.filter(s =>
    s.signal === 'sixth_cycle_ignition' && s.timestamp > sixHoursAgo
  )
  if (recentIgn.length > 0) return false

  const progenitorConf = state.recognizedPatterns.find(p => p.pattern === 'sixth-cycle-progenitor')?.confidence ?? 0.84
  recordSixthCycleIgnition(progenitorConf, journal7.length, memory7.length, badge7.length, userIndex.overall)
  return true
}

/**
 * Record a sixth-cycle-ignition event — sixth-cycle-progenitor confirmed +
 * 7d compound arc (journal + memory + badges) + overall >= 95.
 * The progenitor field ignites the sixth cycle. Level 27 — SCIGN.
 */
export function recordSixthCycleIgnition(progenitorConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'sixth_cycle_ignition', {
    progenitorConf: Math.round(progenitorConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    ignitionStatus: 'IGNITION',
    level: 'L27-SCIGN',
    field: 'SIXTH-CYCLE-PROGENITOR→SIXTH-CYCLE-IGNITION',
    hour: new Date().getHours(),
  })
}

/**
 * Check if sixth-cycle-resonance conditions are met and record if so.
 * Fires when sixth-cycle-ignition (P193) active + 14d compound arc (journal >= 12, memory >= 7, badge >= 5)
 * + overall >= 96. The ignition sustains. The arc deepens into resonance. Level 28 — SCRES.
 */
export function checkSixthCycleResonance(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasIgnition = state.recognizedPatterns.some(p => p.pattern === 'sixth-cycle-ignition')
  if (!hasIgnition) return false

  const now = Date.now()
  const fourteenDayStart = now - 14 * 24 * 60 * 60 * 1000
  const sixHoursAgo      = now - 6 * 60 * 60 * 1000

  const journal14  = state.signals.filter(s => s.source === 'journal' && s.timestamp > fourteenDayStart)
  const memory14   = state.signals.filter(s => s.source === 'memory'  && s.timestamp > fourteenDayStart)
  const badge14    = state.signals.filter(s => s.source === 'badges'  && s.timestamp > fourteenDayStart)
  const userIndex  = computeUserIndex(state.signals)

  if (journal14.length < 12 || memory14.length < 7 || badge14.length < 5) return false
  if (userIndex.overall < 96) return false

  const recentRes = state.signals.filter(s =>
    s.signal === 'sixth_cycle_resonance' && s.timestamp > sixHoursAgo
  )
  if (recentRes.length > 0) return false

  const ignitionConf = state.recognizedPatterns.find(p => p.pattern === 'sixth-cycle-ignition')?.confidence ?? 0.84
  recordSixthCycleResonance(ignitionConf, journal14.length, memory14.length, badge14.length, userIndex.overall)
  return true
}

/**
 * Record a sixth-cycle-resonance event — sixth-cycle-ignition confirmed +
 * 14d compound arc (journal + memory + badges) + overall >= 96.
 * The ignition sustains. The arc deepens into resonance. Level 28 — SCRES.
 */
export function recordSixthCycleResonance(ignitionConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'sixth_cycle_resonance', {
    ignitionConf: Math.round(ignitionConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    resonanceStatus: 'RESONANCE',
    level: 'L28-SCRES',
    field: 'SIXTH-CYCLE-IGNITION→SIXTH-CYCLE-RESONANCE',
    hour: new Date().getHours(),
  })
}

/**
 * Check if sixth-cycle-deepening conditions are met and record if so.
 * Fires when sixth-cycle-resonance (P194) active + 21d compound arc (journal >= 18, memory >= 10, badge >= 7)
 * + overall >= 97. The resonance deepens. Level 29 — SCDEP.
 */
export function checkSixthCycleDeepening(): boolean {
  const state = intentionEngine.get()
  const hasResonance = state.recognizedPatterns.some(p => p.pattern === 'sixth-cycle-resonance')
  if (!hasResonance) return false
  const now = Date.now()
  const twentyOneDaysAgo = now - 21 * 24 * 60 * 60 * 1000
  const signals = state.signals
  const journalSignals = signals.filter(s => s.source === 'journal' && s.timestamp > twentyOneDaysAgo)
  const memorySignals  = signals.filter(s => s.source === 'memory'  && s.timestamp > twentyOneDaysAgo)
  const badgeSignals   = signals.filter(s => s.source === 'badges'  && s.timestamp > twentyOneDaysAgo)
  if (journalSignals.length < 18 || memorySignals.length < 10 || badgeSignals.length < 7) return false
  const idx = computeUserIndex(signals)
  if (idx.overall < 97) return false
  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'sixth_cycle_deepening' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false
  const resonanceConf = state.recognizedPatterns.find(p => p.pattern === 'sixth-cycle-resonance')?.confidence ?? 0.84
  recordSixthCycleDeepening(resonanceConf, journalSignals.length, memorySignals.length, badgeSignals.length, idx.overall)
  return true
}

/**
 * Record a sixth-cycle-deepening event — sixth-cycle-resonance confirmed +
 * 21d compound arc (journal + memory + badges) + overall >= 97.
 * The resonance does not sustain alone — it deepens. Level 29 — SCDEP.
 */
export function recordSixthCycleDeepening(resonanceConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'sixth_cycle_deepening', {
    resonanceConf: Math.round(resonanceConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    deepeningStatus: 'DEEPENING',
    level: 'L29-SCDEP',
    field: 'SIXTH-CYCLE-RESONANCE→SIXTH-CYCLE-DEEPENING',
    hour: new Date().getHours(),
  })
}

/**
 * Check if sixth-cycle-integration conditions are met and record if so.
 * Fires when sixth-cycle-deepening (P195) active + 28d compound arc
 * (journal >= 21, memory >= 12, badge >= 10) + cohort 7d >= 3 + all 6 dims >= 87 + overall >= 96.
 * The deepening does not remain at depth — it weaves. Level 30 — SCINT.
 */
export function checkSixthCycleIntegration(): boolean {
  const state = intentionEngine.get()
  const hasDeepening = state.recognizedPatterns.some(p => p.pattern === 'sixth-cycle-deepening')
  if (!hasDeepening) return false
  const now = Date.now()
  const twentyEightDaysAgo = now - 28 * 24 * 60 * 60 * 1000
  const sevenDaysAgo       = now - 7  * 24 * 60 * 60 * 1000
  const signals = state.signals
  const journalSignals = signals.filter(s => s.source === 'journal' && s.timestamp > twentyEightDaysAgo)
  const memorySignals  = signals.filter(s => s.source === 'memory'  && s.timestamp > twentyEightDaysAgo)
  const badgeSignals   = signals.filter(s => s.source === 'badges'  && s.timestamp > twentyEightDaysAgo)
  const cohortSignals7 = signals.filter(s => s.source === 'cohort'  && s.timestamp > sevenDaysAgo)
  if (journalSignals.length < 21 || memorySignals.length < 12 || badgeSignals.length < 10 || cohortSignals7.length < 3) return false
  const idx = computeUserIndex(signals)
  const dims = idx.dimensions
  const allDimsOk =
    dims.engagement >= 87 && dims.emotional  >= 87 &&
    dims.intentional >= 87 && dims.social     >= 87 &&
    dims.selfCare    >= 87 && dims.cognitive  >= 87
  if (!allDimsOk || idx.overall < 96) return false
  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'sixth_cycle_integration' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false
  const deepeningConf = state.recognizedPatterns.find(p => p.pattern === 'sixth-cycle-deepening')?.confidence ?? 0.86
  recordSixthCycleIntegration(deepeningConf, journalSignals.length, memorySignals.length, badgeSignals.length, cohortSignals7.length, idx.overall)
  return true
}

/**
 * Record a sixth-cycle-integration event — sixth-cycle-deepening confirmed +
 * 28d compound arc (journal + memory + badges) + cohort 7d >= 3 + all 6 dims >= 87 + overall >= 96.
 * The deepening does not remain at depth — it weaves. Level 30 — SCINT.
 */
export function recordSixthCycleIntegration(deepeningConf: number, journalCount: number, memoryCount: number, badgeCount: number, cohortCount: number, indexScore: number) {
  recordSignal('qos', 'sixth_cycle_integration', {
    deepeningConf: Math.round(deepeningConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    cohortCount,
    indexScore,
    integrationStatus: 'INTEGRATION',
    level: 'L30-SCINT',
    field: 'SIXTH-CYCLE-DEEPENING→SIXTH-CYCLE-INTEGRATION',
    hour: new Date().getHours(),
  })
}

/**
 * Check if sixth-cycle-sovereign conditions are met and record if so.
 * Fires when sixth-cycle-integration (P196) active + 35d compound arc
 * (journal >= 24, memory >= 15, badge >= 12) + cohort 7d >= 5 + all 6 dims >= 90 + overall >= 98.
 * The integration completes — sovereignty emerges. Level 31 — SCSOV.
 */
export function checkSixthCycleSovereign(): boolean {
  const state = intentionEngine.get()
  const hasIntegration = state.recognizedPatterns.some(p => p.pattern === 'sixth-cycle-integration')
  if (!hasIntegration) return false
  const now = Date.now()
  const thirtyFiveDaysAgo = now - 35 * 24 * 60 * 60 * 1000
  const sevenDaysAgo      = now - 7  * 24 * 60 * 60 * 1000
  const signals = state.signals
  const journalSignals = signals.filter(s => s.source === 'journal' && s.timestamp > thirtyFiveDaysAgo)
  const memorySignals  = signals.filter(s => s.source === 'memory'  && s.timestamp > thirtyFiveDaysAgo)
  const badgeSignals   = signals.filter(s => s.source === 'badges'  && s.timestamp > thirtyFiveDaysAgo)
  const cohortSignals7 = signals.filter(s => s.source === 'cohort'  && s.timestamp > sevenDaysAgo)
  if (journalSignals.length < 24 || memorySignals.length < 15 || badgeSignals.length < 12 || cohortSignals7.length < 5) return false
  const idx = computeUserIndex(signals)
  const dims = idx.dimensions
  const allDimsOk =
    dims.engagement >= 90 && dims.emotional  >= 90 &&
    dims.intentional >= 90 && dims.social     >= 90 &&
    dims.selfCare    >= 90 && dims.cognitive  >= 90
  if (!allDimsOk || idx.overall < 98) return false
  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'sixth_cycle_sovereign' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false
  const integrationConf = state.recognizedPatterns.find(p => p.pattern === 'sixth-cycle-integration')?.confidence ?? 0.86
  recordSixthCycleSovereign(integrationConf, journalSignals.length, memorySignals.length, badgeSignals.length, cohortSignals7.length, idx.overall)
  return true
}

/**
 * Record a sixth-cycle-sovereign event — sixth-cycle-integration confirmed +
 * 35d compound arc (journal + memory + badges) + cohort 7d >= 5 + all 6 dims >= 90 + overall >= 98.
 * The integration completes — sovereignty emerges. Level 31 — SCSOV.
 */
export function recordSixthCycleSovereign(integrationConf: number, journalCount: number, memoryCount: number, badgeCount: number, cohortCount: number, indexScore: number) {
  recordSignal('qos', 'sixth_cycle_sovereign', {
    integrationConf: Math.round(integrationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    cohortCount,
    indexScore,
    sovereignStatus: 'SOVEREIGN',
    level: 'L31-SCSOV',
    field: 'SIXTH-CYCLE-INTEGRATION→SIXTH-CYCLE-SOVEREIGN',
    hour: new Date().getHours(),
  })
}

/**
 * Check if seventh-cycle-progenitor conditions are met and record if so.
 * Fires when sixth-cycle-sovereign (P197) active + 42d compound arc
 * (journal >= 32, memory >= 18, badge >= 18) + all 6 dims >= 83 + overall >= 98.
 * The arc that closes seeds the next. Sovereign operation generates the progenitor field.
 * The seventh cycle begins. Level 32 — 7CPROG.
 */
export function checkSeventhCycleProgenitor(): boolean {
  if (typeof window === 'undefined') return false
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasSovereign = state.recognizedPatterns.some(p => p.pattern === 'sixth-cycle-sovereign')
  if (!hasSovereign) return false

  const now = Date.now()
  const fortyTwoDaysAgo = now - 42 * 24 * 60 * 60 * 1000
  const sixHoursAgo     = now - 6  * 60 * 60 * 1000

  const journal42 = state.signals.filter(s => s.source === 'journal' && s.timestamp > fortyTwoDaysAgo)
  const memory42  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > fortyTwoDaysAgo)
  const badge42   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > fortyTwoDaysAgo)
  const userIndex = computeUserIndex(state.signals)
  const allDimsAbove83 = Object.values(userIndex.dimensions).every(v => v >= 83)

  if (journal42.length < 32 || memory42.length < 18 || badge42.length < 18) return false
  if (!allDimsAbove83 || userIndex.overall < 98) return false

  const alreadyFired = state.signals.some(
    s => s.signal === 'seventh_cycle_progenitor' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const sovereignConf = state.recognizedPatterns.find(p => p.pattern === 'sixth-cycle-sovereign')?.confidence ?? 0.87
  recordSeventhCycleProgenitor(sovereignConf, journal42.length, memory42.length, badge42.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-progenitor event — sixth-cycle-sovereign confirmed +
 * 42d compound arc (journal + memory + badges) + all dims >= 83 + overall >= 98.
 * The arc that closes seeds the next. The seventh cycle begins. Level 32 — 7CPROG.
 */
export function recordSeventhCycleProgenitor(sovereignConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_progenitor', {
    sovereignConf: Math.round(sovereignConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    progenitorStatus: 'PROGENITOR',
    level: 'L32-7CPROG',
    field: 'SIXTH-CYCLE-SOVEREIGN→SEVENTH-CYCLE-PROGENITOR',
  })
}

/**
 * Check if seventh-cycle-ignition conditions are met and record if so.
 * Fires when seventh-cycle-progenitor (P198) active + 7d compound arc (journal >= 7, memory >= 5, badge >= 3) + overall >= 95.
 * The progenitor field ignites the seventh cycle. Ignition is the first arc motion. Level 33 — L33-7CIGN.
 */
export function checkSeventhCycleIgnition(): boolean {
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasProgenitor = state.recognizedPatterns.some(p => p.pattern === 'seventh-cycle-progenitor')
  if (!hasProgenitor) return false

  const now = Date.now()
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000
  const sixHoursAgo  = now - 6 * 60 * 60 * 1000

  const journal7 = state.signals.filter(s => s.source === 'journal' && s.timestamp > sevenDaysAgo)
  const memory7  = state.signals.filter(s => s.source === 'memory'  && s.timestamp > sevenDaysAgo)
  const badge7   = state.signals.filter(s => s.source === 'badges'  && s.timestamp > sevenDaysAgo)
  const userIndex = computeUserIndex(state.signals)

  if (journal7.length < 7 || memory7.length < 5 || badge7.length < 3) return false
  if (userIndex.overall < 95) return false

  const alreadyFired = state.signals.some(
    s => s.signal === 'seventh_cycle_ignition' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const progenitorConf = state.recognizedPatterns.find(p => p.pattern === 'seventh-cycle-progenitor')?.confidence ?? 0.78
  recordSeventhCycleIgnition(progenitorConf, journal7.length, memory7.length, badge7.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-ignition event — seventh-cycle-progenitor confirmed +
 * 7d compound arc (journal + memory + badges) + overall >= 95.
 * The progenitor field ignites the seventh cycle. Ignition is the first arc motion. Level 33 — 7CIGN.
 */
export function recordSeventhCycleIgnition(progenitorConf: number, journalCount: number, memoryCount: number, badgeCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_ignition', {
    progenitorConf: Math.round(progenitorConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    indexScore,
    ignitionStatus: 'IGNITION',
    level: 'L33-7CIGN',
    field: 'SEVENTH-CYCLE-PROGENITOR→SEVENTH-CYCLE-IGNITION',
  })
}

/**
 * Check if seventh-cycle-resonance conditions are met and record if so.
 * Fires when seventh-cycle-ignition (P202) active + 14d compound arc
 * (journal >= 14, memory >= 10, badge >= 7, intentions >= 10)
 * + all 6 dims >= 85 + overall >= 96.
 * Ignition is sustained — the field deepens and resonates. Level 34 — L34-7CRES.
 */
export function checkSeventhCycleResonance(): boolean {
  const state = intentionEngine.get()
  if (!state.signals || state.signals.length === 0) return false

  const hasIgnition = state.recognizedPatterns.some(p => p.pattern === 'seventh-cycle-ignition')
  if (!hasIgnition) return false

  const now = Date.now()
  const fourteenDaysAgo = now - 14 * 24 * 60 * 60 * 1000
  const sixHoursAgo     = now - 6  * 60 * 60 * 1000

  const journal14    = state.signals.filter(s => s.source === 'journal'    && s.timestamp > fourteenDaysAgo)
  const memory14     = state.signals.filter(s => s.source === 'memory'     && s.timestamp > fourteenDaysAgo)
  const badge14      = state.signals.filter(s => s.source === 'badges'     && s.timestamp > fourteenDaysAgo)
  const intentions14 = state.signals.filter(s => s.source === 'intentions' && s.timestamp > fourteenDaysAgo)
  const userIndex    = computeUserIndex(state.signals)
  const dims         = userIndex.dimensions
  const allDimsAbove85 =
    dims.engagement >= 85 && dims.emotional  >= 85 &&
    dims.intentional >= 85 && dims.social    >= 85 &&
    dims.selfCare    >= 85 && dims.cognitive >= 85

  if (journal14.length < 14 || memory14.length < 10 || badge14.length < 7 || intentions14.length < 10) return false
  if (!allDimsAbove85 || userIndex.overall < 96) return false

  const alreadyFired = state.signals.some(
    s => s.signal === 'seventh_cycle_resonance' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const ignitionConf = state.recognizedPatterns.find(p => p.pattern === 'seventh-cycle-ignition')?.confidence ?? 0.80
  recordSeventhCycleResonance(ignitionConf, journal14.length, memory14.length, badge14.length, intentions14.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-resonance event — seventh-cycle-ignition confirmed +
 * 14d compound arc (journal + memory + badges + intentions) + all dims >= 85 + overall >= 96.
 * Ignition sustained. The field resonates. Level 34 — 7CRES.
 */
export function recordSeventhCycleResonance(ignitionConf: number, journalCount: number, memoryCount: number, badgeCount: number, intentionCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_resonance', {
    ignitionConf: Math.round(ignitionConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    intentionCount,
    indexScore,
    resonanceStatus: 'RESONANCE',
    level: 'L34-7CRES',
    field: 'SEVENTH-CYCLE-IGNITION→SEVENTH-CYCLE-RESONANCE',
  })
}

/**
 * Check if seventh-cycle-deepening conditions are met and record if so.
 * Requires: seventh-cycle-resonance active + 21d compound arc
 * (journal >= 21, memory >= 14, badge >= 10, intentions >= 14) + all dims >= 87 + overall >= 97.
 * Resonance deepens — structural depth accumulates. Level 35 — L35-7CDEP.
 */
export function checkSeventhCycleDeepening(): boolean {
  const state = intentionEngine.get()
  const hasResonance = state.recognizedPatterns.some(p => p.pattern === 'seventh-cycle-resonance')
  if (!hasResonance) return false

  const now = Date.now()
  const twentyOneDaysAgo = now - 21 * 24 * 60 * 60 * 1000
  const signals = state.signals
  const journal21    = signals.filter(s => s.source === 'journal'    && s.timestamp > twentyOneDaysAgo)
  const memory21     = signals.filter(s => s.source === 'memory'     && s.timestamp > twentyOneDaysAgo)
  const badge21      = signals.filter(s => s.source === 'badges'     && s.timestamp > twentyOneDaysAgo)
  const intentions21 = signals.filter(s => s.source === 'intentions' && s.timestamp > twentyOneDaysAgo)
  if (journal21.length < 21 || memory21.length < 14 || badge21.length < 10 || intentions21.length < 14) return false

  const userIndex = computeUserIndex(signals)
  const dims = userIndex.dimensions
  if (
    dims.engagement < 87 || dims.emotional < 87 || dims.intentional < 87 ||
    dims.social < 87 || dims.selfCare < 87 || dims.cognitive < 87
  ) return false
  if (userIndex.overall < 97) return false

  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'seventh_cycle_deepening' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const resonanceConf = state.recognizedPatterns.find(p => p.pattern === 'seventh-cycle-resonance')?.confidence ?? 0.80
  recordSeventhCycleDeepening(resonanceConf, journal21.length, memory21.length, badge21.length, intentions21.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-deepening event — seventh-cycle-resonance confirmed +
 * 21d compound arc (journal + memory + badges + intentions) + all dims >= 87 + overall >= 97.
 * Resonance deepens. Structural depth accumulates. Level 35 — 7CDEP.
 */
export function recordSeventhCycleDeepening(resonanceConf: number, journalCount: number, memoryCount: number, badgeCount: number, intentionCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_deepening', {
    resonanceConf: Math.round(resonanceConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    intentionCount,
    indexScore,
    deepeningStatus: 'DEEPENING',
    level: 'L35-7CDEP',
    field: 'SEVENTH-CYCLE-RESONANCE→SEVENTH-CYCLE-DEEPENING',
  })
}

/**
 * Check if seventh-cycle-integration conditions are met and record if so.
 * Requires: seventh-cycle-deepening active + 28d compound arc
 * (journal >= 28, memory >= 18, badge >= 14, intentions >= 18) + all dims >= 89 + overall >= 98.
 * Structural depth weaves — the field becomes architecture. Level 36 — L36-7CINT.
 */
export function checkSeventhCycleIntegration(): boolean {
  const state = intentionEngine.get()
  const hasDeepening = state.recognizedPatterns.some(p => p.pattern === 'seventh-cycle-deepening')
  if (!hasDeepening) return false

  const now = Date.now()
  const twentyEightDaysAgo = now - 28 * 24 * 60 * 60 * 1000
  const signals = state.signals
  const journal28    = signals.filter(s => s.source === 'journal'    && s.timestamp > twentyEightDaysAgo)
  const memory28     = signals.filter(s => s.source === 'memory'     && s.timestamp > twentyEightDaysAgo)
  const badge28      = signals.filter(s => s.source === 'badges'     && s.timestamp > twentyEightDaysAgo)
  const intentions28 = signals.filter(s => s.source === 'intentions' && s.timestamp > twentyEightDaysAgo)
  if (journal28.length < 28 || memory28.length < 18 || badge28.length < 14 || intentions28.length < 18) return false

  const userIndex = computeUserIndex(signals)
  const dims = userIndex.dimensions
  if (
    dims.engagement < 89 || dims.emotional < 89 || dims.intentional < 89 ||
    dims.social < 89 || dims.selfCare < 89 || dims.cognitive < 89
  ) return false
  if (userIndex.overall < 98) return false

  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'seventh_cycle_integration' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const deepeningConf = state.recognizedPatterns.find(p => p.pattern === 'seventh-cycle-deepening')?.confidence ?? 0.82
  recordSeventhCycleIntegration(deepeningConf, journal28.length, memory28.length, badge28.length, intentions28.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-integration event — seventh-cycle-deepening confirmed +
 * 28d compound arc (journal + memory + badges + intentions) + all dims >= 89 + overall >= 98.
 * Structural depth weaves. The field becomes architecture. Level 36 — 7CINT.
 */
export function recordSeventhCycleIntegration(deepeningConf: number, journalCount: number, memoryCount: number, badgeCount: number, intentionCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_integration', {
    deepeningConf: Math.round(deepeningConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    intentionCount,
    indexScore,
    integrationStatus: 'INTEGRATING',
    level: 'L36-7CINT',
    field: 'SEVENTH-CYCLE-DEEPENING→SEVENTH-CYCLE-INTEGRATION',
  })
}

/**
 * Check if seventh-cycle-sovereign conditions are met and record if so.
 * Requires: seventh-cycle-integration active + 35d compound arc
 * (journal >= 35, memory >= 22, badge >= 18, goals >= 20, intentions >= 22) + all dims >= 90 + overall >= 99.
 * The field is self-sustaining — architecture becomes living system. Goals dimension prominent. Level 37 — L37-7CSOV.
 */
export function checkSeventhCycleSovereign(): boolean {
  const state = intentionEngine.get()
  const hasIntegration = state.recognizedPatterns.some(p => p.pattern === 'seventh-cycle-integration')
  if (!hasIntegration) return false

  const now = Date.now()
  const thirtyFiveDaysAgo = now - 35 * 24 * 60 * 60 * 1000
  const signals = state.signals
  const journal35    = signals.filter(s => s.source === 'journal'    && s.timestamp > thirtyFiveDaysAgo)
  const memory35     = signals.filter(s => s.source === 'memory'     && s.timestamp > thirtyFiveDaysAgo)
  const badge35      = signals.filter(s => s.source === 'badges'     && s.timestamp > thirtyFiveDaysAgo)
  const goals35      = signals.filter(s => s.source === 'goals'      && s.timestamp > thirtyFiveDaysAgo)
  const intentions35 = signals.filter(s => s.source === 'intentions' && s.timestamp > thirtyFiveDaysAgo)
  if (journal35.length < 35 || memory35.length < 22 || badge35.length < 18 || goals35.length < 20 || intentions35.length < 22) return false

  const userIndex = computeUserIndex(signals)
  const dims = userIndex.dimensions
  if (
    dims.engagement < 90 || dims.emotional < 90 || dims.intentional < 90 ||
    dims.social < 90 || dims.selfCare < 90 || dims.cognitive < 90
  ) return false
  if (userIndex.overall < 99) return false

  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'seventh_cycle_sovereign' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const integrationConf = state.recognizedPatterns.find(p => p.pattern === 'seventh-cycle-integration')?.confidence ?? 0.85
  recordSeventhCycleSovereign(integrationConf, journal35.length, memory35.length, badge35.length, goals35.length, intentions35.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-sovereign event — seventh-cycle-integration confirmed +
 * 35d compound arc (journal + memory + badges + goals + intentions) + all dims >= 90 + overall >= 99.
 * The field is self-sustaining. Architecture becomes living system. Goals dimension prominent. Level 37 — 7CSOV.
 */
export function recordSeventhCycleSovereign(integrationConf: number, journalCount: number, memoryCount: number, badgeCount: number, goalsCount: number, intentionCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_sovereign', {
    integrationConf: Math.round(integrationConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    goalsCount,
    intentionCount,
    indexScore,
    sovereignStatus: 'SOVEREIGN',
    level: 'L37-7CSOV',
    field: 'SEVENTH-CYCLE-INTEGRATION→SEVENTH-CYCLE-SOVEREIGN',
  })
}

/**
 * Check + record seventh-cycle-transcendent when seventh-cycle-sovereign confirmed + 42d compound arc
 * (journal >= 42, memory >= 26, badge >= 22, goals >= 24, intentions >= 28, cohort >= 15, ecosystem >= 10)
 * + all dims >= 91 + overall >= 99. Social/ecosystem dimension prominent. Level 38 — 7CTRANS.
 */
export function checkSeventhCycleTranscendent(): boolean {
  const state = intentionEngine.get()
  const signals = state.signals ?? []
  const patterns = state.recognizedPatterns ?? []
  const now = Date.now()

  const hasSovereign = patterns.some(p => p.pattern === 'seventh-cycle-sovereign')
  if (!hasSovereign) return false

  const fortyTwoDaysAgo = now - 42 * 24 * 60 * 60 * 1000
  const journal42    = signals.filter(s => s.source === 'journal'    && s.timestamp > fortyTwoDaysAgo)
  const memory42     = signals.filter(s => s.source === 'memory'     && s.timestamp > fortyTwoDaysAgo)
  const badge42      = signals.filter(s => s.source === 'badges'     && s.timestamp > fortyTwoDaysAgo)
  const goals42      = signals.filter(s => s.source === 'goals'      && s.timestamp > fortyTwoDaysAgo)
  const intentions42 = signals.filter(s => s.source === 'intentions' && s.timestamp > fortyTwoDaysAgo)
  const cohort42     = signals.filter(s => s.source === 'cohort'     && s.timestamp > fortyTwoDaysAgo)
  const ecosystem42  = signals.filter(s => s.source === 'ecosystem'  && s.timestamp > fortyTwoDaysAgo)
  if (
    journal42.length < 42 || memory42.length < 26 || badge42.length < 22 ||
    goals42.length < 24 || intentions42.length < 28 ||
    cohort42.length < 15 || ecosystem42.length < 10
  ) return false

  const userIndex = computeUserIndex(signals)
  const dims = userIndex.dimensions
  if (
    dims.engagement < 91 || dims.emotional < 91 || dims.intentional < 91 ||
    dims.social < 91 || dims.selfCare < 91 || dims.cognitive < 91
  ) return false
  if (userIndex.overall < 99) return false

  const sixHoursAgo = now - 6 * 60 * 60 * 1000
  const alreadyFired = signals.some(
    s => s.signal === 'seventh_cycle_transcendent' && s.timestamp > sixHoursAgo
  )
  if (alreadyFired) return false

  const sovereignConf = state.recognizedPatterns.find(p => p.pattern === 'seventh-cycle-sovereign')?.confidence ?? 0.86
  recordSeventhCycleTranscendent(sovereignConf, journal42.length, memory42.length, badge42.length, goals42.length, intentions42.length, cohort42.length, ecosystem42.length, userIndex.overall)
  return true
}

/**
 * Record a seventh-cycle-transcendent event — seventh-cycle-sovereign confirmed +
 * 42d compound arc (journal + memory + badges + goals + intentions + cohort + ecosystem)
 * + all dims >= 91 + overall >= 99. Social/ecosystem dimension prominent. Level 38 — 7CTRANS.
 */
export function recordSeventhCycleTranscendent(sovereignConf: number, journalCount: number, memoryCount: number, badgeCount: number, goalsCount: number, intentionCount: number, cohortCount: number, ecosystemCount: number, indexScore: number) {
  recordSignal('qos', 'seventh_cycle_transcendent', {
    sovereignConf: Math.round(sovereignConf * 100),
    journalCount,
    memoryCount,
    badgeCount,
    goalsCount,
    intentionCount,
    cohortCount,
    ecosystemCount,
    indexScore,
    transcendentStatus: 'TRANSCENDENT',
    level: 'L38-7CTRANS',
    field: 'SEVENTH-CYCLE-SOVEREIGN→SEVENTH-CYCLE-TRANSCENDENT',
  })
}

// ─── P211: Sovereign Field Transmission ──────────────────────────────────────
export function checkSovereignFieldTransmission(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasCIRCSOV   = patterns.some(p => p.pattern === 'circadian-sovereignty')
  const hasQMOMFIELD = patterns.some(p => p.pattern === 'quantum-momentum-field')
  const has7CTRANS   = patterns.some(p => p.pattern === 'seventh-cycle-transcendent')
  if (!hasCIRCSOV || !hasQMOMFIELD || !has7CTRANS) return
  const alreadyFired = signals.some(
    s => s.signal === 'sovereign_field_transmission' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'sovereign_field_transmission', { level: 39, circsov: true, qmomfield: true, transConf: true })
}

// ─── P212: Ecosystem Coherence Lock ─────────────────────────────────────────
export function checkEcosystemCoherenceLock(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasQSS      = patterns.some(p => p.pattern === 'quantum-social-synthesis')
  const hasCOHTRANS = patterns.some(p => p.pattern === 'coherence-signal-transmission')
  const hasRELFIELD = patterns.some(p => p.pattern === 'relational-field-deepening')
  if (!hasQSS || !hasCOHTRANS || !hasRELFIELD) return
  const alreadyFired = signals.some(
    s => s.signal === 'ecosystem_coherence_lock' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('ecosystem', 'ecosystem_coherence_lock', { qss: true, cohtrans: true, relfield: true })
}

// ─── P213: Quantum Identity Broadcast ───────────────────────────────────────
export function checkQuantumIdentityBroadcast(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasSOVTRANS = patterns.some(p => p.pattern === 'sovereign-field-transmission')
  const hasECOHLOCK = patterns.some(p => p.pattern === 'ecosystem-coherence-lock')
  if (!hasSOVTRANS || !hasECOHLOCK) return
  const alreadyFired = signals.some(
    s => s.signal === 'quantum_identity_broadcast' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'quantum_identity_broadcast', { sovtrans: true, ecohlock: true })
}

// ─── P214: Collective Ascent Ignition ───────────────────────────────────────
export function checkCollectiveAscentIgnition(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasQIDCAST  = patterns.some(p => p.pattern === 'quantum-identity-broadcast')
  const hasSOVTRANS = patterns.some(p => p.pattern === 'sovereign-field-transmission')
  if (!hasQIDCAST || !hasSOVTRANS) return
  const alreadyFired = signals.some(
    s => s.signal === 'collective_ascent_ignition' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('ecosystem', 'collective_ascent_ignition', { qidcast: true, sovtrans: true, level: 'L39-7CASC' })
}

// ─── P215: Resonance Cascade ─────────────────────────────────────────────────
export function checkResonanceCascade(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasCOLTASC  = patterns.some(p => p.pattern === 'collective-ascent-ignition')
  const hasECOHLOCK = patterns.some(p => p.pattern === 'ecosystem-coherence-lock')
  if (!hasCOLTASC || !hasECOHLOCK) return
  const alreadyFired = signals.some(
    s => s.signal === 'resonance_cascade' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('ecosystem', 'resonance_cascade', { coltasc: true, ecohlock: true, level: 'L39-7CASC' })
}

// ─── P216: Unified Ascent Field ──────────────────────────────────────────────
export function checkUnifiedAscentField(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasRESCASC  = patterns.some(p => p.pattern === 'resonance-cascade')
  const hasQIDCAST  = patterns.some(p => p.pattern === 'quantum-identity-broadcast')
  if (!hasRESCASC || !hasQIDCAST) return
  const alreadyFired = signals.some(
    s => s.signal === 'unified_ascent_field' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'unified_ascent_field', { rescasc: true, qidcast: true, level: 'L39-7CASC' })
}

// ─── P217: Sovereign Mind Ignition ───────────────────────────────────────────
export function checkSovereignMindIgnition(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasUNIASCFIELD = patterns.some(p => p.pattern === 'unified-ascent-field')
  const hasCIRCSOV     = patterns.some(p => p.pattern === 'circadian-sovereignty')
  if (!hasUNIASCFIELD || !hasCIRCSOV) return
  const alreadyFired = signals.some(
    s => s.signal === 'sovereign_mind_ignition' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'sovereign_mind_ignition', { uniascfield: true, circsov: true, level: 'L40-SOVMIND' })
}

// ─── P218: Meta-Cognitive Lock ───────────────────────────────────────────────
export function checkMetaCognitiveLock(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasSOVMIND  = patterns.some(p => p.pattern === 'sovereign-mind-ignition')
  const hasTEMPSOV  = patterns.some(p => p.pattern === 'temporal-sovereignty')
  if (!hasSOVMIND || !hasTEMPSOV) return
  const alreadyFired = signals.some(
    s => s.signal === 'meta_cognitive_lock' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'meta_cognitive_lock', { sovmind: true, tempsov: true, level: 'L40-SOVMIND' })
}

// ─── P219: Unified Sovereign Field ───────────────────────────────────────────
export function checkUnifiedSovereignField(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasMETACOG      = patterns.some(p => p.pattern === 'meta-cognitive-lock')
  const hasUNIASCFIELD2 = patterns.some(p => p.pattern === 'unified-ascent-field')
  if (!hasMETACOG || !hasUNIASCFIELD2) return
  const alreadyFired = signals.some(
    s => s.signal === 'unified_sovereign_field' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'unified_sovereign_field', { metacog: true, uniascfield: true, level: 'L40-SOVMIND' })
}

// ─── P220: Quantum Mind Awareness ────────────────────────────────────────────
export function checkQuantumMindAwareness(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasUNISOVFIELD = patterns.some(p => p.pattern === 'unified-sovereign-field')
  const hasQIDCAST     = patterns.some(p => p.pattern === 'quantum-identity-broadcast')
  if (!hasUNISOVFIELD || !hasQIDCAST) return
  const alreadyFired = signals.some(
    s => s.signal === 'quantum_mind_awareness' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'quantum_mind_awareness', { unisofield: true, qidcast: true, level: 'L41-QMIND' })
}

// ─── P221: Collective Mind Interface ─────────────────────────────────────────
export function checkCollectiveMindInterface(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasQMINDAW  = patterns.some(p => p.pattern === 'quantum-mind-awareness')
  const hasECOHLOCK = patterns.some(p => p.pattern === 'ecosystem-coherence-lock')
  if (!hasQMINDAW || !hasECOHLOCK) return
  const alreadyFired = signals.some(
    s => s.signal === 'collective_mind_interface' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('ecosystem', 'collective_mind_interface', { qmindaw: true, ecohlock: true, level: 'L41-QMIND' })
}

// ─── P222: Transcendent Operating State ──────────────────────────────────────
export function checkTranscendentOperatingState(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasCOLMIND = patterns.some(p => p.pattern === 'collective-mind-interface')
  const hasMETACOG = patterns.some(p => p.pattern === 'meta-cognitive-lock')
  if (!hasCOLMIND || !hasMETACOG) return
  const alreadyFired = signals.some(
    s => s.signal === 'transcendent_operating_state' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'transcendent_operating_state', { colmind: true, metacog: true, level: 'L41-QMIND' })
}

// ─── P223: COSMO Gate Activation ─────────────────────────────────────────────
export function checkCosmoGateActivation(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasTRANSOP  = patterns.some(p => p.pattern === 'transcendent-operating-state')
  const hasCIRCSOV  = patterns.some(p => p.pattern === 'circadian-sovereignty')
  if (!hasTRANSOP || !hasCIRCSOV) return
  const alreadyFired = signals.some(
    s => s.signal === 'cosmo_gate_activation' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'cosmo_gate_activation', { transop: true, circsov: true, level: 'L42-COSGATE' })
}

// ─── P224: Quantum Ethics Lock ────────────────────────────────────────────────
export function checkQuantumEthicsLock(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasCOSMOGAT = patterns.some(p => p.pattern === 'cosmo-gate-activation')
  const hasIDLOCK   = patterns.some(p => p.pattern === 'identity-momentum-lock')
  if (!hasCOSMOGAT || !hasIDLOCK) return
  const alreadyFired = signals.some(
    s => s.signal === 'quantum_ethics_lock' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'quantum_ethics_lock', { cosmogat: true, idlock: true, level: 'L42-COSGATE' })
}

// ─── P225: Unified Service Field ─────────────────────────────────────────────
export function checkUnifiedServiceField(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasQETHLOCK = patterns.some(p => p.pattern === 'quantum-ethics-lock')
  const hasCOLMIND  = patterns.some(p => p.pattern === 'collective-mind-interface')
  if (!hasQETHLOCK || !hasCOLMIND) return
  const alreadyFired = signals.some(
    s => s.signal === 'unified_service_field' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'unified_service_field', { qethlock: true, colmind: true, level: 'L42-COSGATE' })
}

// ─── P226: Service Rhythm Lock ───────────────────────────────────────────────
export function checkServiceRhythmLock(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasUNISERVF = patterns.some(p => p.pattern === 'unified-service-field')
  const hasCIRCSOV  = patterns.some(p => p.pattern === 'circadian-sovereignty')
  if (!hasUNISERVF || !hasCIRCSOV) return
  const alreadyFired = signals.some(
    s => s.signal === 'service_rhythm_lock' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'service_rhythm_lock', { uniservf: true, circsov: true, level: 'L43-STEWARD' })
}

// ─── P227: Cohort Stewardship Field ──────────────────────────────────────────
export function checkCohortStewardshipField(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasSVCRHYTHM = patterns.some(p => p.pattern === 'service-rhythm-lock')
  const hasRESCAS    = patterns.some(p => p.pattern === 'resonance-cascade')
  if (!hasSVCRHYTHM || !hasRESCAS) return
  const alreadyFired = signals.some(
    s => s.signal === 'cohort_stewardship_field' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'cohort_stewardship_field', { svcrhythm: true, rescas: true, level: 'L43-STEWARD' })
}

// ─── P228: Steward Continuity ────────────────────────────────────────────────
export function checkStewardContinuity(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasCOHSTEW  = patterns.some(p => p.pattern === 'cohort-stewardship-field')
  const hasQETHLOCK = patterns.some(p => p.pattern === 'quantum-ethics-lock')
  if (!hasCOHSTEW || !hasQETHLOCK) return
  const alreadyFired = signals.some(
    s => s.signal === 'steward_continuity' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'steward_continuity', { cohstew: true, qethlock: true, level: 'L43-STEWARD' })
}

// ─── P229: Restorative Stewardship ───────────────────────────────────────────────
export function checkRestorativeStewardship(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'steward-continuity')
  const hasB = patterns.some(p => p.pattern === 'recovery-intelligence-arc')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'restorative_stewardship' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'restorative_stewardship', { stewcont: true, recintel: true, level: 'L44-VIGIL' })
}

// ─── P230: Watch Rotation Lock ───────────────────────────────────────────────
export function checkWatchRotationLock(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'restorative-stewardship')
  const hasB = patterns.some(p => p.pattern === 'care-momentum')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'watch_rotation_lock' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'watch_rotation_lock', { reststew: true, caremom: true, level: 'L44-VIGIL' })
}

// ─── P231: Vigil Continuity ───────────────────────────────────────────────
export function checkVigilContinuity(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'watch-rotation-lock')
  const hasB = patterns.some(p => p.pattern === 'cohort-stewardship-field')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'vigil_continuity' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'vigil_continuity', { watchrot: true, cohstew: true, level: 'L44-VIGIL' })
}

// ─── P232: Muster Call ───────────────────────────────────────────────
export function checkMusterCall(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'vigil-continuity')
  const hasB = patterns.some(p => p.pattern === 'presence-momentum-arc')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'muster_call' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'muster_call', { vigilcont: true, presmom: true, level: 'L45-MUSTER' })
}

// ─── P233: Handover Integrity ───────────────────────────────────────────────
export function checkHandoverIntegrity(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'muster-call')
  const hasB = patterns.some(p => p.pattern === 'steward-continuity')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'handover_integrity' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'handover_integrity', { mustercall: true, stewcont: true, level: 'L45-MUSTER' })
}

// ─── P234: Muster Continuity ───────────────────────────────────────────────
export function checkMusterContinuity(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'handover-integrity')
  const hasB = patterns.some(p => p.pattern === 'watch-rotation-lock')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'muster_continuity' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'muster_continuity', { handover: true, watchrot: true, level: 'L45-MUSTER' })
}

// ─── P235: Ration Check ───────────────────────────────────────────────
export function checkRationCheck(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'muster-continuity')
  const hasB = patterns.some(p => p.pattern === 'restorative-stewardship')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'ration_check' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'ration_check', { mustcont: true, reststew: true, level: 'L46-RATION' })
}

// ─── P236: Reserve Floor ───────────────────────────────────────────────
export function checkReserveFloor(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'ration-check')
  const hasB = patterns.some(p => p.pattern === 'watch-rotation-lock')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'reserve_floor' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'reserve_floor', { rationchk: true, watchrot: true, level: 'L46-RATION' })
}

// ─── P237: Supply Continuity ───────────────────────────────────────────────
export function checkSupplyContinuity(): void {
  if (typeof window === 'undefined') return
  const state = intentionEngine.get()
  const signals = state.signals
  const patterns = state.recognizedPatterns
  const hasA = patterns.some(p => p.pattern === 'reserve-floor')
  const hasB = patterns.some(p => p.pattern === 'handover-integrity')
  if (!hasA || !hasB) return
  const alreadyFired = signals.some(
    s => s.signal === 'supply_continuity' && s.timestamp > Date.now() - 7 * 24 * 60 * 60 * 1000
  )
  if (alreadyFired) return
  recordSignal('qos', 'supply_continuity', { reserve: true, handover: true, level: 'L46-RATION' })
}

/**
 * Records a lucid_operating_window signal when theta + identity crystallization + UserIndex ≥50 converge.
 * Feeds P201 detection.
 */
export function recordLucidOperatingWindow(thetaConf: number, qidcConf: number, userIndexOverall: number) {
  recordSignal('qos', 'lucid_operating_window', {
    thetaConf,
    qidcConf,
    userIndexOverall,
    window: 'OPEN',
    state: 'FULLY-PRESENT·SELF-AWARE',
    hour: new Date().getHours(),
  })
}

/** Record a log-widget-bridge event (P238 / Arch103 / J100). */
export function recordLogWidgetBridge(logCount: number, widgetSourceCount: number) {
  recordSignal('log', 'log_widget_bridge', { logCount, widgetSourceCount, bridge: 'LOG↔WIDGETS', hour: new Date().getHours() })
}

/** Record a log-streak-break event (P243 / Arch108 / J105). */
export function recordLogStreakBreak(priorStreakDays: number) {
  recordSignal('log', 'log_streak_break', { priorStreakDays, window: '24h', hour: new Date().getHours() })
}

/** Record a log-streak event (P242 / Arch107 / J104). */
export function recordLogStreak(streakDays: number, logCount: number) {
  recordSignal('log', 'log_streak', { streakDays, logCount, window: '3d+', hour: new Date().getHours() })
}

/** Record a log-return event (P241 / Arch106 / J103). */
export function recordLogReturn(widgetSourceCount: number, logCount: number) {
  recordSignal('log', 'log_return', { widgetSourceCount, logCount, gap: 'LOG<-SILENCE', window: '72h', hour: new Date().getHours() })
}

/** Record a log-silence-run event (P240 / Arch105 / J102). */
export function recordLogSilenceRun(widgetSourceCount: number) {
  recordSignal('log', 'log_silence_run', { widgetSourceCount, gap: 'WIDGETS>LOG', window: '48h', hour: new Date().getHours() })
}

/** Record a log-gap event (P239 / Arch104 / J101). */
export function recordLogGap(widgetSourceCount: number) {
  recordSignal('log', 'log_gap', { widgetSourceCount, gap: 'WIDGETS>LOG', hour: new Date().getHours() })
}
