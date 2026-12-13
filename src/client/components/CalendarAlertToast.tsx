/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Calendar Alert Toast — military-grade event notification.
 *
 *   ▲ FLASH // CAL-ALERT                T-0
 *   CALL — Dana re: contract
 *   DTG 131430J DEC 26
 *                                      ACK
 *
 * Alerts persist until acknowledged (no silent auto-dismiss), stack at most
 * three deep, and use only theme tokens so they track the active LOT theme.
 */

import * as React from 'react'
import { createPortal } from 'react-dom'
import { cn } from '#client/utils'
import dayjs from '#client/utils/dayjs'
import { formatDTG, PRECEDENCE, type CalendarAlert } from '#client/utils/calendar'

const MAX_VISIBLE = 3

export function CalendarAlertToast({
  alerts,
  onAck,
}: {
  alerts: CalendarAlert[]
  onAck: (key: string) => void
}) {
  if (alerts.length === 0) return null
  const visible = alerts.slice(0, MAX_VISIBLE)
  const hidden = alerts.length - visible.length

  const node = (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-16 right-16 left-16 sm:left-auto sm:w-[22rem] z-50 flex flex-col gap-8"
    >
      {visible.map(a => {
        const flash = a.stage === 'T-0'
        return (
          <div
            key={a.key}
            className={cn(
              'px-16 py-8 border bg-[var(--base-color)] text-acc uppercase tracking-widest',
              'animate-[calAlertIn_0.25s_ease-out]',
              flash ? 'border-acc/60' : 'border-acc/20'
            )}
          >
            <div className="flex justify-between gap-8 mb-4">
              <span className={cn(flash ? 'text-acc' : 'text-acc/60')}>
                <span className={cn(flash && 'animate-[calAlertBlink_1s_steps(2)_infinite]')}>▲</span>
                {' '}{PRECEDENCE[a.stage]} // CAL-ALERT
              </span>
              <span className="tabular-nums">{a.stage}</span>
            </div>
            <div className="normal-case tracking-normal mb-4 break-words">
              <span className="uppercase tracking-widest text-acc/60">{a.entry.type}</span>
              {' — '}
              {a.entry.text}
            </div>
            <div className="flex justify-between items-baseline gap-8">
              <span className="text-acc/40 tabular-nums whitespace-nowrap">
                {a.entry.time
                  ? `DTG ${formatDTG(a.dueAt)}`
                  : `ALL DAY · ${dayjs(a.dueAt).format('DD MMM YY').toUpperCase()}`}
              </span>
              <button
                className="text-acc/60 hover:text-acc transition-opacity"
                onClick={() => onAck(a.key)}
              >
                ACK
              </button>
            </div>
          </div>
        )
      })}
      {hidden > 0 && (
        <div className="text-acc/40 uppercase tracking-widest text-right">+{hidden} queued</div>
      )}
    </div>
  )
  return typeof document !== 'undefined' ? createPortal(node, document.body) : node
}

if (typeof document !== 'undefined' && !document.getElementById('cal-alert-keyframes')) {
  const style = document.createElement('style')
  style.id = 'cal-alert-keyframes'
  style.textContent = `
    @keyframes calAlertIn { from { opacity: 0; transform: translateY(8px) } to { opacity: 1; transform: none } }
    @keyframes calAlertBlink { to { visibility: hidden } }
  `
  document.head.appendChild(style)
}
