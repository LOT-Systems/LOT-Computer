/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { atom, computed } from 'nanostores'
import { persistentAtom } from '@nanostores/persistent'
import { Log, UserProfile, WeatherRecord } from '#shared/types'

// static
export const me = atom<UserProfile | null>(null)
export const isTouchDevice = atom<boolean>(
  'ontouchstart' in window || navigator.maxTouchPoints > 0
)
export const usersTotal = atom<number>(0)
export const usersOnline = atom<number>(0)
export const liveMessage = atom<string>('')

export const isMirrorOn = atom<boolean>(false)
export const isSoundOn = atom<boolean>(false)
export const soundDescription = atom<string>('')
export const isRadioOn = atom<boolean>(false)
export const radioTrackName = atom<string>('')

export const weather = atom<WeatherRecord | null>(null)

// connection status
export const isConnected = atom<boolean>(true)
export const lastUpdate = atom<Date | null>(null)
export const appVersion = atom<string>('')

// static + localStorage
export const isTimeFormat12h = persistentAtom<boolean>(
  'isTimeFormat12h',
  true,
  {
    encode: (value) => value.toString(),
    decode: (value) => value === 'true',
  }
)
export const isTempFahrenheit = persistentAtom<boolean>(
  'isTempFahrenheit',
  true,
  {
    encode: (value) => value.toString(),
    decode: (value) => value === 'true',
  }
)
export const isTimeChimeEnabled = persistentAtom<boolean>(
  'isTimeChimeEnabled',
  false,
  {
    encode: (value) => value.toString(),
    decode: (value) => value === 'true',
  }
)

/**
 * Soviet synth keyboard click on every keystroke in the Log. Off by
 * default so the System stays quiet unless the user asks for it.
 * Can be toggled from Settings, from the 🎹 emoji inside any log, or
 * via the `/synth` slash command.
 */
export const isKeyboardSoundOn = persistentAtom<boolean>(
  'isKeyboardSoundOn',
  false,
  {
    encode: (value) => value.toString(),
    decode: (value) => value === 'true',
  }
)

// Track last answered Memory question to prevent re-showing after tab switches
export const lastAnsweredMemoryQuestionId = persistentAtom<string | null>(
  'lastAnsweredMemoryQuestionId',
  null,
  {
    encode: (value) => value || '',
    decode: (value) => value || null,
  }
)

/**
 * Astrology v13: id of a Logs entry to scroll to and light up when Logs opens.
 * Set right after goTo('logs'); Logs clears it.
 */
export const logToReveal = atom<string | null>(null)

/** Astrology v14: an entry older than the loaded rows, which Logs lists after them. */
export const openedLog = atom<Log | null>(null)

// computed
export const isLoggedIn = computed(me, (m) => !!m)
