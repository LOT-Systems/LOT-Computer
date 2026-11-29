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
import { isRouteActive } from '#client/stores/router'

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

// QIE signal throttle — the ambient number is a display, not a user act.
// Recording every cycle (2 generators × ~22s mean countdown ≈ 320 signals/h)
// flooded the 1000-signal QIE buffer within ~3h and evicted real mood /
// memory / self-care signals, skewing dominantModule toward 'calculator'.
// One sample per hour keeps the context channel alive without the noise.
const QRNG_SIGNAL_INTERVAL_MS = 60 * 60 * 1000
let lastQrngSignalAt = 0

function useQuantumNumber(recordsSignal: boolean) {
  const [number, setNumber] = React.useState(() => quantumRandom(0, 99))
  const [remaining, setRemaining] = React.useState(() => pickCountdown())
  const remainingRef = React.useRef(remaining)

  React.useEffect(() => {
    const iv = setInterval(() => {
      // background-work-off-tab doctrine: no re-renders while unseen.
      if (document.hidden || !isRouteActive('system')) return
      const prev = remainingRef.current
      if (prev <= 1) {
        const next = quantumRandom(0, 99)
        const nextCountdown = pickCountdown()
        remainingRef.current = nextCountdown
        setNumber(next)
        setRemaining(nextCountdown)
        const now = Date.now()
        if (recordsSignal && now - lastQrngSignalAt >= QRNG_SIGNAL_INTERVAL_MS) {
          lastQrngSignalAt = now
          recordSignal('calculator', 'quantum_random', { value: next, interval: nextCountdown })
        }
      } else {
        remainingRef.current = prev - 1
        setRemaining(prev - 1)
      }
    }, 1000)

    return () => clearInterval(iv)
  }, [recordsSignal])

  return { number, remaining }
}

export function QuantumRandomWidget() {
  const a = useQuantumNumber(true)
  const b = useQuantumNumber(false)
  const [showPair, setShowPair] = React.useState(() => Math.random() < 0.5)

  React.useEffect(() => {
    const iv = setInterval(() => {
      if (document.hidden || !isRouteActive('system')) return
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
