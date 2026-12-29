/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import * as React from 'react'

/**
 * Runs `record` once per mount, after commit, the first time `ready` is true.
 *
 * Widgets must not call recordSignal() while rendering: it writes the
 * intentionEngine atom, which synchronously sets state in every other
 * subscribed widget mid-render. Call this hook above any early return.
 */
export function useSignalOnce(ready: boolean, record: () => void): void {
  const doneRef = React.useRef(false)
  React.useEffect(() => {
    if (!ready || doneRef.current) return
    doneRef.current = true
    record()
  }, [ready])
}
