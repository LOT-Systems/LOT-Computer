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
import {
  getZodiacHourRange,
  ROKUYO_MEANING,
  type AmbientReading,
  type PersonalAstrology,
} from '#shared/utils/astrology'

type Props = {
  reading: AmbientReading
  personal: PersonalAstrology
}

/**
 * Astrology block content. One line of ambient conditions; tap to open the
 * detail: what the day means and how it relates to the user's own Logs.
 */
export const AstrologyReading: React.FC<Props> = ({ reading, personal }) => {
  const isTimeFormat12h = useStore(stores.isTimeFormat12h)
  const [isOpen, setIsOpen] = React.useState(false)

  const formatHours = (animal: string) => {
    const range = getZodiacHourRange(animal)
    if (!range) return ''
    const format = (hour: number) =>
      isTimeFormat12h
        ? `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`
        : `${String(hour).padStart(2, '0')}:00`
    return `${format(range.start)}–${format(range.end)}`
  }

  const summary = [
    reading.westernZodiac,
    reading.hourlyZodiac,
    reading.rokuyo,
    `${reading.moonPhase} (${reading.moonIllumination}%)`,
  ].filter(Boolean).join(' • ')

  const { peakHour, phaseMood } = personal

  return (
    <div className="cursor-pointer" onClick={() => setIsOpen(open => !open)}>
      <div>{summary}</div>
      {isOpen && (
        <div className="mt-8 opacity-60">
          <div>{reading.hourlyZodiac} hour: {formatHours(reading.hourlyZodiac)}</div>
          {reading.rokuyo && <div>{reading.rokuyo}: {ROKUYO_MEANING[reading.rokuyo]}</div>}
          {peakHour && (
            <div>
              Your hour: {peakHour.animal}, {formatHours(peakHour.animal)} ({peakHour.count} of {personal.entries} entries)
            </div>
          )}
          {phaseMood && (
            <div>
              Under {reading.moonPhase}: mostly {phaseMood.state} ({phaseMood.count} of {phaseMood.total} check-ins)
            </div>
          )}
          <div>Logged today: {personal.todayEntries}</div>
        </div>
      )}
    </div>
  )
}
