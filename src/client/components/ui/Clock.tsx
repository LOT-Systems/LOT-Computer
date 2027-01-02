/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import React from 'react'
import dayjs from '#client/utils/dayjs'

type Props = {
  format: string
  interval?: number
}

export const Clock: React.FC<Props> = ({ format, interval }) => {
  const [state, setState] = React.useState(dayjs().format(format))
  const loop = React.useRef<number>()
  React.useEffect(() => {
    if (loop.current) {
      clearTimeout(loop.current)
    }
    if (interval) {
      // Re-arm on the interval boundary, so a 1s clock ticks exactly with the
      // second instead of polling 10x per second to hide drift.
      const schedule = () => {
        loop.current = window.setTimeout(() => {
          setState(dayjs().format(format))
          schedule()
        }, interval - (Date.now() % interval))
      }
      setState(dayjs().format(format))
      schedule()
    }
    return () => {
      if (loop.current) {
        clearTimeout(loop.current)
      }
    }
  }, [format, interval])
  return <>{state}</>
}
