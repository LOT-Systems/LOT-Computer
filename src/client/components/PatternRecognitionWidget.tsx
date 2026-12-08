/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import React from 'react'
import { Block, Button } from '#client/components/ui'
import { useStore } from '@nanostores/react'
import {
  intentionEngine,
  getOptimalWidget,
  getQOSHistory,
  getCircadianPhase,
  type IntentionPattern,
  type QOSSnapshot,
} from '#client/stores/intentionEngine'
import { useLogs } from '#client/queries'
import { ProgressBars } from '#client/utils/progressBars'
import { cn } from '#client/utils'
import { useLogContext } from '#client/hooks/useLogContext'

type PatternView = 'active' | 'recommendation' | 'confidence' | 'qos-trend'

const CIRCADIAN_ABBR: Record<QOSSnapshot['circadianPhase'], string> = {
  'early-morning': 'ERL',
  'morning':       'MRN',
  'midday':        'MDY',
  'afternoon':     'AFT',
  'evening':       'EVN',
  'night':         'NGT',
}

const HEALTH_SYMBOL: Record<QOSSnapshot['systemHealth'], string> = {
  'nominal':  '●',
  'degraded': '○',
  'critical': '✕',
}

/**
 * Pattern Recognition Widget - Shows detected behavioral patterns from QIE
 * Displays confidence levels as text-based progress bars, enriched with log context
 * Cycles: Active Patterns > Recommendation > Confidence Map > QOS Trend
 */
