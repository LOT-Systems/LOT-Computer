/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { useStore } from '@nanostores/react'
import * as stores from '#client/stores'
import { recordAstrologySignal } from '#client/stores/intentionEngine'
import {
  getAmbientReading,
  getPersonalAstrology,
  type AmbientReading,
} from '#shared/utils/astrology'
import type { Log } from '#shared/types'

const SIGNAL_DATE_KEY = 'astrology_signal_date'

function isSameReading(a: AmbientReading, b: AmbientReading): boolean {
  return (Object.keys(a) as (keyof AmbientReading)[]).every(key => a[key] === b[key])
}

/**
 * Live ambient reading in the user's saved timeZone (the one Logs use),
 * without the personal layer or the QIE signal. Safe to use in any widget.
 */
export function useAmbientReading(): AmbientReading {
  const timeZone = useStore(stores.me)?.timeZone
  const [reading, setReading] = React.useState(() => getAmbientReading(new Date(), timeZone))

  React.useEffect(() => {
    const refresh = () => {
      if (document.hidden) return
      const next = getAmbientReading(new Date(), timeZone)
      // Keep the reference when nothing changed so the tick causes no re-render
      setReading(prev => (isSameReading(prev, next) ? prev : next))
    }
    refresh()
    const id = setInterval(refresh, 60 * 1000)
    // Catch up at once when the tab returns, not at the next tick
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [timeZone])

  return reading
}

/**
 * Full Astrology block state: the ambient reading, its relation to the user's
 * own Logs, and one 'ambient_reading' QIE signal per calendar day.
 */
export function useAstrology(logs: Log[]) {
  const timeZone = useStore(stores.me)?.timeZone
  const reading = useAmbientReading()

  const personal = React.useMemo(
    () => getPersonalAstrology(logs, reading, timeZone),
    [logs, reading, timeZone]
  )

  React.useEffect(() => {
    if (localStorage.getItem(SIGNAL_DATE_KEY) === reading.dateKey) return
    recordAstrologySignal(
      reading.rokuyo,
      reading.moonPhase,
      reading.moonIllumination,
      reading.hourlyZodiac,
      reading.westernZodiac
    )
    localStorage.setItem(SIGNAL_DATE_KEY, reading.dateKey)
  }, [reading])

  return { reading, personal }
}
