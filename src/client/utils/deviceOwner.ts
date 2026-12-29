/**
 * LOT SYSTEMS CORPORATION
 * Keeps one account's local data out of another account on a shared browser.
 *
 * Widgets keep personal state (Quantum Intent signals, intention, self-care,
 * badges) in localStorage under unscoped keys, and logout does not clear them.
 * Without this, the next account to log in saw the previous account's state and could
 * upload its signals as their own.
 *
 * On an account change the previous account's keys are parked under its user id
 * and the new account's parked keys are restored, so nothing is deleted.
 */

const OWNER_KEY = 'lot-device-owner'
const PARKED_PREFIX = 'lot-parked:'

// Already carry the user id in the key, so they never move.
const isScoped = (key: string) =>
  key === OWNER_KEY || key.startsWith(PARKED_PREFIX) || key.startsWith('lot_pulse_') || key.startsWith('widget-usage-')

/**
 * Make `userId` the owner of this browser's local data. Returns true when the
 * data on disk was swapped: in-memory stores still hold the previous account,
 * so the caller must reload the page.
 */
export function claimDevice(userId: string): boolean {
  try {
    const previous = localStorage.getItem(OWNER_KEY)
    if (previous === userId) return false
    localStorage.setItem(OWNER_KEY, userId)
    // First run of this code: whoever is logged in keeps the existing data.
    if (!previous) return false

    const parked: Record<string, string> = {}
    for (const key of Object.keys(localStorage)) {
      if (isScoped(key)) continue
      parked[key] = localStorage.getItem(key) ?? ''
      localStorage.removeItem(key)
    }
    try {
      localStorage.setItem(PARKED_PREFIX + previous, JSON.stringify(parked))
    } catch (e) {
      // Out of quota. Dropping the copy is safer than leaving it to the next account.
      console.warn('[DeviceOwner] Could not park previous account data:', e)
    }

    const restored = localStorage.getItem(PARKED_PREFIX + userId)
    if (restored) {
      localStorage.removeItem(PARKED_PREFIX + userId)
      for (const [key, value] of Object.entries(JSON.parse(restored))) {
        localStorage.setItem(key, String(value))
      }
    }
    return true
  } catch (e) {
    // Storage blocked: nothing persists, so nothing can leak between accounts.
    // A failure after the owner changed still needs the reload.
    console.warn('[DeviceOwner] Local data swap failed:', e)
    try {
      return localStorage.getItem(OWNER_KEY) === userId
    } catch {
      return false
    }
  }
}

/** Runs `onChange` when another tab hands this browser to a different account. */
export function onDeviceOwnerChange(onChange: () => void): () => void {
  const handler = (e: StorageEvent) => {
    if (e.key === OWNER_KEY && e.oldValue && e.oldValue !== e.newValue) onChange()
  }
  window.addEventListener('storage', handler)
  return () => window.removeEventListener('storage', handler)
}