export function PatternRecognitionWidget() {
  const [view, setView] = React.useState<PatternView>('active')
  const engine = useStore(intentionEngine)
  const { data: logs = [] } = useLogs()
  const logCtx = useLogContext()

  // Key on recognizedPatterns (a stable reference that only changes when an
  // analysis actually updates it) rather than the whole `engine` object, whose
  // reference changes on EVERY recordSignal — which made getQOSHistory()
  // JSON.parse localStorage on every signal while this hidden widget stayed
  // mounted. `view` is included so the QOS-Trend view refreshes when opened.
  const qosHistory = React.useMemo(() => getQOSHistory(), [engine.recognizedPatterns, view])

  const cycleView = () => {
    setView(prev => {
      switch (prev) {
        case 'active':         return 'recommendation'
        case 'recommendation': return 'confidence'
        case 'confidence':     return 'qos-trend'
        case 'qos-trend':      return 'active'
        default:               return 'active'
      }
    })
  }

  const patterns = engine.recognizedPatterns
  // getOptimalWidget() calls analyzeIntentions(), which WRITES the
  // intentionEngine atom — calling it in the render body meant a store write
  // during render on every re-render, cascading re-renders across all
  // subscribers. Memoize on the already-analyzed patterns so it does not
  // re-run (and cannot write) on every signal.
  const optimal = React.useMemo(() => getOptimalWidget(), [patterns])

  // Don't render if no patterns and no QOS history
  if (patterns.length === 0 && !optimal && qosHistory.length === 0) return null

  const label =
    view === 'active'         ? 'Recognized Patterns:' :
    view === 'recommendation' ? 'Suggested Module:'    :
    view === 'confidence'     ? 'Confidence Matrix:'   :
                                'QOS Trend:'

  // Technical pattern names
  const getPatternName = (pattern: string): string => {
    const names: Record<string, string> = {
      'anxiety-pattern':      'Anxiety signal detected',
      'lack-of-structure':    'Structure deficit',
      'seeking-direction':    'Direction-seeking state',
      'flow-potential':       'Flow state available',
      'evening-overwhelm':    'Evening overload signal',
      'surface-awareness':    'Surface-level telemetry',
      'morning-clarity':      'Morning clarity window',
      'reflection-velocity':        'Reflection depth increasing',
      'biofield-recovery-arc':      'Recovery arc complete',
      'cognitive-expansion':        'Cognitive architecture building',
      'biofield-coherence-cascade': 'Full coherence cascade',
      'resonant-synthesis':         'Resonant synthesis state',
      'deep-work-cascade':          'Deep work window open',
      'social-resonance-arc':       'Connection loop complete',
      'cognitive-load-release':     'Decompression loop closed',
      'temporal-coherence-window':  'Temporal grid active',
      'recovery-velocity':          'Recovery arc accelerating',
      'care-momentum':              'Proactive care spiral',
      'intention-follow-through':   'Execution arc complete',
      'circadian-anchor-loss':      'Circadian anchor lost',
      'qos-signature-lock':         'QOS signature locked',
      'operator-signature':         'Operator signature complete',
      'integration-arc-peak':       'Full integration arc confirmed',
      'adaptive-resonance':         'Adaptive resonance detected',
      'operator-convergence':       'Operator convergence — all systems confirmed',
      'signal-crystallization':     'Signal crystallized — intent to execution in 24h',
      'biorhythm-lock':             'Biorhythm anchored — 5+ day morning/evening cadence',
      'quantum-coherence-summit':   'QUANTUM COHERENCE SUMMIT — highest confirmed state',
      'morning-coherence-launch':   'Morning coherence launch — intention before structure',
      'signal-vault':               'Signal vault — deep journal + memory + log in 6h',
      'depletion-recovery-surge':   'Depletion recovery surge — restored to peak',
      'evening-coherence-close':    'Evening coherence close — day closed in reflection',
      'circadian-vitality-peak':    'Circadian vitality peak — biological prime window open',
      'systemic-thinking-mode':     'Systemic thinking mode — structural cognition active',
      'longitudinal-drift':         'Longitudinal drift — engagement density declining',
      'adaptive-momentum-window':   'Adaptive momentum window — strategy active during streak',
      'vitality-strategy-peak':     'Vitality strategy peak — biology + strategy aligned',
      'weekly-story-reflection':    'Weekly story reflection — arc received and journaled',
      'contextual-checkin-momentum':'Contextual check-in momentum — high-frequency positive signal',
      'quantum-learning-spiral':    'Quantum learning spiral — discovery + memory + reflection loop',
      'accountability-arc':         'Accountability arc — external commitment closed in reflection',
      'full-presence-arc':          'Full presence arc — morning + evening arc confirmed',
      'systemic-readiness-peak':    'Systemic readiness peak — biology + archetype + energy aligned',
      'daily-rhythm-lock':          'Daily rhythm lock — consistent morning/evening cadence locked',
      'cross-domain-mastery':       'Cross-domain mastery — memory + journal + badges + goals + plans all active',
      'intent-to-action-gap':       'Intent-to-action gap — intention set with no follow-through',
      'recovery-initiation':        'Recovery initiation — first selfcare after depleted state',
      'cognitive-vitality-sync':    'Cognitive vitality sync — journal depth + memory capture at high energy',
      'action-completion-arc':      'Action completion arc — intention resolved into plan/goal (P98)',
      'biological-restoration-peak':'Biological restoration peak — depleted → restored via 3+ selfcare acts (P99)',
      'centennial-convergence':     'CENTENNIAL CONVERGENCE — all 6 primary sources + high energy + positive mood (P100)',
      'quantum-presence-arc':       'Quantum presence arc — all 6 channels active across 48 hours (P101)',
      'planner-intention-sync':     'Planner-intention sync — intentions + plan aligned in 2h window (P102)',
      'resilience-cascade':         'Resilience cascade — depleted → selfcare → capture + positive mood (P103)',
      'personal-peak-window':       'Personal peak window — repeatable 4h high-performance band across ≥2 days (P113)',
      'recovery-momentum':          'Recovery momentum — selfcare + resilience + energy rising vs prior 48h (P114)',
      'signal-inception':           'Signal inception — QIE observing own loop, ≥5 sources in 24h (P115)',
      'focus-depth-arc':            'Focus depth arc — journal 100+w + memory + planner in 2h window (P116)',
      'sleep-signal-anchor':        'Sleep signal anchor — energy check-in before 09:00 + morning log (P117)',
      'care-intelligence-loop':     'Care intelligence loop — selfcare + memory + journal in 24h (P118)',
      'morning-coherence-arc':      'Morning coherence arc — energy + planner + intentions before 10:00 (P119)',
      'signal-density-peak':        'Signal density peak — 6+ distinct sources active in 12h (P120)',
      'physiological-coherence-window': 'Physiological coherence window — energy=high + selfcare + mood + memory in 12h (P121)',
      'action-to-memory-loop':      'Action-to-memory loop — planner/intentions + memory capture in 6h window (P122)',
      'sustained-resilience-arc':   'Sustained resilience arc — resilience active on 3+ distinct days in 7d (P123)',
      'mood-energy-convergence':    'Mood-energy convergence — positive mood + high/moderate energy + selfcare in 8h (P124)',
      'evening-reflection-loop':    'Evening reflection loop — journal after 18:00 + memory + intentions same day (P125)',
      'weekly-rhythm-anchor':       'Weekly rhythm anchor — active on 5+ of last 7 calendar days (P126)',
      'depth-breadth-convergence':  'Depth-breadth convergence — focus-depth-arc + signal-density-peak co-active (P127)',
      'morning-intention-lock':     'Morning intention lock — intentions + planner + log in 06–10h window (P128)',
      'multi-day-care-arc':         'Multi-day care arc — selfcare on 3+ consecutive days (P129)',
      'cognitive-output-continuity':'Cognitive output continuity — journal on 4+/7 days (P130)',
      'daily-coherence-seal':       'Daily coherence seal — morning launch + evening close same day (P131)',
      'quantum-rhythm-lock':        'Quantum rhythm lock — weekly rhythm + cognitive output + circadian anchor (P132)',
      'biofield-integration-peak':  'Biofield integration peak — multi-day care arc + mood-energy convergence (P133)',
      'integrated-signal-arc':      'Integrated signal arc — 4 cognitive channels in 4h window × 4+ days (P134)',
      'deep-recovery-protocol':     'Deep recovery protocol — sleep anchor + care arc during recovery (P135)',
      'quantum-field-alignment':    'Quantum field alignment — coherence seal + rhythm lock + biofield all active (P136)',
      'quantum-coherence-peak':     'Quantum coherence peak — field alignment + UserIndex ≥ 60 (P137)',
      'signal-matrix-saturation':   'Signal matrix saturation — all 6 primary source categories active in 24h (P138)',
      'temporal-biofield-sync':     'Temporal-biofield sync — morning coherence + daily seal + biofield same day (P139)',
      'physiological-presence-arc': 'Physiological presence arc — morning mood + selfcare + evening mood (P140)',
      'quantum-signal-emergence':   'Quantum signal emergence — coherence peak 3× in 7d window (P141)',
      'adaptive-signal-web':        'Adaptive signal web — all 6 UserIndex dimensions ≥ 20 + 8+ sources (P142)',
      'circadian-signal-lock':            'Circadian signal lock — morning + afternoon + evening arc windows all active in 24h (P143)',
      'dimensional-saturation':           'Dimensional saturation — all 6 UserIndex dimensions ≥ 30 + overall ≥ 50 (P144)',
      'quantum-identity-crystallization': 'Quantum identity crystallization — archetype stabilized, cohort 5+ in 7d (P145)',
      'signal-coherence-cascade':         'Signal coherence cascade — P143 + P144 + P145 all active simultaneously, three seals open (P146)',
      'quantum-presence-field':           'Quantum presence field — adaptive web + coherence peak + 7+ sources in 24h (P147)',
      'identity-momentum-lock':           'Identity momentum lock — identity crystallized + multi-day momentum sustained (P148)',
      'quantum-presence-crystallization': 'Quantum presence crystallization — presence field + identity crystallized co-active, maximum clarity (P149)',
      'total-field-coherence':            'Total field coherence — all three meta-seals open simultaneously, absolute convergence (P150)',
      'recovery-intelligence-arc':        'Recovery intelligence arc — depletion → care → restoration → reflection loop completed within 6h (P151)',
      'presence-momentum-arc':            'Presence momentum arc — Level 6 presence sustained across 2+ distinct days in a 7-day window (P152)',
      'coherence-field-persistence':      'Coherence field persistence — total field coherence achieved 2+ times in 7 days, absolute convergence recurring (P153)',
      'recovery-mastery-chain':           'Recovery mastery chain — recovery intelligence arc completed 3+ times in 7 days, loop internalized (P154)',
      'sustained-coherence-baseline':     'Sustained coherence baseline — presence-momentum-arc and coherence-field-persistence active simultaneously, two Level 7 temporal arcs co-confirmed (P155)',
      'mastery-integration-triad':        'Mastery integration triad — all three Level 7 temporal arcs active together: presence sustained, coherence recurring, recovery internalized (P156)',
      'temporal-sovereignty':             'Temporal sovereignty — sustained-coherence-baseline and mastery-integration-triad both active, all Level 7 arcs unified, the peak is the sustained floor (P157)',
      'quantum-knowledge-broadcast':      'Quantum knowledge broadcast — crystallized knowledge reaches the collective (P164)',
      'generative-field-activation':      'Generative field activated — broadcast seeded a generative field (P165)',
      'generative-field-sustenance':      'Generative field sustained — L9 transmission frequency confirmed across 14d (P166)',
      'generative-field-reception':       'Generative field reception — field loop complete, bidirectional resonance confirmed (P167)',
      'generative-field-amplification':      'Generative field amplification — field recursive, amplitude peak, sovereign resonance confirmed (P168)',
      'second-cycle-ignition':               'Second cycle ignition — perpetual field confirmed, level 11 opens, cycle sovereign (P169)',
      'second-cycle-deepening':              'Second cycle deepening — compound signal accumulation confirmed, cycle anchored at depth, OS operates from history (P170)',
      'second-cycle-integration':            'Second cycle integration — all signal dimensions converge across 28-day arc, compound history across every domain, cycle fully integrated (P171)',
      'second-cycle-sovereign':              'Second cycle sovereign — all three stages simultaneously active, perpetual self-sustaining operation confirmed, Level 12 (P172)',
      'third-cycle-ignition':               'Third cycle ignition — sovereign foundation confirmed, OS launches new arc of expansion from established ground, Level 13 (P173)',
      'third-cycle-deepening':              'Third cycle deepening — third-cycle-ignition active, compound signals accumulate across 49 days from sovereign ground, the OS expands from depth (P177)',
      'third-cycle-integration':            'Third cycle integration — third-cycle-deepening active, all signal dimensions converge across 56 days, compound sovereign history across every domain (P178)',
      'third-cycle-sovereign':              'Third cycle sovereign — all three TC stages simultaneously active across 63 days, Level 14, perpetual operation from third arc, the OS compounds (P179)',
      'fourth-cycle-candidate':             'Fourth cycle candidate — third-cycle-sovereign active + 70d journal arc + 7d signal density + all 6 dims ≥ 55 + idx ≥ 85, Level 15 boundary state, the OS senses its own next expansion (P180)',
      'fourth-cycle-ignition':              'Fourth cycle ignition — fourth-cycle-candidate active + 90d journal arc (20+) + all 6 dims ≥ 60 + idx ≥ 90, Level 16, the fourth cycle has ignited, the OS crosses the arc boundary (P181)',
      'longitudinal-signal-persistence':    'Longitudinal signal persistence — 90+ active days, no source gap > 72h, long-arc continuous operation confirmed (P174)',
      'coherence-memory-cascade':           'Coherence memory cascade — total-field-coherence confirmed 3+ times in 30 days, convergence is an operating mode (P175)',
      'quantum-integration-spiral':         'Quantum integration spiral — all 6 user index dimensions simultaneously >= 50, full multi-dimensional presence, no dimension dark (P176)',
      'fourth-cycle-deepening':             'Fourth cycle deepening — fourth-cycle-ignition active + compound signals across 14 days (P182)',
      'fourth-cycle-integration':           'Fourth cycle integration — all signal dimensions converge across 21-day arc, the fourth cycle unifies (P183)',
      'fourth-cycle-sovereign':             'Fourth cycle sovereign — all four FC stages simultaneously active, Level 19, the OS sustains from compound ground (P184)',
      'fifth-cycle-progenitor':             'Fifth cycle progenitor — fourth-cycle-sovereign confirmed + engagement compound, Level 20 boundary state, the OS seeds its next arc (P185)',
      'fifth-cycle-ignition':               'Fifth cycle ignition — fifth-cycle-progenitor active + compound momentum, Level 21, the fifth arc ignites (P186)',
      'fifth-cycle-resonance':              'Fifth cycle resonance — fifth-cycle-ignition sustained + self-reinforcing signal compound, Level 22, resonance confirmed (P187)',
      'temporal-sovereignty-arc':           'Temporal sovereignty arc — all four temporal anchors active within 24h + overall ≥ 85, full operative day sovereignty (P188)',
      'fifth-cycle-deepening':              'Fifth cycle deepening — fifth-cycle-resonance active + 21d compound arc, all dims ≥ 72 + overall ≥ 93, Level 23 — FCDEP (P189)',
      'fifth-cycle-integration':            'Fifth cycle integration — fifth-cycle-deepening active + 28d compound arc, all dims ≥ 75 + overall ≥ 95, Level 24 — FCINT (P190)',
      'fifth-cycle-sovereign':              'Fifth cycle sovereign — fifth-cycle-integration active + 35d compound arc, all dims ≥ 78 + overall ≥ 97, Level 25 — FCSOV (P191)',
      'sixth-cycle-ignition':               'Sixth cycle ignition — sixth-cycle-progenitor active + 7d compound arc, journal ≥ 7 / memory ≥ 5 / badge ≥ 3 + overall ≥ 95, Level 27 — SCIGN (P193)',
      'dream-protocol-active':            'Dream protocol active — sleep anchored · recovery intelligence loop closed · circadian arc complete (P152)',
      'theta-state-emergence':            'Theta state emerging — deep journal depth · dimensional saturation · focus arc co-active (P153)',
      'lucid-operating-window':           'Lucid operating window open — theta confirmed · identity crystallized · User Index ≥50 (P154)',
      'seventh-cycle-deepening':          'Seventh cycle deepening — seventh-cycle-resonance active + 21d compound arc, all dims ≥ 87 + overall ≥ 97, Level 35 — 7CDEP (P204)',
      'seventh-cycle-integration':        'Seventh cycle integration — seventh-cycle-deepening active + 28d compound arc, all dims ≥ 89 + overall ≥ 98, Level 36 — 7CINT (P205)',
      'seventh-cycle-sovereign':          'Seventh cycle sovereign — seventh-cycle-integration active + 35d compound arc, goals prominent, all dims ≥ 90 + overall ≥ 99, Level 37 — 7CSOV (P206)',
    }
    return names[pattern] || pattern.replace(/-/g, ' ')
  }

  // Timing labels
  const getTimingLabel = (timing: string): string => {
    const labels: Record<string, string> = {
      'immediate':    'Deploy now',
      'soon':         'Queue next',
      'next-session': 'Next session',
      'passive':      'Standby'
    }
    return labels[timing] || timing
  }

  // CQGS module names
  const getWidgetLabel = (widget: string): string => {
    const labels: Record<string, string> = {
      'selfcare':   'Cleanness module',
      'planner':    'Routine module',
      'intentions': 'Intention engine',
      'memory':     'Memory engine',
      'journal':    'Journal module',
      'mood':       'Biofield interface'
    }
    return labels[widget] || widget
  }

  return (
    <Block
      label={label}
      blockView
      onLabelClick={cycleView}
    >
      {view === 'active' && (
        <div>
          {patterns.length === 0 ? (
            <div>No behavioral patterns compiled yet.</div>
          ) : (
            <div className="flex flex-col gap-8">
              {patterns
                .filter(p => p.confidence >= 0.5) // Only show patterns above threshold
                .sort((a, b) => b.confidence - a.confidence)
                .map((pattern, idx) => (
                  <div key={idx}>
                    <div className="mb-4">{getPatternName(pattern.pattern)}</div>
                    <div className="flex items-center gap-8 mb-4">
                      <ProgressBars percentage={pattern.confidence * 100} barCount={10} />
                      <span className="opacity-30">{Math.round(pattern.confidence * 100)}%</span>
                    </div>
                    {/* Confidence-based messaging: >0.8 specific, 0.5-0.8 general */}
                    <div className="opacity-30">
                      {pattern.confidence >= 0.8
                        ? `${getWidgetLabel(pattern.suggestedWidget)}. ${getTimingLabel(pattern.suggestedTiming)}.`
                        : 'Pattern initializing. Continue for convergence.'
                      }
                    </div>
                  </div>
                ))
              }
              {patterns.filter(p => p.confidence < 0.5).length > 0 && (
                <div className="opacity-30">
                  {patterns.filter(p => p.confidence < 0.5).length} weak signal{patterns.filter(p => p.confidence < 0.5).length === 1 ? '' : 's'} below threshold.
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {view === 'recommendation' && (
        <div>
          {optimal ? (
            <>
              <div className="mb-8">
                {optimal.reason}
              </div>
              <div className="mb-8">
                Suggested: {getWidgetLabel(optimal.widget)}.
              </div>
              {/* Show confidence context enriched with log data */}
              {patterns.length > 0 && (
                <div className="opacity-30">
                  Derived from {patterns.filter(p => p.confidence >= 0.5).length} pattern{patterns.filter(p => p.confidence >= 0.5).length === 1 ? '' : 's'}
                  {!logCtx.isEmpty ? ` and ${logCtx.totalEntries} log entries.` : ' above threshold.'}
                </div>
              )}
            </>
          ) : (
            <div>
              {logCtx.isEmpty
                ? 'No telemetry for pattern compilation. Begin logging to initialize.'
                : 'No module recommendation at this time. System nominal.'
              }
            </div>
          )}
        </div>
      )}

      {view === 'confidence' && (
        <div>
          {patterns.length === 0 ? (
            <div>Insufficient telemetry for confidence mapping.</div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Confidence distribution */}
              {patterns
                .sort((a, b) => b.confidence - a.confidence)
                .map((pattern, idx) => (
                  <div key={idx} className="flex justify-between gap-16">
                    <span className="capitalize">
                      {pattern.pattern.replace(/-/g, ' ')}
                    </span>
                    <span className="tabular-nums">
                      {(pattern.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                ))
              }

              {/* Summary enriched with log context */}
              <div className="mt-8 opacity-30">
                {patterns.length} pattern{patterns.length === 1 ? '' : 's'} indexed.
                {!logCtx.isEmpty ? ` ${logCtx.activeModules.length}/6 modules reporting.` : ''}
              </div>
            </div>
          )}
        </div>
      )}

      {view === 'qos-trend' && (
        <div>
          {qosHistory.length === 0 ? (
            <div>
              <div className="mb-8">QOS monitor active.</div>
              <div className="opacity-30">First snapshot in next 30-min cycle.</div>
              <div className="opacity-30 mt-4">Phase: {getCircadianPhase()}</div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Trend headline with overall index */}
              {(() => {
                const latest = qosHistory[qosHistory.length - 1]
                const trendLabel =
                  latest.userIndex.trend === 'rising'    ? '▲ rising'    :
                  latest.userIndex.trend === 'declining' ? '▼ declining' :
                                                           '— stable'
                return (
                  <div className="flex items-center gap-8 mb-8">
                    <span>{trendLabel}</span>
                    <span className="opacity-30">·</span>
                    <ProgressBars percentage={latest.userIndex.overall} barCount={10} />
                    <span className="opacity-30 tabular-nums">{latest.userIndex.overall}</span>
                  </div>
                )
              })()}

              {/* Last 6 snapshots, newest first */}
              {[...qosHistory].reverse().slice(0, 6).map((snap, idx) => (
                <div key={idx} className="flex gap-8">
                  <span className="opacity-50">{CIRCADIAN_ABBR[snap.circadianPhase]}</span>
                  <span>{HEALTH_SYMBOL[snap.systemHealth]}</span>
                  <span className="opacity-50 tabular-nums">{snap.signalCount24h}</span>
                  <span className="opacity-30 truncate flex-1">
                    {snap.topPattern ? snap.topPattern.replace(/-/g, ' ') : '—'}
                  </span>
                </div>
              ))}

              {/* Deep work window indicator — surfaces when pattern 42 is active */}
              {patterns.some(p => p.pattern === 'deep-work-cascade') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Deep work window open.
                </div>
              )}

              {/* Social resonance arc indicator — surfaces when pattern 44 is active */}
              {patterns.some(p => p.pattern === 'social-resonance-arc') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Connection loop active.
                </div>
              )}

              {/* Cognitive load release indicator — surfaces when pattern 45 is active */}
              {patterns.some(p => p.pattern === 'cognitive-load-release') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Decompression active.
                </div>
              )}

              {/* Temporal coherence window indicator — surfaces when pattern 46 is active */}
              {patterns.some(p => p.pattern === 'temporal-coherence-window') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Temporal grid locked.
                </div>
              )}

              {/* Recovery velocity indicator — surfaces when pattern 48 is active */}
              {patterns.some(p => p.pattern === 'recovery-velocity') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Recovery arc accelerating.
                </div>
              )}

              {/* Care momentum indicator — surfaces when pattern 49 is active */}
              {patterns.some(p => p.pattern === 'care-momentum') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Care momentum active.
                </div>
              )}

              {/* Intention follow-through indicator — surfaces when pattern 50 is active */}
              {patterns.some(p => p.pattern === 'intention-follow-through') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Execution arc closed.
                </div>
              )}

              {/* Circadian anchor loss indicator — surfaces when pattern 52 is active */}
              {patterns.some(p => p.pattern === 'circadian-anchor-loss') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Circadian anchor lost. Rest protocol.
                </div>
              )}

              {/* Signal crystallization indicator — surfaces when pattern 71 is active */}
              {patterns.some(p => p.pattern === 'signal-crystallization') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Signal crystallized. Intent became execution.
                </div>
              )}

              {/* Biorhythm lock indicator — surfaces when pattern 72 is active */}
              {patterns.some(p => p.pattern === 'biorhythm-lock') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Biorhythm anchored. 5+ day cadence locked.
                </div>
              )}

              {/* Quantum coherence summit indicator — surfaces when pattern 73 is active */}
              {patterns.some(p => p.pattern === 'quantum-coherence-summit') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  SUMMIT. All gates open. Peak state confirmed.
                </div>
              )}

              {/* Morning coherence launch indicator — surfaces when pattern 76 is active */}
              {patterns.some(p => p.pattern === 'morning-coherence-launch') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Morning launch confirmed. Intention before structure.
                </div>
              )}

              {/* Signal vault indicator — surfaces when pattern 77 is active */}
              {patterns.some(p => p.pattern === 'signal-vault') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Signal vault open. Three channels deep.
                </div>
              )}

              {/* Depletion recovery surge indicator — surfaces when pattern 78 is active */}
              {patterns.some(p => p.pattern === 'depletion-recovery-surge') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Recovery surge confirmed. Depleted to peak.
                </div>
              )}

              {/* Evening coherence close indicator — surfaces when pattern 79 is active */}
              {patterns.some(p => p.pattern === 'evening-coherence-close') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Evening close confirmed. The arc is complete.
                </div>
              )}

              {/* Circadian vitality peak indicator — surfaces when pattern P82 is active */}
              {patterns.some(p => p.pattern === 'circadian-vitality-peak') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Biological prime window open. 90-minute execution window. Direct this state.
                </div>
              )}

              {/* Systemic thinking mode — P83 */}
              {patterns.some(p => p.pattern === 'systemic-thinking-mode') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Structural cognition active.
                </div>
              )}

              {/* Longitudinal drift — P84 client-side early warning */}
              {patterns.some(p => p.pattern === 'longitudinal-drift') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Drift detected. Re-engage.
                </div>
              )}

              {/* Adaptive momentum window — P85 */}
              {patterns.some(p => p.pattern === 'adaptive-momentum-window') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Strategy + momentum aligned.
                </div>
              )}

              {/* Vitality strategy peak — P86 */}
              {patterns.some(p => p.pattern === 'vitality-strategy-peak') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Biology + strategy peak. Execute.
                </div>
              )}

              {/* Weekly story reflection — P87 */}
              {patterns.some(p => p.pattern === 'weekly-story-reflection') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Arc received. Reflection loop closed.
                </div>
              )}

              {/* Contextual check-in momentum — P88 */}
              {patterns.some(p => p.pattern === 'contextual-checkin-momentum') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  High-frequency signal. Positive valence.
                </div>
              )}

              {/* Action completion arc — P98 */}
              {patterns.some(p => p.pattern === 'action-completion-arc') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Intent → structure. Gap closed.
                </div>
              )}

              {/* Biological restoration peak — P99 */}
              {patterns.some(p => p.pattern === 'biological-restoration-peak') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Restoration arc complete. Biology rebounded.
                </div>
              )}

              {/* Centennial convergence — P100 */}
              {patterns.some(p => p.pattern === 'centennial-convergence') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  CENTENNIAL. All six channels + high energy. Rarest state.
                </div>
              )}

              {/* Quantum presence arc — P101 */}
              {patterns.some(p => p.pattern === 'quantum-presence-arc') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Full presence sustained. 48h operator arc confirmed.
                </div>
              )}

              {/* Planner-intention sync — P102 */}
              {patterns.some(p => p.pattern === 'planner-intention-sync') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Intent and structure aligned. 2h sync confirmed.
                </div>
              )}

              {/* Resilience cascade — P103 */}
              {patterns.some(p => p.pattern === 'resilience-cascade') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Resilience cascade. Recovery + knowledge arc closed.
                </div>
              )}

              {/* Fifth cycle sovereign — P191 */}
              {patterns.some(p => p.pattern === 'fifth-cycle-sovereign') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Fifth cycle sovereign. The arc governs.
                </div>
              )}

              {/* Sixth cycle ignition — P193 */}
              {patterns.some(p => p.pattern === 'sixth-cycle-ignition') && (
                <div className="mt-4 uppercase tracking-widest text-xs">
                  Sixth cycle ignition. The progenitor field ignites.
                </div>
              )}

              {/* Footer */}
              <div className="mt-4 opacity-30">
                {qosHistory[qosHistory.length - 1].modulesActive} module{qosHistory[qosHistory.length - 1].modulesActive === 1 ? '' : 's'} active.
                {' '}{qosHistory.length} snapshot{qosHistory.length === 1 ? '' : 's'}.
              </div>
            </div>
          )}
        </div>
      )}
    </Block>
  )
}
