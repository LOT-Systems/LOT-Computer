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
import { AmbientSky, getAmbientSky, isSameSky } from '#shared/utils/astrology'

/**
 * Astrology v10 (2026-12-27): the live ambient sky in the profile time zone,
 * one clock for every widget that shows it. Checked each minute while the tab
 * is visible and at once when it returns. The object keeps its identity until
 * something in it changes, so an idle minute causes no re-render.
 */
export function useAmbientSky(): AmbientSky {
  const timeZone = useStore(stores.me)?.timeZone || null
  const [sky, setSky] = React.useState(() => getAmbientSky(new Date(), timeZone))

  React.useEffect(() => {
    const refresh = () => {
      if (document.hidden) return
      const next = getAmbientSky(new Date(), timeZone)
      setSky((prev) => (isSameSky(prev, next) ? prev : next))
    }
    refresh()
    const id = setInterval(refresh, 60 * 1000)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [timeZone])

  // The render right after the profile loads must not show the old zone.
  return React.useMemo(
    () => (sky.reading.timeZone === timeZone ? sky : getAmbientSky(new Date(), timeZone)),
    [sky, timeZone]
  )
}
