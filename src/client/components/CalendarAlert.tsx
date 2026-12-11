/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar alert banner — military-style precedence message.
 *
 *   ■ FLASH · CAL-ALRT          111430J DEC 26
 *   T-0 · CALL
 *   Dentist
 *   ACK   DONE                           1/2
 *
 * Stays on screen until acknowledged (FLASH/PRIORITY) or 90s (ROUTINE).
 */

import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '#client/utils'
import { countdown, dtg, type DueAlert } from '#client/utils/calendar'
import dayjs from '#client/utils/dayjs'

const ROUTINE_TTL_MS = 90_000

type Props = {
  queue: DueAlert[]
  onAck: (key: string) => void
  onDone: (alert: DueAlert) => void
}

export function CalendarAlert({ queue, onAck, onDone }: Props) {
  const alert = queue[0]

  React.useEffect(() => {
    if (!alert || alert.precedence !== 'ROUTINE') return
    const t = setTimeout(() => onAck(alert.key), ROUTINE_TTL_MS)
    return () => clearTimeout(t)
  }, [alert?.key])

  if (!alert) return null
  const isFlash = alert.precedence === 'FLASH'
  const { entry } = alert

  return createPortal(
    <div
      role="alertdialog"
      aria-live="assertive"
      aria-label={`${alert.precedence} calendar alert: ${entry.text}`}
      className={cn(
        'fixed top-16 left-1/2 -translate-x-1/2 z-50',
        'w-[min(28rem,calc(100vw-32px))] px-16 py-16',
        'bg-[var(--base-color)] text-acc tabular-nums',
        'border',
        isFlash ? 'border-acc/60' : 'border-acc/25'
      )}
    >
      <div className="flex flex-wrap justify-between gap-x-16 uppercase tracking-widest">
        <span className="flex items-center gap-8 whitespace-nowrap">
          <span
            aria-hidden="true"
            className={cn('inline-block w-[0.5em] h-[0.5em] bg-acc', isFlash && 'animate-pulse')}
          />
          {alert.precedence} · CAL-ALRT
        </span>
        <span className="text-acc/40 whitespace-nowrap">{dtg(dayjs())}</span>
      </div>

      <div className="mt-8 uppercase tracking-widest text-acc/60">
        {alert.phase === 'DAY' ? 'DAY-OF' : countdown(entry)} · {entry.type}
        {entry.time && <span className="text-acc/40"> · {entry.time}</span>}
      </div>
      <div className="mt-4 break-words">{entry.text}</div>

      <div className="mt-16 flex items-center gap-16 uppercase tracking-widest">
        <button className="hover:opacity-60 transition-opacity" onClick={() => onAck(alert.key)}>
          Ack
        </button>
        {entry.type !== 'note' && (
          <button
            className="text-acc/50 hover:text-acc transition-opacity"
            onClick={() => onDone(alert)}
          >
            Done
          </button>
        )}
        {queue.length > 1 && <span className="ml-auto text-acc/30">1/{queue.length}</span>}
      </div>
    </div>,
    document.body
  )
}
