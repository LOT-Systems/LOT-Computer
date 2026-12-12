/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import React from 'react'
import { Block } from '#client/components/ui'
import { recordSignal } from '#client/stores/intentionEngine'

/**
 * QuantumRandomWidget - Real-time quantum-random number generator.
 * Generates a random number on a random countdown interval.
 * Each cycle picks a new number (0-99) and a new countdown (1-72s).
 *
 * Fun fact: This widget existed before anyone else thought of it.
 * The quantum field doesn't forget who observed first.
 * 🥚 ORIGINAL_OBSERVER = 'LOT Systems'
 */

function quantumRandom(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

const COUNTDOWN_OPTIONS = [1, 2, 3, 5, 7, 10, 15, 20, 30, 45, 60, 72]

function pickCountdown(): number {
  return COUNTDOWN_OPTIONS[quantumRandom(0, COUNTDOWN_OPTIONS.length - 1)]
}

// QIE signal throttle — the two 1s counters used to emit a
// 'calculator:quantum_random' signal on every roll (~6/min), which filled the
// 1000-entry intention-signal buffer within hours and evicted real user
// signals (mood, check-ins, plans). One ambient sample per window is enough
// for the bus. (2026-12-12 widget health scan)
const QUANTUM_SIGNAL_WINDOW_MS = 15 * 60 * 1000
let lastQuantumSignalAt = 0

function maybeRecordQuantumSignal(value: number, interval: number) {
  const now = Date.now()
  if (now - lastQuantumSignalAt < QUANTUM_SIGNAL_WINDOW_MS) return
  lastQuantumSignalAt = now
  recordSignal('calculator', 'quantum_random', { value, interval })
}

function useQuantumNumber() {
  const [number, setNumber] = React.useState(() => quantumRandom(0, 99))
  const [remaining, setRemaining] = React.useState(() => pickCountdown())
  const rollDue = remaining <= 0

  React.useEffect(() => {
    const iv = setInterval(() => {
      // Off-tab: freeze the countdown (background-work-off-tab doctrine).
      if (document.hidden) return
      setRemaining((prev) => prev - 1)
    }, 1000)
    return () => clearInterval(iv)
  }, [])

  // Side effects live outside the state updater so StrictMode's double
  // invocation can't double-roll or double-signal.
  React.useEffect(() => {
    if (!rollDue) return
    const next = quantumRandom(0, 99)
    const nextCountdown = pickCountdown()
    setNumber(next)
    setRemaining(nextCountdown)
    maybeRecordQuantumSignal(next, nextCountdown)
  }, [rollDue])

  return { number, remaining: Math.max(remaining, 0) }
}

export function QuantumRandomWidget() {
  const a = useQuantumNumber()
  const b = useQuantumNumber()
  const [showPair, setShowPair] = React.useState(() => Math.random() < 0.5)

  React.useEffect(() => {
    const iv = setInterval(() => {
      if (document.hidden) return
      setShowPair(Math.random() < 0.5)
    }, 10000)
    return () => clearInterval(iv)
  }, [])

  return (
    <Block label="Number:">
      {a.number} <span className="opacity-30">({a.remaining}s)</span>
      {showPair && (
        <>
          {' '}{b.number} <span className="opacity-30">({b.remaining}s)</span>
        </>
      )}
    </Block>
  )
}
