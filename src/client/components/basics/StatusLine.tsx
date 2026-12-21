/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'
import { cn } from '#client/utils'
import { T, TERMINAL_FONT } from './terminal'

export type StatusField = { key: string; value: string }

/**
 * 3270-style operator status line. Inverted bar, fields split by │.
 * Wraps on narrow screens; never scrolls horizontally.
 */
export const StatusLine: React.FC<{ fields: StatusField[]; className?: string }> = ({
  fields,
  className,
}) => (
  <div
    role="status"
    aria-live="polite"
    className={cn(T.invert, T.upper, 'px-8 py-4 flex flex-wrap gap-x-8 gap-y-0', className)}
    style={TERMINAL_FONT}
  >
    {fields.map((f, i) => (
      <span key={f.key} className="whitespace-nowrap">
        {i > 0 && <span aria-hidden="true">│ </span>}
        {f.key} {f.value}
      </span>
    ))}
  </div>
)
