/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Easter Egg Detection Engine
 *
 * Scans time, dates, text, and behavioral patterns to award hidden badges.
 * Called from MemoryWidget, JournalWidget, and at check-in time.
 *
 * Categories:
 *   TIME   — hour-of-day triggers (Night Owl, Early Bird, Mirror Hour, Midnight Sigil,
 *             Pi Hour, 404 AM, Sequence Time, Founding Hour)
 *   DATE   — calendar triggers (Solstice, Equinox, LOT Birthday, Palindrome Day, etc.)
 *   TEXT   — word-turn detection v1 (ritual, breathe, ocean, LOT, etc.)
 *             word-turn detection v2 (reboot, 404, glitch, COSMO, quantum, neural, etc.)
 *   BEHAV  — behavioral pattern triggers (overclock, ghost protocol, friday ritual,
 *             quantum leap, speedrun)
 */

import { awardBadge, hasBadge, type BadgeType } from './badges'

// ── Time-based detection ─────────────────────────────────────────────────────

/** Award Night Owl badge if current time is between 01:00–04:00 AM */
export function checkNightOwl(): BadgeType | null {
  if (hasBadge('night_owl')) return null
  const h = new Date().getHours()
  if (h >= 1 && h < 4) {
    awardBadge('night_owl')
    return 'night_owl'
  }
  return null
}

/** Award Early Bird badge if current time is between 05:00–06:00 AM */
export function checkEarlyBird(): BadgeType | null {
  if (hasBadge('early_bird')) return null
  const h = new Date().getHours()
  if (h >= 5 && h < 6) {
    awardBadge('early_bird')
    return 'early_bird'
  }
  return null
}

/** Award Mirror Hour badge if time is exactly 11:11 (±30 seconds) */
export function checkMirrorHour(): BadgeType | null {
  if (hasBadge('mirror_hour')) return null
  const now = new Date()
  if (now.getHours() === 11 && now.getMinutes() === 11) {
    awardBadge('mirror_hour')
    return 'mirror_hour'
  }
  return null
}

/** Award Midnight Sigil when answering a memory question at exactly 00:00 */
export function checkMidnightSigil(): BadgeType | null {
  if (hasBadge('midnight_sigil')) return null
  const now = new Date()
  if (now.getHours() === 0 && now.getMinutes() < 5) {
    awardBadge('midnight_sigil')
    return 'midnight_sigil'
  }
  return null
}

/** Award Pi Hour badge if current time is 3:14 AM */
export function checkPiHour(): BadgeType | null {
  if (hasBadge('pi_hour')) return null
  const now = new Date()
  if (now.getHours() === 3 && now.getMinutes() === 14) {
    awardBadge('pi_hour')
    return 'pi_hour'
  }
  return null
}

/** Award 404 AM badge if current time is 4:04 AM */
export function checkErrorHour(): BadgeType | null {
  if (hasBadge('error_hour')) return null
  const now = new Date()
  if (now.getHours() === 4 && now.getMinutes() === 4) {
    awardBadge('error_hour')
    return 'error_hour'
  }
  return null
}

/** Award Sequence Time badge if current time is 12:34 */
export function checkSequenceTime(): BadgeType | null {
  if (hasBadge('sequence_time')) return null
  const now = new Date()
  if (now.getHours() === 12 && now.getMinutes() === 34) {
    awardBadge('sequence_time')
    return 'sequence_time'
  }
  return null
}

/** Award Founding Hour badge if current time is 04:07 */
export function checkLotHour(): BadgeType | null {
  if (hasBadge('lot_hour')) return null
  const now = new Date()
  if (now.getHours() === 4 && now.getMinutes() === 7) {
    awardBadge('lot_hour')
    return 'lot_hour'
  }
  return null
}

// ── Time v5 — Mirror & Math ──────────────────────────────────────────────────

/** Award Digital Symmetry badge if current time is 10:10 */
export function checkDigitalSymmetry(): BadgeType | null {
  if (hasBadge('digital_symmetry')) return null
  const now = new Date()
  if (now.getHours() === 10 && now.getMinutes() === 10) {
    awardBadge('digital_symmetry')
    return 'digital_symmetry'
  }
  return null
}

/** Award Sequential Boot badge if current time is 01:23 */
export function checkSeqBoot(): BadgeType | null {
  if (hasBadge('seq_boot')) return null
  const now = new Date()
  if (now.getHours() === 1 && now.getMinutes() === 23) {
    awardBadge('seq_boot')
    return 'seq_boot'
  }
  return null
}

/** Award Palindrome Time badge if current time is 21:12 */
export function checkPalindromeTime(): BadgeType | null {
  if (hasBadge('palindrome_time')) return null
  const now = new Date()
  if (now.getHours() === 21 && now.getMinutes() === 12) {
    awardBadge('palindrome_time')
    return 'palindrome_time'
  }
  return null
}

/** Award Tau Signal badge if current time is 06:28 (τ = 2π ≈ 6.28) */
export function checkTauSignal(): BadgeType | null {
  if (hasBadge('tau_signal')) return null
  const now = new Date()
  if (now.getHours() === 6 && now.getMinutes() === 28) {
    awardBadge('tau_signal')
    return 'tau_signal'
  }
  return null
}

// ── Time v6 — Infinite Loop ───────────────────────────────────────────────────

/** Award Nine Lives badge if current time is 09:09 */
export function checkNineLives(): BadgeType | null {
  if (hasBadge('nine_lives')) return null
  const now = new Date()
  if (now.getHours() === 9 && now.getMinutes() === 9) {
    awardBadge('nine_lives')
    return 'nine_lives'
  }
  return null
}

/** Award Hex Hour badge if current time is 16:16 (0x10:0x10) */
export function checkHexHour(): BadgeType | null {
  if (hasBadge('hex_hour')) return null
  const now = new Date()
  if (now.getHours() === 16 && now.getMinutes() === 16) {
    awardBadge('hex_hour')
    return 'hex_hour'
  }
  return null
}

/** Award Final Frame badge if current time is 23:59 */
export function checkFinalFrame(): BadgeType | null {
  if (hasBadge('final_frame')) return null
  const now = new Date()
  if (now.getHours() === 23 && now.getMinutes() === 59) {
    awardBadge('final_frame')
    return 'final_frame'
  }
  return null
}

/** Award Year Signal badge if current time is 20:26 (LOT founding year) */
export function checkYearSignal(): BadgeType | null {
  if (hasBadge('year_signal')) return null
  const now = new Date()
  if (now.getHours() === 20 && now.getMinutes() === 26) {
    awardBadge('year_signal')
    return 'year_signal'
  }
  return null
}

// ── Time v7 — Pixel Hours ─────────────────────────────────────────────────────

export function checkDeepNight(): BadgeType | null {
  if (hasBadge('deep_night')) return null
  const now = new Date()
  if (now.getHours() === 2 && now.getMinutes() === 2) {
    awardBadge('deep_night')
    return 'deep_night'
  }
  return null
}

export function checkMiddaySignal(): BadgeType | null {
  if (hasBadge('midday_signal')) return null
  const now = new Date()
  if (now.getHours() === 14 && now.getMinutes() === 14) {
    awardBadge('midday_signal')
    return 'midday_signal'
  }
  return null
}

export function checkLiminalHour(): BadgeType | null {
  if (hasBadge('liminal_hour')) return null
  const now = new Date()
  if (now.getHours() === 5 && now.getMinutes() === 55) {
    awardBadge('liminal_hour')
    return 'liminal_hour'
  }
  return null
}

export function checkSacredTriple(): BadgeType | null {
  if (hasBadge('sacred_triple')) return null
  const now = new Date()
  if (now.getHours() === 3 && now.getMinutes() === 33) {
    awardBadge('sacred_triple')
    return 'sacred_triple'
  }
  return null
}

// ── Time v8 — Clock Cycles ────────────────────────────────────────────────────

export function checkClockFortyTwo(): BadgeType | null {
  if (hasBadge('clock_forty_two')) return null
  const now = new Date()
  if (now.getHours() === 0 && now.getMinutes() === 42) {
    awardBadge('clock_forty_two')
    return 'clock_forty_two'
  }
  return null
}

export function checkNoonKernel(): BadgeType | null {
  if (hasBadge('noon_kernel')) return null
  const now = new Date()
  if (now.getHours() === 12 && now.getMinutes() === 0) {
    awardBadge('noon_kernel')
    return 'noon_kernel'
  }
  return null
}

export function checkByteTime(): BadgeType | null {
  if (hasBadge('byte_time')) return null
  const now = new Date()
  if (now.getHours() === 8 && now.getMinutes() === 8) {
    awardBadge('byte_time')
    return 'byte_time'
  }
  return null
}

export function checkStackMirror(): BadgeType | null {
  if (hasBadge('stack_mirror')) return null
  const now = new Date()
  if (now.getHours() === 17 && now.getMinutes() === 17) {
    awardBadge('stack_mirror')
    return 'stack_mirror'
  }
  return null
}

// ── Time v9 — Power-Up Hours ──────────────────────────────────────────────────

export function checkLuckySeven(): BadgeType | null {
  if (hasBadge('lucky_seven')) return null
  const now = new Date()
  if (now.getHours() === 7 && now.getMinutes() === 0) {
    awardBadge('lucky_seven')
    return 'lucky_seven'
  }
  return null
}

export function checkMirrorPlay(): BadgeType | null {
  if (hasBadge('mirror_play')) return null
  const now = new Date()
  if (now.getHours() === 15 && now.getMinutes() === 15) {
    awardBadge('mirror_play')
    return 'mirror_play'
  }
  return null
}

export function checkNeonStack(): BadgeType | null {
  if (hasBadge('neon_stack')) return null
  const now = new Date()
  if (now.getHours() === 19 && now.getMinutes() === 19) {
    awardBadge('neon_stack')
    return 'neon_stack'
  }
  return null
}

export function checkFourAces(): BadgeType | null {
  if (hasBadge('four_aces')) return null
  const now = new Date()
  if (now.getHours() === 4 && now.getMinutes() === 44) {
    awardBadge('four_aces')
    return 'four_aces'
  }
  return null
}

// ── Time v10 — Arcane Hours ───────────────────────────────────────────────────

export function checkDawnGate(): BadgeType | null {
  if (hasBadge('dawn_gate')) return null
  const now = new Date()
  if (now.getHours() === 6 && now.getMinutes() === 6) {
    awardBadge('dawn_gate')
    return 'dawn_gate'
  }
  return null
}

export function checkNoonFold(): BadgeType | null {
  if (hasBadge('noon_fold')) return null
  const now = new Date()
  if (now.getHours() === 12 && now.getMinutes() === 21) {
    awardBadge('noon_fold')
    return 'noon_fold'
  }
  return null
}

export function checkEveningPrime(): BadgeType | null {
  if (hasBadge('evening_prime')) return null
  const now = new Date()
  if (now.getHours() === 21 && now.getMinutes() === 0) {
    awardBadge('evening_prime')
    return 'evening_prime'
  }
  return null
}

export function checkNightMirror(): BadgeType | null {
  if (hasBadge('night_mirror')) return null
  const now = new Date()
  if (now.getHours() === 23 && now.getMinutes() === 23) {
    awardBadge('night_mirror')
    return 'night_mirror'
  }
  return null
}

// ── Time v11 — Navigator Hours ────────────────────────────────────────────────

export function checkAfternoonMirror(): BadgeType | null {
  if (hasBadge('afternoon_mirror')) return null
  const now = new Date()
  if (now.getHours() === 13 && now.getMinutes() === 13) {
    awardBadge('afternoon_mirror')
    return 'afternoon_mirror'
  }
  return null
}

export function checkNavigatorDawn(): BadgeType | null {
  if (hasBadge('navigator_dawn')) return null
  const now = new Date()
  if (now.getHours() === 5 && now.getMinutes() === 12) {
    awardBadge('navigator_dawn')
    return 'navigator_dawn'
  }
  return null
}

export function checkAnswerHourV11(): BadgeType | null {
  if (hasBadge('answer_hour_v11')) return null
  const now = new Date()
  if (now.getHours() === 18 && now.getMinutes() === 42) {
    awardBadge('answer_hour_v11')
    return 'answer_hour_v11'
  }
  return null
}

export function checkPalindromeCheck(): BadgeType | null {
  if (hasBadge('palindrome_check')) return null
  const now = new Date()
  if (now.getHours() === 10 && now.getMinutes() === 1) {
    awardBadge('palindrome_check')
    return 'palindrome_check'
  }
  return null
}

// ── Time v14 — Mission Control Hours ──────────────────────────────────────────

export function checkLuckyPair(): BadgeType | null {
  if (hasBadge('lucky_pair')) return null
  const now = new Date()
  if (now.getHours() === 7 && now.getMinutes() === 7) {
    awardBadge('lucky_pair')
    return 'lucky_pair'
  }
  return null
}

export function checkVisionYear(): BadgeType | null {
  if (hasBadge('vision_year')) return null
  const now = new Date()
  if (now.getHours() === 20 && now.getMinutes() === 20) {
    awardBadge('vision_year')
    return 'vision_year'
  }
  return null
}

export function checkBinaryTriple(): BadgeType | null {
  if (hasBadge('binary_triple')) return null
  const now = new Date()
  if (now.getHours() === 2 && now.getMinutes() === 22) {
    awardBadge('binary_triple')
    return 'binary_triple'
  }
  return null
}

export function checkSignalNine(): BadgeType | null {
  if (hasBadge('signal_nine')) return null
  const now = new Date()
  if (now.getHours() === 15 && now.getMinutes() === 45) {
    awardBadge('signal_nine')
    return 'signal_nine'
  }
  return null
}

/**
 * Run all time-based checks on a check-in event.
 * Returns array of newly awarded badge IDs.
 */
export function checkTimeEasterEggs(): BadgeType[] {
  const awarded: BadgeType[] = []
  const checks = [
    checkNightOwl, checkEarlyBird, checkMirrorHour,
    checkPiHour, checkErrorHour, checkSequenceTime, checkLotHour,
    checkDigitalSymmetry, checkSeqBoot, checkPalindromeTime, checkTauSignal,
    checkNineLives, checkHexHour, checkFinalFrame, checkYearSignal,
    // v7 — Pixel Hours
    checkDeepNight, checkMiddaySignal, checkLiminalHour, checkSacredTriple,
    // v8 — Clock Cycles
    checkClockFortyTwo, checkNoonKernel, checkByteTime, checkStackMirror,
    // v9 — Power-Up Hours
    checkLuckySeven, checkMirrorPlay, checkNeonStack, checkFourAces,
    // v10 — Arcane Hours
    checkDawnGate, checkNoonFold, checkEveningPrime, checkNightMirror,
    // v11 — Navigator Hours
    checkAfternoonMirror, checkNavigatorDawn, checkAnswerHourV11, checkPalindromeCheck,
    // v14 — Mission Control Hours
    checkLuckyPair, checkVisionYear, checkBinaryTriple, checkSignalNine,
    // v15 — Oracle Hours
    checkFirstCode, checkLeetHour, checkQuadSignal, checkSignalGate,
  ]
  for (const check of checks) {
    const result = check()
    if (result) awarded.push(result)
  }
  return awarded
}

// ── Date-based detection ─────────────────────────────────────────────────────

/** Check if a date string (YYYY-MM-DD) is a palindrome */
function isPalindromeDate(dateStr: string): boolean {
  const d = dateStr.replace(/-/g, '')
  return d === d.split('').reverse().join('')
}

/** Award calendar easter egg badges based on current date */
export function checkCalendarEasterEggs(): BadgeType[] {
  const awarded: BadgeType[] = []
  const now = new Date()
  const month = now.getMonth() + 1  // 1-indexed
  const day = now.getDate()
  const dateStr = now.toISOString().slice(0, 10)

  // Solstice: June 21 or December 21
  if (!hasBadge('solstice') && (month === 6 && day === 21) || (month === 12 && day === 21)) {
    awardBadge('solstice')
    awarded.push('solstice')
  }

  // Equinox: March 20 or September 22
  if (!hasBadge('equinox') && ((month === 3 && day === 20) || (month === 9 && day === 22))) {
    awardBadge('equinox')
    awarded.push('equinox')
  }

  // LOT Birthday: April 7
  if (!hasBadge('lot_birthday') && month === 4 && day === 7) {
    awardBadge('lot_birthday')
    awarded.push('lot_birthday')
  }

  // New Year Sage: January 1
  if (!hasBadge('new_year_sage') && month === 1 && day === 1) {
    awardBadge('new_year_sage')
    awarded.push('new_year_sage')
  }

  // Pi Day: March 14
  if (!hasBadge('pi_day') && month === 3 && day === 14) {
    awardBadge('pi_day')
    awarded.push('pi_day')
  }

  // Palindrome Day
  if (!hasBadge('palindrome_day') && isPalindromeDate(dateStr)) {
    awardBadge('palindrome_day')
    awarded.push('palindrome_day')
  }

  // ── Calendar v4 — Nerd & Cosmic ────────────────────────────────────────────

  // Signal Wars: May 4 — Star Wars Day
  if (!hasBadge('signal_wars') && month === 5 && day === 4) {
    awardBadge('signal_wars')
    awarded.push('signal_wars')
  }

  // Programmer's Day: Sep 12 or 13 (day 256 in non-leap/leap years)
  if (!hasBadge('prog_day') && month === 9 && (day === 12 || day === 13)) {
    awardBadge('prog_day')
    awarded.push('prog_day')
  }

  // Ada Protocol: December 9 — Ada Lovelace Day
  if (!hasBadge('ada_protocol') && month === 12 && day === 9) {
    awardBadge('ada_protocol')
    awarded.push('ada_protocol')
  }

  // ── Calendar v5 ────────────────────────────────────────────────────────────

  // Groundhog Loop: February 2
  if (!hasBadge('groundhog_loop') && month === 2 && day === 2) {
    awardBadge('groundhog_loop')
    awarded.push('groundhog_loop')
  }

  // Binary Day: October 10
  if (!hasBadge('binary_day') && month === 10 && day === 10) {
    awardBadge('binary_day')
    awarded.push('binary_day')
  }

  // Fibonacci Day: November 23 (1,1,2,3)
  if (!hasBadge('fibonacci_day') && month === 11 && day === 23) {
    awardBadge('fibonacci_day')
    awarded.push('fibonacci_day')
  }

  // ── Calendar v6 — The Hacker Calendar ──────────────────────────────────────

  // DOS Day: April 4 — 04/04
  if (!hasBadge('dos_day') && month === 4 && day === 4) {
    awardBadge('dos_day')
    awarded.push('dos_day')
  }

  // 11/11 alignment: November 11
  if (!hasBadge('eleven_eleven') && month === 11 && day === 11) {
    awardBadge('eleven_eleven')
    awarded.push('eleven_eleven')
  }

  // March Protocol: March 1
  if (!hasBadge('march_protocol') && month === 3 && day === 1) {
    awardBadge('march_protocol')
    awarded.push('march_protocol')
  }

  // ── Calendar v7 — Sci-Fi Calendar ──────────────────────────────────────────

  // Towel Day: May 25 (Hitchhiker's Guide to the Galaxy)
  if (!hasBadge('towel_day') && month === 5 && day === 25) {
    awardBadge('towel_day')
    awarded.push('towel_day')
  }

  // COSMO Founding: July 1 (COSMO® Founded 1 July 2024)
  if (!hasBadge('cosmo_founding') && month === 7 && day === 1) {
    awardBadge('cosmo_founding')
    awarded.push('cosmo_founding')
  }

  // Halloween Protocol: October 31
  if (!hasBadge('halloween_protocol') && month === 10 && day === 31) {
    awardBadge('halloween_protocol')
    awarded.push('halloween_protocol')
  }

  // ── Calendar v8 — Game Anniversaries ────────────────────────────────────────

  // New Year Signal: January 1
  if (!hasBadge('new_year_sig') && month === 1 && day === 1) {
    awardBadge('new_year_sig')
    awarded.push('new_year_sig')
  }

  // Sonic Day: September 9 — Sonic the Hedgehog birthday
  if (!hasBadge('sonic_day') && month === 9 && day === 9) {
    awardBadge('sonic_day')
    awarded.push('sonic_day')
  }

  // Winter Code: December 25 — Holiday Protocol
  if (!hasBadge('winter_code') && month === 12 && day === 25) {
    awardBadge('winter_code')
    awarded.push('winter_code')
  }

  // ── Calendar v9 — Sci-Fi Literary Calendar ────────────────────────────────

  // Turing Day: June 23 — Alan Turing born 1912
  if (!hasBadge('turing_day') && month === 6 && day === 23) {
    awardBadge('turing_day')
    awarded.push('turing_day')
  }

  // Moon Landing: July 20 — First lunar footprint 1969
  if (!hasBadge('moon_landing') && month === 7 && day === 20) {
    awardBadge('moon_landing')
    awarded.push('moon_landing')
  }

  // Sputnik Signal: October 4 — Sputnik launch 1957
  if (!hasBadge('sputnik_signal') && month === 10 && day === 4) {
    awardBadge('sputnik_signal')
    awarded.push('sputnik_signal')
  }

  // ── Calendar v10 — Navigation Dates ──────────────────────────────────────────

  // Voyager Day: August 25 — Voyager 2 launched 1977
  if (!hasBadge('voyager_day') && month === 8 && day === 25) {
    awardBadge('voyager_day')
    awarded.push('voyager_day')
  }

  // Navigator's Day: October 12
  if (!hasBadge('navigators_day') && month === 10 && day === 12) {
    awardBadge('navigators_day')
    awarded.push('navigators_day')
  }

  // Leap Day: February 29 (only exists in leap years)
  if (!hasBadge('leap_day') && month === 2 && day === 29) {
    awardBadge('leap_day')
    awarded.push('leap_day')
  }

  // ── Calendar v11 — Space Firsts ──────────────────────────────────────────────

  // Gagarin Day: April 12 — First human in space 1961
  if (!hasBadge('gagarin_day') && month === 4 && day === 12) {
    awardBadge('gagarin_day')
    awarded.push('gagarin_day')
  }

  // Zarya Signal: November 20 — ISS first module Zarya launched 1998
  if (!hasBadge('zarya_signal') && month === 11 && day === 20) {
    awardBadge('zarya_signal')
    awarded.push('zarya_signal')
  }

  // Pluto Discovered: February 18 — Pluto found by Clyde Tombaugh 1930
  if (!hasBadge('pluto_discovered') && month === 2 && day === 18) {
    awardBadge('pluto_discovered')
    awarded.push('pluto_discovered')
  }

  // ── Calendar v14 — Oracle Calendar ────────────────────────────────────────

  // Infinity Gate: August 8 — 08/08 double infinity
  if (!hasBadge('infinity_gate') && month === 8 && day === 8) {
    awardBadge('infinity_gate')
    awarded.push('infinity_gate')
  }

  // Mole Day: October 23 — 6.02 × 10²³ (Avogadro's number)
  if (!hasBadge('mole_day') && month === 10 && day === 23) {
    awardBadge('mole_day')
    awarded.push('mole_day')
  }

  // World Water Day: March 22 — UN World Water Day
  if (!hasBadge('world_water_day') && month === 3 && day === 22) {
    awardBadge('world_water_day')
    awarded.push('world_water_day')
  }

  // ── Calendar v12 — The Literary Archive ────────────────────────────────────

  // Bard Signal: April 23 — World Book Day / Shakespeare birth & death date
  if (!hasBadge('bard_signal') && month === 4 && day === 23) {
    awardBadge('bard_signal')
    awarded.push('bard_signal')
  }

  // Autumn Code: September 23 — Autumnal Equinox Signal
  if (!hasBadge('autumn_code') && month === 9 && day === 23) {
    awardBadge('autumn_code')
    awarded.push('autumn_code')
  }

  // Tranquility Base: July 20 — Apollo 11 landing (variant of moon_landing)
  if (!hasBadge('tranquility_base') && month === 7 && day === 20) {
    awardBadge('tranquility_base')
    awarded.push('tranquility_base')
  }

  // ── Calendar v13 — The Book of Days ────────────────────────────────────────

  // Asimov Signal: January 2 — Isaac Asimov born 1920 (Foundation, I, Robot)
  if (!hasBadge('asimov_signal') && month === 1 && day === 2) {
    awardBadge('asimov_signal')
    awarded.push('asimov_signal')
  }

  // Tolkien Gate: January 3 — J.R.R. Tolkien born 1892 (The Lord of the Rings)
  if (!hasBadge('tolkien_gate') && month === 1 && day === 3) {
    awardBadge('tolkien_gate')
    awarded.push('tolkien_gate')
  }

  // Bloomsday: June 16 — James Joyce's Ulysses day (Dublin, 1904)
  if (!hasBadge('bloomsday') && month === 6 && day === 16) {
    awardBadge('bloomsday')
    awarded.push('bloomsday')
  }

  // ── Calendar v15 — GAME DATE ARCHIVE ──────────────────────────────────────

  // Tetris Day: June 6 — Tetris created by Alexey Pajitnov, 1984
  if (!hasBadge('tetris_day') && month === 6 && day === 6) {
    awardBadge('tetris_day')
    awarded.push('tetris_day')
  }

  // Zelda Day: February 21 — The Legend of Zelda released in Japan, 1986
  if (!hasBadge('zelda_day') && month === 2 && day === 21) {
    awardBadge('zelda_day')
    awarded.push('zelda_day')
  }

  // Pac-Man Day: May 22 — Pac-Man released in Japan, 1980
  if (!hasBadge('pac_man_day') && month === 5 && day === 22) {
    awardBadge('pac_man_day')
    awarded.push('pac_man_day')
  }

  // ── Calendar v16 — THE SIGNAL ARCHIVE ──────────────────────────────────────

  // Sputnik Day: October 4 — Sputnik 1 launched 1957, first signal from orbit
  if (!hasBadge('sputnik_day') && month === 10 && day === 4) {
    awardBadge('sputnik_day')
    awarded.push('sputnik_day')
  }

  // Arecibo Day: November 16 — Arecibo message broadcast 1974
  if (!hasBadge('arecibo_day') && month === 11 && day === 16) {
    awardBadge('arecibo_day')
    awarded.push('arecibo_day')
  }

  // Pioneer Plaque: March 2 — Pioneer 10 launched 1972
  if (!hasBadge('pioneer_plaque') && month === 3 && day === 2) {
    awardBadge('pioneer_plaque')
    awarded.push('pioneer_plaque')
  }

  // ── Calendar v17 — THE SCIENCE CIRCUIT ──────────────────────────────────────
  // DNA Day: April 25 — Watson & Crick publish double helix, 1953
  if (!hasBadge('dna_day') && month === 4 && day === 25) {
    awardBadge('dna_day')
    awarded.push('dna_day')
  }
  // World Brain Day: July 22
  if (!hasBadge('brain_day') && month === 7 && day === 22) {
    awardBadge('brain_day')
    awarded.push('brain_day')
  }
  // Darwin Manuscript: November 24 — On the Origin of Species published, 1859
  if (!hasBadge('darwin_manuscript') && month === 11 && day === 24) {
    awardBadge('darwin_manuscript')
    awarded.push('darwin_manuscript')
  }

  // ── Calendar v18 — THE AUTHOR'S CALENDAR ────────────────────────────────────
  // Asimov Birthday: January 2 — Isaac Asimov born 1920
  if (!hasBadge('asimov_birthday') && month === 1 && day === 2) {
    awardBadge('asimov_birthday')
    awarded.push('asimov_birthday')
  }
  // Tolkien Day: March 25 — fan-designated Tolkien Day (One Ring destroyed)
  if (!hasBadge('tolkien_day') && month === 3 && day === 25) {
    awardBadge('tolkien_day')
    awarded.push('tolkien_day')
  }
  // Sagan Cosmos: November 9 — Carl Sagan born 1934
  if (!hasBadge('sagan_cosmos') && month === 11 && day === 9) {
    awardBadge('sagan_cosmos')
    awarded.push('sagan_cosmos')
  }

  // ── Calendar v19 — AUTHOR DATES ──────────────────────────────────────────────
  // Asimov Day: January 2 — Isaac Asimov born 1920 (additional recognition)
  if (!hasBadge('asimov_day') && month === 1 && day === 2) {
    awardBadge('asimov_day')
    awarded.push('asimov_day')
  }
  // Dick Day: December 16 — Philip K. Dick born 1928
  if (!hasBadge('dick_day') && month === 12 && day === 16) {
    awardBadge('dick_day')
    awarded.push('dick_day')
  }
  // Dune Day: August 1 — Dune published by Chilton Books, 1965
  if (!hasBadge('dune_day') && month === 8 && day === 1) {
    awardBadge('dune_day')
    awarded.push('dune_day')
  }

  // ── Calendar v20 — THE EPIC CALENDAR ─────────────────────────────────────────
  // Campbell Birthday: March 26 — Joseph Campbell born 1904
  if (!hasBadge('campbell_birthday') && month === 3 && day === 26) {
    awardBadge('campbell_birthday')
    awarded.push('campbell_birthday')
  }
  // Hobbit Day: September 22 — Bilbo & Frodo Baggins birthday / Tolkien Society Hobbit Day
  if (!hasBadge('hobbit_day') && month === 9 && day === 22) {
    awardBadge('hobbit_day')
    awarded.push('hobbit_day')
  }
  // Odyssey Day: December 21 — Winter Solstice
  if (!hasBadge('odyssey_day') && month === 12 && day === 21) {
    awardBadge('odyssey_day')
    awarded.push('odyssey_day')
  }

  // ── Calendar v21 — THE GAME CALENDAR ─────────────────────────────────────────
  // Mario Day: March 10 — MAR10 = MARIO
  if (!hasBadge('mario_day') && month === 3 && day === 10) {
    awardBadge('mario_day')
    awarded.push('mario_day')
  }
  // Zelda Day: February 21 — The Legend of Zelda original release, Japan 1986
  if (!hasBadge('zelda_day') && month === 2 && day === 21) {
    awardBadge('zelda_day')
    awarded.push('zelda_day')
  }
  // Game Day: September 12 — National Video Game Day
  if (!hasBadge('game_day') && month === 9 && day === 12) {
    awardBadge('game_day')
    awarded.push('game_day')
  }

  // ── Calendar v22 — THE ROGUE CALENDAR ─────────────────────────────────────
  // Hades Day: September 17 — Hades left Early Access (2020)
  if (!hasBadge('hades_day') && month === 9 && day === 17) {
    awardBadge('hades_day')
    awarded.push('hades_day')
  }
  // Spelunky Day: July 4 — Spelunky HD PC release (2012)
  if (!hasBadge('spelunky_day') && month === 7 && day === 4) {
    awardBadge('spelunky_day')
    awarded.push('spelunky_day')
  }
  // Binding Day: September 28 — The Binding of Isaac original release (2011)
  if (!hasBadge('binding_day') && month === 9 && day === 28) {
    awardBadge('binding_day')
    awarded.push('binding_day')
  }

  // ── Calendar v23 — THE PUZZLE CALENDAR ─────────────────────────────────────
  // Portal Day: October 9 — Portal / The Orange Box release (2007)
  if (!hasBadge('portal_day') && month === 10 && day === 9) {
    awardBadge('portal_day')
    awarded.push('portal_day')
  }
  // Witness Day: January 26 — The Witness release (2016)
  if (!hasBadge('witness_day') && month === 1 && day === 26) {
    awardBadge('witness_day')
    awarded.push('witness_day')
  }
  // Obra Dinn Day: October 18 — Return of the Obra Dinn release (2018)
  if (!hasBadge('obra_dinn_day') && month === 10 && day === 18) {
    awardBadge('obra_dinn_day')
    awarded.push('obra_dinn_day')
  }

  // ── Calendar v24 — THE MAP CALENDAR ───────────────────────────────────────
  // Doom Day: December 10 — DOOM release (1993)
  if (!hasBadge('doom_day') && month === 12 && day === 10) {
    awardBadge('doom_day')
    awarded.push('doom_day')
  }
  // Minecraft Day: November 18 — Minecraft full release (2011)
  if (!hasBadge('minecraft_day') && month === 11 && day === 18) {
    awardBadge('minecraft_day')
    awarded.push('minecraft_day')
  }
  // Diablo Day: January 3 — Diablo original release (1996)
  if (!hasBadge('diablo_day') && month === 1 && day === 3) {
    awardBadge('diablo_day')
    awarded.push('diablo_day')
  }

  // ── Calendar v25 — THE CHRONO CALENDAR ───────────────────────────────────
  // Flux Capacitor: October 21 — Back to the Future Day
  if (!hasBadge('flux_capacitor') && month === 10 && day === 21) {
    awardBadge('flux_capacitor')
    awarded.push('flux_capacitor')
  }
  // Moon Signal: July 20 — Apollo 11 Moon Landing (1969)
  if (!hasBadge('moon_signal') && month === 7 && day === 20) {
    awardBadge('moon_signal')
    awarded.push('moon_signal')
  }
  // Vonnegut Day: November 11 — Kurt Vonnegut born (1922)
  if (!hasBadge('vonnegut_day') && month === 11 && day === 11) {
    awardBadge('vonnegut_day')
    awarded.push('vonnegut_day')
  }

  // ── Calendar v26 — THE DUNGEON CALENDAR ──────────────────────────────────
  // Gygax Day: July 27 — Gary Gygax born 1938
  if (!hasBadge('gygax_day') && month === 7 && day === 27) {
    awardBadge('gygax_day')
    awarded.push('gygax_day')
  }
  // Tolkien Signal: January 3 — J.R.R. Tolkien born 1892
  if (!hasBadge('tolkien_signal') && month === 1 && day === 3) {
    awardBadge('tolkien_signal')
    awarded.push('tolkien_signal')
  }
  // Dragon Signal: June 1 — Dragon Magazine Vol. 1 (1976)
  if (!hasBadge('dragon_signal') && month === 6 && day === 1) {
    awardBadge('dragon_signal')
    awarded.push('dragon_signal')
  }
  // FF Signal: Dec 18 — Final Fantasy I released in Japan 1987
  if (!hasBadge('ff_signal') && month === 12 && day === 18) {
    awardBadge('ff_signal')
    awarded.push('ff_signal')
  }
  // Pokémon Signal: Feb 27 — Pokémon Red/Green released in Japan 1996
  if (!hasBadge('pokemon_signal') && month === 2 && day === 27) {
    awardBadge('pokemon_signal')
    awarded.push('pokemon_signal')
  }
  // Dragon Quest Signal: May 27 — Dragon Quest I released in Japan 1986
  if (!hasBadge('dragon_quest_signal') && month === 5 && day === 27) {
    awardBadge('dragon_quest_signal')
    awarded.push('dragon_quest_signal')
  }

  // ── Calendar v28 — THE A.I. CALENDAR ──────────────────────────────────────
  // Shannon Signal: Apr 30 — Claude Shannon born 1916
  if (!hasBadge('shannon_signal') && month === 4 && day === 30) {
    awardBadge('shannon_signal')
    awarded.push('shannon_signal')
  }
  // Lovelace Day: Dec 10 — Ada Lovelace born 1815
  if (!hasBadge('lovelace_day') && month === 12 && day === 10) {
    awardBadge('lovelace_day')
    awarded.push('lovelace_day')
  }
  // Von Neumann Day: Dec 28 — John von Neumann born 1903
  if (!hasBadge('von_neumann_day') && month === 12 && day === 28) {
    awardBadge('von_neumann_day')
    awarded.push('von_neumann_day')
  }

  // ── Calendar v29 — THE MYTH CALENDAR ──────────────────────────────────────
  // Campbell Day: March 26 — Joseph Campbell born 1904 (The Hero with a Thousand Faces)
  if (!hasBadge('campbell_day') && month === 3 && day === 26) {
    awardBadge('campbell_day')
    awarded.push('campbell_day')
  }
  // Jung Day: July 26 — Carl Jung born 1875 (Collective Unconscious, Archetypes)
  if (!hasBadge('jung_day') && month === 7 && day === 26) {
    awardBadge('jung_day')
    awarded.push('jung_day')
  }
  // Eliade Day: March 13 — Mircea Eliade born 1907 (The Sacred and the Profane)
  if (!hasBadge('eliade_day') && month === 3 && day === 13) {
    awardBadge('eliade_day')
    awarded.push('eliade_day')
  }
  // ── Calendar EE v30 — THE ARCADE CALENDAR ────────────────────────────────
  // Pong Day: November 29 — Pong released by Atari, 1972
  if (!hasBadge('pong_day') && month === 11 && day === 29) {
    awardBadge('pong_day')
    awarded.push('pong_day')
  }
  // Game Boy Day: April 21 — Game Boy released by Nintendo, 1989
  if (!hasBadge('gameboy_day') && month === 4 && day === 21) {
    awardBadge('gameboy_day')
    awarded.push('gameboy_day')
  }
  // Pac-Man Day: May 22 — Pac-Man released by Namco, 1980
  if (!hasBadge('pac_man_day') && month === 5 && day === 22) {
    awardBadge('pac_man_day')
    awarded.push('pac_man_day')
  }

  // ── Calendar EE v31 — THE DREAM CALENDAR ──────────────────────────────────
  // World Dream Day: September 25
  if (!hasBadge('world_dream_day') && month === 9 && day === 25) {
    awardBadge('world_dream_day')
    awarded.push('world_dream_day')
  }
  // Neil Gaiman Birthday: November 10 — born 1960 (The Sandman)
  if (!hasBadge('gaiman_birthday') && month === 11 && day === 10) {
    awardBadge('gaiman_birthday')
    awarded.push('gaiman_birthday')
  }
  // Sigmund Freud Birthday: May 6 — born 1856 (The Interpretation of Dreams)
  if (!hasBadge('freud_birthday') && month === 5 && day === 6) {
    awardBadge('freud_birthday')
    awarded.push('freud_birthday')
  }

  // ── Calendar EE v32 — THE PHILOSOPHER'S CALENDAR ──────────────────────────
  // Marcus Aurelius Birthday: April 26 — born 121 AD
  if (!hasBadge('aurelius_day') && month === 4 && day === 26) {
    awardBadge('aurelius_day')
    awarded.push('aurelius_day')
  }
  // Zeno of Citium Birthday: February 19 — born ~334 BC (founder of Stoicism)
  if (!hasBadge('zeno_day') && month === 2 && day === 19) {
    awardBadge('zeno_day')
    awarded.push('zeno_day')
  }
  // World Philosophy Day: November 20 — UNESCO World Philosophy Day
  if (!hasBadge('world_philosophy_day') && month === 11 && day === 20) {
    awardBadge('world_philosophy_day')
    awarded.push('world_philosophy_day')
  }

  // ── Calendar EE v33 — THE ZEN CALENDAR ────────────────────────────────────
  // Bodhi Day: December 8 — Buddha's enlightenment under the Bodhi tree
  if (!hasBadge('bodhi_day_badge') && month === 12 && day === 8) {
    awardBadge('bodhi_day_badge')
    awarded.push('bodhi_day_badge')
  }
  // Vesak Day: May 23 — Buddha's birth, enlightenment, and parinirvana
  if (!hasBadge('vesak_signal') && month === 5 && day === 23) {
    awardBadge('vesak_signal')
    awarded.push('vesak_signal')
  }
  // Bashō Day: October 12 — Matsuo Bashō death anniversary 1694
  if (!hasBadge('basho_day') && month === 10 && day === 12) {
    awardBadge('basho_day')
    awarded.push('basho_day')
  }

  return awarded
}

// ── Behavioral detection ─────────────────────────────────────────────────────

/** Check and award Friday Ritual badge (4 consecutive Fridays) */
export function checkFridayRitual(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('friday_ritual')) return null

  const now = new Date()
  if (now.getDay() !== 5) return null  // Not Friday

  try {
    const key = 'friday_ritual_dates'
    const stored = localStorage.getItem(key)
    const dates: string[] = stored ? JSON.parse(stored) : []
    const todayStr = now.toISOString().slice(0, 10)

    if (!dates.includes(todayStr)) {
      dates.push(todayStr)
      // Keep only last 30 days of Fridays
      const recent = dates.slice(-8)
      localStorage.setItem(key, JSON.stringify(recent))

      // Count consecutive Fridays (7 days apart)
      if (recent.length >= 4) {
        const sorted = [...recent].sort()
        let consecutive = 1
        for (let i = sorted.length - 1; i > 0; i--) {
          const diff = Math.round(
            (new Date(sorted[i]).getTime() - new Date(sorted[i - 1]).getTime())
            / (1000 * 60 * 60 * 24)
          )
          if (diff === 7) {
            consecutive++
            if (consecutive >= 4) {
              awardBadge('friday_ritual')
              return 'friday_ritual'
            }
          } else {
            break
          }
        }
      }
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Check and award Ghost Protocol badge (7-day absence then return).
 * Call this on every check-in — it reads lastActivity from localStorage.
 */
export function checkGhostProtocol(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('ghost_protocol')) return null

  try {
    const lastActivity = localStorage.getItem('last_activity_date')
    if (!lastActivity) return null

    const daysSince = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince >= 7) {
      awardBadge('ghost_protocol')
      return 'ghost_protocol'
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Check and award Silent Hour badge (24h absence then return).
 * More gentle than Ghost Protocol.
 */
export function checkSilentHour(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('silent_hour')) return null

  try {
    const lastActivity = localStorage.getItem('last_activity_date')
    if (!lastActivity) return null

    const hoursSince = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60)
    )

    if (hoursSince >= 24 && hoursSince < 168) { // 24h–7d (Ghost Protocol takes over at 7d)
      awardBadge('silent_hour')
      return 'silent_hour'
    }
  } catch { /* non-critical */ }

  return null
}

/** Record the current time as last activity */
export function recordActivity(): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('last_activity_date', new Date().toISOString())
  } catch { /* non-critical */ }
}

/**
 * Check Overclock badge: 20+ activities in one day.
 * activityCount should be today's total from the server.
 */
export function checkOverclock(activityCount: number): BadgeType | null {
  if (hasBadge('overclock')) return null
  if (activityCount >= 20) {
    awardBadge('overclock')
    return 'overclock'
  }
  return null
}

/**
 * Check Quantum Leap badge: first check-in after a 30+ day gap.
 * Distinct from Ghost Protocol (7 days) — this is the longer return.
 */
export function checkQuantumLeap(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('quantum_leap')) return null

  try {
    const lastActivity = localStorage.getItem('last_activity_date')
    if (!lastActivity) return null

    const daysSince = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince >= 30) {
      awardBadge('quantum_leap')
      return 'quantum_leap'
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Check Speedrun badge: 5 check-ins within 60 minutes.
 * activityTimestamps should be ISO strings of today's check-ins.
 */
export function checkSpeedrun(activityTimestamps: string[]): BadgeType | null {
  if (hasBadge('speedrun')) return null
  if (activityTimestamps.length < 5) return null

  const sorted = [...activityTimestamps].sort()
  // Check any window of 5 consecutive events fits within 60 min
  for (let i = 0; i <= sorted.length - 5; i++) {
    const window = sorted.slice(i, i + 5)
    const span = new Date(window[4]).getTime() - new Date(window[0]).getTime()
    if (span <= 60 * 60 * 1000) {
      awardBadge('speedrun')
      return 'speedrun'
    }
  }
  return null
}

// ── Behavioral v4 — Deep Archive ─────────────────────────────────────────────

/**
 * Check Night Scribe badge: journal entry submitted after 23:30.
 * Call this when a journal entry is saved.
 */
export function checkNightScribe(): BadgeType | null {
  if (hasBadge('night_scribe')) return null
  const now = new Date()
  // After 23:30 or before 00:30 (deep night window)
  if (now.getHours() === 23 && now.getMinutes() >= 30) {
    awardBadge('night_scribe')
    return 'night_scribe'
  }
  return null
}

/**
 * Check Epic Transmission badge: memory answer ≥1,000 characters.
 * Call this when a memory answer is submitted.
 */
export function checkEpicTransmission(answerText: string): BadgeType | null {
  if (hasBadge('epic_transmission')) return null
  if (answerText.length >= 1000) {
    awardBadge('epic_transmission')
    return 'epic_transmission'
  }
  return null
}

/**
 * Check Analog Reboot badge: return after a 180+ day gap.
 * Distinct from Ghost Protocol (7d) and Quantum Leap (30d).
 */
export function checkAnalogReboot(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('analog_reboot')) return null

  try {
    const lastActivity = localStorage.getItem('last_activity_date')
    if (!lastActivity) return null

    const daysSince = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince >= 180) {
      awardBadge('analog_reboot')
      return 'analog_reboot'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Behavioral v5 ────────────────────────────────────────────────────────────

/**
 * Check Deep Scribe badge: journal entry ≥500 characters.
 * Call this when a journal entry is saved.
 */
export function checkDeepScribe(journalText: string): BadgeType | null {
  if (hasBadge('deep_scribe')) return null
  if (journalText.length >= 500) {
    awardBadge('deep_scribe')
    return 'deep_scribe'
  }
  return null
}

/**
 * Check Phoenix Streak badge: user rebuilt a streak after it broke.
 * Call this when a streak is restored (previousStreak was 0, currentStreak > 0 again).
 * streakBroke: was the streak at 0 recently (from stats)
 */
export function checkPhoenixStreak(previousStreakBroke: boolean, currentStreak: number): BadgeType | null {
  if (hasBadge('phoenix_streak')) return null
  if (previousStreakBroke && currentStreak >= 3) {
    awardBadge('phoenix_streak')
    return 'phoenix_streak'
  }
  return null
}

/**
 * Check Time Anchor badge: check-in at the same clock hour 14 consecutive days.
 * Stores hourly check-in history in localStorage.
 * Call this on every check-in.
 */
export function checkTimeAnchor(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('time_anchor')) return null

  try {
    const now = new Date()
    const hour = now.getHours()
    const todayStr = now.toISOString().slice(0, 10)
    const key = 'time_anchor_log'
    const stored = localStorage.getItem(key)
    const log: Array<{ date: string; hour: number }> = stored ? JSON.parse(stored) : []

    // Only log once per day
    const todayEntry = log.find(e => e.date === todayStr)
    if (!todayEntry) {
      log.push({ date: todayStr, hour })
      // Keep only last 20 days
      const recent = log.slice(-20)
      localStorage.setItem(key, JSON.stringify(recent))

      // Count consecutive days at the same hour
      if (recent.length >= 14) {
        const sorted = [...recent].sort((a, b) => a.date.localeCompare(b.date))
        let consecutive = 1
        const anchorHour = sorted[sorted.length - 1].hour
        for (let i = sorted.length - 1; i > 0; i--) {
          const prev = sorted[i - 1]
          const curr = sorted[i]
          const dayDiff = Math.round(
            (new Date(curr.date).getTime() - new Date(prev.date).getTime())
            / (1000 * 60 * 60 * 24)
          )
          if (dayDiff === 1 && prev.hour === anchorHour) {
            consecutive++
            if (consecutive >= 14) {
              awardBadge('time_anchor')
              return 'time_anchor'
            }
          } else {
            break
          }
        }
      }
    }
  } catch { /* non-critical */ }

  return null
}

// ── Word turn detection ───────────────────────────────────────────────────────

/** Word turn map: phrase patterns → badge IDs */
const WORD_TURNS: Array<{ patterns: RegExp; badge: BadgeType }> = [
  // ── v1 — Core word turns ──────────────────────────────────────────────────
  { patterns: /\b(ritual|rituals)\b/i,             badge: 'ritual_keeper' },
  { patterns: /\b(breathe|breathing|breath)\b/i,   badge: 'breath_anchor' },
  { patterns: /\b(grateful|gratitude|thankful)\b/i,badge: 'gratitude_node' },
  { patterns: /\b(ocean|water|sea|tide|wave)\b/i,  badge: 'aquatic_resonance' },
  { patterns: /\b(stars?|galaxy|constellation)\b/i,badge: 'stargazer' },
  { patterns: /\bhome\b/i,                          badge: 'grounded_signal' },
  { patterns: /\b(dream|dreaming|dreamed|dreamt)\b/i, badge: 'dream_log' },
  { patterns: /\b(pain|painful|difficult|struggle|hard|suffering)\b/i, badge: 'courage_pulse' },
  { patterns: /\b(love|heart|loving|beloved)\b/i,  badge: 'heart_signal' },
  { patterns: /\b(silence|quiet|still|stillness)\b/i, badge: 'the_quiet' },
  { patterns: /\b(future|tomorrow|ahead|forward)\b/i, badge: 'horizon_seeker' },
  { patterns: /\bLOT\b/,                            badge: 'meta_signal' },
  // ── v2 — Sci-Fi Arcade Expansion ─────────────────────────────────────────
  { patterns: /\b(reboot|restart)\b/i,             badge: 'reboot_sequence' },
  { patterns: /\b404\b/,                            badge: 'not_lost_404' },
  { patterns: /\bglitch(ed|ing)?\b/i,              badge: 'signal_glitch' },
  { patterns: /\bCOSMO\b/,                          badge: 'cosmic_twin' },
  { patterns: /\bquantum\b/i,                       badge: 'quantum_observer' },
  { patterns: /\bneural\b/i,                        badge: 'neural_architect' },
  { patterns: /\bcode\b/i,                          badge: 'code_witch' },
  { patterns: /\b(sleep|resting|rest)\b/i,          badge: 'recharge_mode' },
  { patterns: /\b(coffee|tea|espresso)\b/i,         badge: 'fuel_protocol' },
  { patterns: /\bmusic\b/i,                          badge: 'frequency' },
  { patterns: /\b(run|running|walk|walking|jog|jogging)\b/i, badge: 'kinetic_protocol' },
  { patterns: /\b(sun|sunlight|sunbeam|light)\b/i, badge: 'solar_charge' },
  { patterns: /\b(fear|afraid|scared|frightened)\b/i, badge: 'shadow_protocol' },
  { patterns: /\b(change|changing|changed)\b/i,    badge: 'phase_shift' },
  { patterns: /\b(accept|acceptance|let go|letting go|release)\b/i, badge: 'acceptance_node' },
  { patterns: /\b(now|moment|present)\b/i,         badge: 'present_moment' },
  { patterns: /\b(universe|cosmos|cosmic)\b/i,     badge: 'cosmic_scale' },
  { patterns: /\b(alive|living|life)\b/i,          badge: 'vital_signal' },
  // ── v5 — Signal Codex ────────────────────────────────────────────────────
  { patterns: /\bsolitude\b/i,                      badge: 'solitude_mode' },
  { patterns: /\bwonder(ed|ing|s)?\b/i,             badge: 'wonder_protocol' },
  { patterns: /\bphoenix\b/i,                       badge: 'phoenix_sequence' },
  { patterns: /\b(align|aligned|aligning|alignment)\b/i, badge: 'alignment_lock' },
  { patterns: /\b(witness|witnessed|witnessing)\b/i,badge: 'witness_log' },
  { patterns: /\b(orbit|orbits|orbiting|orbital)\b/i, badge: 'orbital_pattern' },
  { patterns: /\b(forge|forged|forging)\b/i,        badge: 'forge_protocol' },
  { patterns: /\bmind\b/i,                           badge: 'neuro_link' },
  { patterns: /\b(light|lights|lit)\b/i,             badge: 'photon_signal' },
  { patterns: /\b(energy|energized|energetic)\b/i,  badge: 'field_charge' },
  { patterns: /\b(voyage|voyaging)\b/i,              badge: 'voyage_mode' },
  { patterns: /\bgravity\b/i,                        badge: 'gravity_lock' },
  // ── v6 — The Becoming Lexicon ────────────────────────────────────────────
  { patterns: /\b(surrender|surrendered|surrendering)\b/i, badge: 'surrender_signal' },
  { patterns: /\b(restore|restored|restoring|restoration)\b/i, badge: 'restore_protocol' },
  { patterns: /\b(anchor|anchored|anchoring)\b/i,   badge: 'anchor_lock' },
  { patterns: /\bthreshold\b/i,                      badge: 'threshold_gate' },
  { patterns: /\b(emerge|emerged|emerging|emergence)\b/i, badge: 'emergence_sequence' },
  { patterns: /\b(exhale|exhaled|exhaling)\b/i,      badge: 'exhale_wave' },
  { patterns: /\b(clear|cleared|clearing|clarity)\b/i, badge: 'clear_field' },
  { patterns: /\b(rise|risen|rising|arose)\b/i,      badge: 'rise_signal' },
  { patterns: /\b(presence|present)\b/i,             badge: 'presence_core' },
  { patterns: /\bbold\b/i,                           badge: 'bold_protocol' },
  { patterns: /\b(trust|trusted|trusting)\b/i,       badge: 'trust_lock' },
  { patterns: /\b(shift|shifted|shifting)\b/i,       badge: 'shift_sequence' },
  // ── v7 — The Rogue Archive ────────────────────────────────────────────────
  { patterns: /\bloot(ed|ing)?\b/i,                  badge: 'loot_drop' },
  { patterns: /\bboss(es)?\b/i,                      badge: 'boss_encounter' },
  { patterns: /\bsave(d|s)?\b/i,                     badge: 'save_state' },
  { patterns: /\brespawn(ed|ing)?\b/i,               badge: 'respawn_point' },
  { patterns: /\bgrind(ing|ed)?\b/i,                 badge: 'grind_mode' },
  { patterns: /\blevel(ed|ing|s)?\b/i,               badge: 'level_gained' },
  { patterns: /\bquest(s|ed|ing)?\b/i,               badge: 'quest_log' },
  { patterns: /\bpotion(s)?\b/i,                     badge: 'potion_protocol' },
  { patterns: /\bdungeon(s)?\b/i,                    badge: 'dungeon_cleared' },
  { patterns: /\barmou?r(ed|ing)?\b/i,               badge: 'armor_up' },
  { patterns: /\bstealth\b/i,                        badge: 'stealth_mode' },
  { patterns: /\brogue\b/i,                          badge: 'rogue_state' },
  // ── v8 — The Mainframe ────────────────────────────────────────────────────
  { patterns: /\bcompile(d|s|r)?\b/i,                badge: 'compile_run' },
  { patterns: /\bexecute(d|s)?\b/i,                  badge: 'execute_path' },
  { patterns: /\bbuffer(ed|ing|s)?\b/i,              badge: 'buffer_flush' },
  { patterns: /\bstack(ed|ing|s)?\b/i,               badge: 'stack_clear' },
  { patterns: /\bpatch(ed|es|ing)?\b/i,              badge: 'patch_applied' },
  { patterns: /\bfork(ed|ing|s)?\b/i,                badge: 'fork_event' },
  { patterns: /\bterminal\b/i,                       badge: 'terminal_session' },
  { patterns: /\bnull\b/i,                           badge: 'null_pointer' },
  { patterns: /\bseed(ed|ing|s)?\b/i,                badge: 'seed_planted' },
  { patterns: /\bloop(ed|ing|s)?\b/i,                badge: 'loop_detected' },
  { patterns: /\broot\b/i,                           badge: 'root_access' },
  { patterns: /\bdebug(ged|ging|s)?\b/i,             badge: 'debug_mode_badge' },
  // ── v9 — The Arcade Cabinet ──────────────────────────────────────────────────
  { patterns: /\bcoin(s)?\b/i,                       badge: 'coin_dropped' },
  { patterns: /\bpixel(s|ated|ate)?\b/i,             badge: 'pixel_recognized' },
  { patterns: /\bsprite(s)?\b/i,                     badge: 'sprite_active' },
  { patterns: /\bscore(d|s|board)?\b/i,              badge: 'score_logged' },
  { patterns: /\b(life|lives|extra.?life)\b/i,       badge: 'life_remaining' },
  { patterns: /\bjoystick(s)?\b/i,                   badge: 'input_received' },
  { patterns: /\bblip(s|ped|ping)?\b/i,              badge: 'signal_blip' },
  { patterns: /\bcontinue(d|s)?\b/i,                 badge: 'continue_selected' },
  { patterns: /\bhigh.?score\b/i,                    badge: 'high_signal' },
  { patterns: /\breset(s|ting|ted)?\b/i,             badge: 'reset_protocol' },
  { patterns: /\bquarter(s|back)?\b/i,               badge: 'quarter_offered' },
  { patterns: /\bcheat(s|ed|ing|.?code)?\b/i,        badge: 'cheat_code_entered' },
  // ── v10 — The Spell Book ──────────────────────────────────────────────────────
  { patterns: /\bspell(s|ed|ing|bound)?\b/i,         badge: 'spell_cast' },
  { patterns: /\bcast(s|ing)?\b/i,                   badge: 'cast_signal' },
  { patterns: /\binvoke(d|s|r)?\b/i,                 badge: 'invoked' },
  { patterns: /\barcane\b/i,                         badge: 'arcane_entry' },
  { patterns: /\bsigil(s)?\b/i,                      badge: 'sigil_drawn' },
  { patterns: /\btome(s)?\b/i,                       badge: 'tome_keeper' },
  { patterns: /\bgrimoire(s)?\b/i,                   badge: 'grimoire_open' },
  { patterns: /\bward(s|ed|ing)?\b/i,                badge: 'ward_active' },
  { patterns: /\bmana\b/i,                           badge: 'mana_check' },
  { patterns: /\bfamiliar(s)?\b/i,                   badge: 'familiar_bond' },
  { patterns: /\bchapter(s)?\b/i,                    badge: 'chapter_mark' },
  { patterns: /\bverse(s)?\b/i,                      badge: 'verse_logged' },
  // ── v11 — The Navigator ───────────────────────────────────────────────────────
  { patterns: /\bdrift(s|ed|ing)?\b/i,               badge: 'nav_drift' },
  { patterns: /\bvector(s|ed|ing)?\b/i,              badge: 'nav_vector' },
  { patterns: /\bbearing(s)?\b/i,                    badge: 'nav_bearing' },
  { patterns: /\bwaypoint(s)?\b/i,                   badge: 'nav_waypoint' },
  { patterns: /\bchart(s|ed|ing)?\b/i,               badge: 'nav_chart' },
  { patterns: /\bmagnetic\b/i,                       badge: 'nav_magnetic' },
  { patterns: /\bmeridian(s)?\b/i,                   badge: 'nav_meridian' },
  { patterns: /\bcourse(s|d)?\b/i,                   badge: 'nav_course' },
  { patterns: /\bheading(s)?\b/i,                    badge: 'nav_heading' },
  { patterns: /\blandmark(s)?\b/i,                   badge: 'nav_landmark' },
  { patterns: /\bnavigate(d|s|r)?\b/i,               badge: 'nav_navigate' },
  { patterns: /\bcompass(es)?\b/i,                   badge: 'nav_compass' },
  // ── Secret Boss word triggers ─────────────────────────────────────────────────
  { patterns: /\bi am lot\b/i,                       badge: 'i_am_lot' },
  { patterns: /\bmalibu\b/i,                         badge: 'malibu' },
  { patterns: /\bkuzya\b/i,                          badge: 'the_cat_knows' },
  { patterns: /\b0451\b/,                            badge: 'key_code' },
  // ── v11 Secret Boss — Terra Incognita word triggers ───────────────────────────
  { patterns: /dead.?reckoning/i,                    badge: 'dead_reckoning_word' },
  { patterns: /terra.?incognita/i,                   badge: 'terra_incognita' },
  { patterns: /(magnetic.?north|true.?north)/i,       badge: 'true_north' },
  // ── v14 — The Starship Deck ───────────────────────────────────────────────
  { patterns: /\blaunch(ed|ing|es)?\b/i,              badge: 'launch_confirmed' },
  { patterns: /\bmission(s)?\b/i,                     badge: 'mission_active' },
  { patterns: /\bastronaut(s)?\b/i,                   badge: 'astronaut_mode' },
  { patterns: /\bcapsule(s)?\b/i,                     badge: 'capsule_entry' },
  { patterns: /\btelemetry\b/i,                       badge: 'telemetry_live' },
  { patterns: /\bcountdown(s)?\b/i,                   badge: 'countdown_initiated' },
  { patterns: /\bre-?entry\b/i,                       badge: 'reentry_burn' },
  { patterns: /\bcrew\b/i,                            badge: 'crew_signal' },
  { patterns: /\bstarship(s)?\b/i,                    badge: 'starship_mode' },
  { patterns: /\bmodule(s)?\b/i,                      badge: 'module_locked' },
  { patterns: /\bdocking\b/i,                         badge: 'docking_complete' },
  { patterns: /\bspacewalk(s|ed|ing)?\b/i,            badge: 'spacewalk_mode' },
  // ── v14 Secret Boss — Final Transmission word triggers ──────────────────────
  { patterns: /\bhouston\b/i,                         badge: 'houston_signal' },
  { patterns: /\bgagarin\b/i,                         badge: 'gagarin_echo' },
  { patterns: /pale.?blue.?dot/i,                     badge: 'sagan_protocol' },
  // ── v15 — The Oracle Archive ─────────────────────────────────────────────
  { patterns: /\boracle(s)?\b/i,                       badge: 'oracle_consulted' },
  { patterns: /\brune(s)?\b/i,                         badge: 'rune_detected' },
  { patterns: /\bprophecy\b|\bprophesy\b/i,             badge: 'prophecy_logged' },
  { patterns: /\bscroll(s)?\b/i,                       badge: 'scroll_opened' },
  { patterns: /\bamplif(y|ied|ying|ication)\b/i,        badge: 'signal_amplified' },
  { patterns: /\brelay(ed|ing|s)?\b/i,                  badge: 'relay_active' },
  { patterns: /\bencrypt(ed|ing|ion|s)?\b/i,            badge: 'encrypted_entry' },
  { patterns: /\bpulse(s|d)?\b/i,                      badge: 'pulse_detected' },
  { patterns: /\bcascade(s|d|ing)?\b/i,                 badge: 'cascade_event' },
  { patterns: /\bconverge(s|d|nce)?\b|\bconvergence\b/i, badge: 'convergence_point' },
  { patterns: /\bsync(ed|ing|hronize[ds]?)?\b/i,        badge: 'sync_complete' },
  { patterns: /\bcalibrat(e|ed|ion|ing)\b/i,            badge: 'calibration_active' },
  // ── v15 Secret Boss — Hidden Protocol word triggers ──────────────────────────
  { patterns: /\b42\b/,                                badge: 'the_answer' },
  { patterns: /\bseldon\b/i,                           badge: 'seldon_plan' },
  { patterns: /heat.?death/i,                          badge: 'big_crunch' },
  // ── v12 — The Alchemist ────────────────────────────────────────────────────
  { patterns: /\btransmute(d|s|r)?\b/i,               badge: 'transmutation_event' },
  { patterns: /\bcrucible(s)?\b/i,                    badge: 'crucible_forged' },
  { patterns: /\bdistill(ed|s|ing|ation)?\b/i,        badge: 'distillation_complete' },
  { patterns: /\bcatalyst(s)?\b/i,                    badge: 'catalyst_detected' },
  { patterns: /\balloy(s|ed|ing)?\b/i,                badge: 'alloy_formed' },
  { patterns: /\bsublimate(d|s|ing|ion)?\b/i,         badge: 'sublimation_signal' },
  { patterns: /\bprima\b/i,                            badge: 'prima_materia_word' },
  { patterns: /\bopus\b/i,                             badge: 'magnum_opus' },
  { patterns: /\belixir(s)?\b/i,                      badge: 'elixir_found' },
  { patterns: /\bchrysal(is|id)?\b/i,                 badge: 'chrysalis_state' },
  { patterns: /\brefine(d|s|r|ment|ments|ing|ry)?\b/i, badge: 'refinement_active' },
  { patterns: /\banneal(ed|s|ing)?\b/i,               badge: 'annealed' },
  // ── v12 Secret Boss — The Philosopher's Vault ────────────────────────────
  { patterns: /philosopher'?s\s+stone/i,               badge: 'philosopher_stone_word' },
  { patterns: /prima\s+materia/i,                      badge: 'prima_materia_signal_word' },
  { patterns: /\bouroboros\b/i,                        badge: 'ouroboros' },
  // ── v16 — The Quantum Library ─────────────────────────────────────────────
  { patterns: /\bentangle(d|s|ment)?\b/i,              badge: 'entanglement_signal' },
  { patterns: /\bsingularity\b/i,                      badge: 'singularity_gate' },
  { patterns: /\bmatrix\b/i,                           badge: 'matrix_signal' },
  { patterns: /\bcortex\b/i,                           badge: 'cortex_online' },
  { patterns: /\bholograph?(ic)?\b/i,                  badge: 'hologram_projection' },
  { patterns: /\buplink(s|ed|ing)?\b/i,                badge: 'uplink_active' },
  { patterns: /\bgrid(s|ded|ding)?\b/i,                badge: 'grid_secured' },
  { patterns: /\boverride(s|d|ing)?\b/i,               badge: 'override_sequence' },
  { patterns: /\bclone(d|s|r)?\b/i,                   badge: 'clone_signal' },
  { patterns: /\bbandwidth\b/i,                        badge: 'bandwidth_open' },
  { patterns: /\bsynthetic\b/i,                        badge: 'synthetic_awareness' },
  { patterns: /\b(cipher|cypher|decrypt|decode)(d|s|ing|er)?\b/i, badge: 'cypher_unlocked' },
  // ── v13 Secret Boss — The Terminal Vault word triggers ────────────────────────
  { patterns: /\bspice(s)?\b/i,                        badge: 'dune_signal' },
  { patterns: /\bpsychohistory\b/i,                    badge: 'foundation_word' },
  { patterns: /\bcyberspace\b/i,                       badge: 'neuromancer_signal' },
  // ── v17 — THE NEON ARCADE ──────────────────────────────────────────────────
  { patterns: /\bneon\b/i,                             badge: 'neon_alive' },
  { patterns: /\bcombo(s)?\b/i,                        badge: 'combo_keeper' },
  { patterns: /\bhigh[\s-]?score(s)?\b/i,              badge: 'highscore_day' },
  { patterns: /\bfree[\s-]?play\b/i,                   badge: 'freeplay_mode' },
  { patterns: /\b(extra[\s-]?life|1[\s-]?up)\b/i,      badge: 'extralife_log' },
  { patterns: /\bspeed[\s-]?run(s|ning|ner)?\b/i,      badge: 'speedrun_focus' },
  { patterns: /\bside[\s-]?quest(s)?\b/i,              badge: 'side_quest_filed' },
  { patterns: /\bsurge(d|s|ing)?\b/i,                  badge: 'surge_detected' },
  { patterns: /\bcartridge(s)?\b/i,                    badge: 'cartridge_nostalgia' },
  { patterns: /\bcontinue(d|s|ing)?\b/i,               badge: 'continue_signal' },
  { patterns: /\bjoystick(s)?\b/i,                     badge: 'joystick_held' },
  { patterns: /\bcheckpoint(s|ed)?\b/i,                badge: 'checkpoint_saved' },
  // ── v14 Secret Boss — THE BOSS ROOM word triggers ──────────────────────────
  { patterns: /\bmetal[\s-]?gear\b/i,                  badge: 'kojima_signal' },
  { patterns: /\bturing\b/i,                           badge: 'turing_key' },
  { patterns: /\bkonami\b/i,                           badge: 'konami_code' },
  // ── v18 — THE MIDNIGHT RADIO ──────────────────────────────────────────────
  { patterns: /\bfrequenc(y|ies)\b/i,                  badge: 'frequency_held' },
  { patterns: /\bbroadcast(ing|s|ed)?\b/i,             badge: 'broadcast_live' },
  { patterns: /\bwavelength(s)?\b/i,                   badge: 'wavelength_match' },
  { patterns: /\bantenna(s|e)?\b/i,                    badge: 'antenna_raised' },
  { patterns: /\breception\b/i,                        badge: 'reception_strong' },
  { patterns: /\btransmit(s|ted|ting)?|transmission(s)?\b/i, badge: 'transmission_sent' },
  { patterns: /\btuned?\s*(in)?\b|\btuning\b/i,        badge: 'tuned_in' },
  { patterns: /\bchannel(s|ed|ing)?\b/i,               badge: 'channel_open' },
  { patterns: /\bcarrier(s)?\b/i,                      badge: 'carrier_active' },
  { patterns: /\bamplif(y|ied|ies|ying)|amplitude(s)?\b/i, badge: 'amplitude_rising' },
  { patterns: /\binterference\b/i,                     badge: 'interference_noted' },
  { patterns: /\bmodulat(e|es|ed|ing|ion)\b/i,         badge: 'modulation_set' },
  // ── v15 Secret Boss — THE DEEP SIGNAL word triggers ─────────────────────────
  { patterns: /\bcosmos\b/i,                           badge: 'sagan_signal' },
  { patterns: /\btesla\b/i,                            badge: 'tesla_current' },
  { patterns: /\barecibo\b/i,                          badge: 'arecibo_response' },
  // ── v19 — THE BIO-TERMINAL ────────────────────────────────────────────────────
  { patterns: /\b(pulse|heartbeat|heart[\s-]?rate)\b/i,                badge: 'pulse_signal' },
  { patterns: /\b(cortisol|stress[\s-]?hormone|fight[\s-]?or[\s-]?flight)\b/i, badge: 'cortisol_log' },
  { patterns: /\b(circadian|body[\s-]?clock|circadian[\s-]?rhythm)\b/i, badge: 'circadian_gate' },
  { patterns: /\b(rem[\s-]?sleep|deep[\s-]?sleep|restorative[\s-]?sleep)\b|\bREM\b/, badge: 'rem_active' },
  { patterns: /\bdopamine\b/i,                                          badge: 'dopamine_loop' },
  { patterns: /\b(serotonin|wellbeing)\b/i,                             badge: 'serotonin_wave' },
  { patterns: /\b(neuroplasticit(y|ies)|neuroplastic|rewir(e|es|ed|ing))\b/i, badge: 'neuroplastic' },
  { patterns: /\b(vagal|vagus|vagus[\s-]?nerve|parasympathetic)\b/i,    badge: 'vagal_anchor' },
  { patterns: /\b(prefrontal|executive[\s-]?function|frontal[\s-]?lobe)\b/i, badge: 'cortex_engaged' },
  { patterns: /\b(endorphin(s)?|runner[’']?s[\s-]?high)\b/i,       badge: 'endorphin_run' },
  { patterns: /\b(biorhythm(s)?|body[\s-]?rhythm|natural[\s-]?rhythm)\b/i, badge: 'rhythm_locked' },
  { patterns: /\b(homeostasis|equilibrium|baseline)\b/i,                badge: 'homeostasis' },
  // ── v16 Secret Boss — THE NEURAL VAULT word triggers ─────────────────────────
  { patterns: /\bcajal\b/i,                                             badge: 'cajal_signal' },
  { patterns: /\bkandel\b/i,                                            badge: 'kandel_key' },
  { patterns: /\b(phantom[\s-]?limb|ramachandran)\b/i,                  badge: 'ramachandran_rx' },
  // ── v20 — THE CODEX READER ────────────────────────────────────────────────────
  { patterns: /\basimov\b/i,                                            badge: 'asimov_protocol' },
  { patterns: /\b(fremen|arrakis|sandworm|bene[\s-]?gesserit|paul[\s-]?atreides)\b/i, badge: 'dune_path' },
  { patterns: /\b(red[\s-]?pill|blue[\s-]?pill|rabbit[\s-]?hole|morpheus)\b/i,        badge: 'matrix_jack' },
  { patterns: /\b(wintermute|console[\s-]?cowboy|molly[\s-]?millions)\b/i,            badge: 'neuromancer_run' },
  { patterns: /\bdon'?t\s+panic\b|\bbabel[\s-]?fish\b|\bheart[\s-]?of[\s-]?gold\b|\b42\s+(is\s+the\s+answer|percent)\b/i, badge: 'hitchhiker_42' },
  { patterns: /\b(doublethink|thoughtcrime|newspeak|big[\s-]?brother|room[\s-]?101)\b/i, badge: 'orwell_log' },
  { patterns: /\b(fahrenheit|montag|firemen[\s-]?burn|ray[\s-]?bradbury)\b|\b451\b/i,    badge: 'bradbury_ember' },
  { patterns: /\b(le[\s-]?guin|ekumen|gethen|genly[\s-]?ai|hainish)\b/i,              badge: 'le_guin_left' },
  { patterns: /\b(androids[\s-]?dream|electric[\s-]?sheep|blade[\s-]?runner)\b/i,     badge: 'dick_dream' },
  { patterns: /\b(thinking[\s-]?ocean|stanislaw[\s-]?lem)\b/i,                        badge: 'solaris_depth' },
  { patterns: /\b(octavia[\s-]?butler|parable[\s-]?of[\s-]?the|oankali|bloodchild)\b/i, badge: 'octavia_seed' },
  { patterns: /\b(heinlein|stranger[\s-]?in[\s-]?a[\s-]?strange[\s-]?land|starship[\s-]?troopers)\b/i, badge: 'heinlein_grok' },
  // ── v17 Secret Boss — THE HIDDEN LIBRARY word triggers ───────────────────────
  { patterns: /\b(borges|library[\s-]?of[\s-]?babel|forking[\s-]?paths)\b/i,          badge: 'borges_garden' },
  { patterns: /\b(calvino|invisible[\s-]?cities|italo[\s-]?calvino)\b/i,              badge: 'calvino_cities' },
  { patterns: /\b(philip[\s-]?k[\s-]?dick|do[\s-]?androids|valis)\b/i,               badge: 'dick_signal' },
  // ── v21 — THE CYBERSPACE CODEX ────────────────────────────────────────────────
  { patterns: /\b(simulation|construct|agent[\s-]?smith|the[\s-]?oracle)\b/i,         badge: 'matrix_code' },
  { patterns: /\b(cyborg|neural[\s-]?link|brain[\s-]?computer[\s-]?interface|bci)\b/i, badge: 'cyberspace_open' },
  { patterns: /\bgrok(ked|king|s)?\b/i,                                               badge: 'grok_complete' },
  { patterns: /\b(ansible|ekumen|instantaneous[\s-]?communication)\b/i,               badge: 'ansible_link' },
  { patterns: /\b(melange|prescient|spice[\s-]?(flow|harvest|trade))\b/i,             badge: 'spice_flow' },
  { patterns: /\bgolden[\s-]?path\b|\bforesight[\s-]?of[\s-]?leto\b/i,               badge: 'golden_path' },
  { patterns: /\b(ocean[\s-]?consciousness|contact[\s-]?impossible|solaris[\s-]?responds)\b/i, badge: 'solaris_call' },
  { patterns: /\b(seldon[\s-]?plan|second[\s-]?foundation|mathematicians[\s-]?of)\b/i, badge: 'foundation_key' },
  { patterns: /\bneuromancer\b|\bwilliam[\s-]?gibson\b|\bsprawl[\s-]?trilogy\b/i,    badge: 'neuromancer_jack' },
  { patterns: /\breplicant\b|\bmore[\s-]?human[\s-]?than[\s-]?human\b|\bandroid[\s-]?dreams\b/i, badge: 'replicant_wake' },
  { patterns: /\b(uplift|transcendence|transcending|becoming[\s-]?more)\b/i,          badge: 'uplift_arc' },
  { patterns: /\bleft[\s-]?hand[\s-]?of[\s-]?darkness\b|\bwinter[\s-]?planet\b|\bgethen\b/i, badge: 'left_hand' },
  // ── v18 Secret Boss — THE LIBRARY STACK word triggers ────────────────────────
  { patterns: /\bwilliam[\s-]?gibson\b|\bsprawl\b|\bneuromancer\b.*\bgibson\b/i,       badge: 'gibson_key' },
  { patterns: /\bdo[\s-]?androids[\s-]?dream\b|\bphilip[\s-]?k[\s-]?dick\b|\bpkd\b/i, badge: 'dick_mirror' },
  { patterns: /\bstanislaw[\s-]?lem\b|\bcyberiad\b|\bsolaris\b.*\blem\b/i,             badge: 'lem_observer' },
  // ── v22 — THE HERO'S JOURNEY ──────────────────────────────────────────────────
  { patterns: /\bcall[\s-]?to[\s-]?adventure\b|\bjourney[\s-]?calls?\b/i,              badge: 'call_heard' },
  { patterns: /\bthreshold\b|\bcrossing[\s-]?the[\s-]?line\b|\bnew[\s-]?world[\s-]?(begins|started)\b/i, badge: 'threshold_crossed' },
  { patterns: /\bmentor\b|\bwise[\s-]?(guide|advisor|teacher|elder)\b|\bguardian[\s-]?spirit\b/i, badge: 'mentor_arrived' },
  { patterns: /\bordeal\b|\bsurvived[\s-]?(the[\s-])?test\b|\bgreatest[\s-]?challenge\b/i, badge: 'ordeal_survived' },
  { patterns: /\belixir\b|\bthe[\s-]?boon\b|\btreasure[\s-]?(found|carried|home)\b/i,  badge: 'elixir_found' },
  { patterns: /\bshadow[\s-]?self\b|\bdark[\s-]?night[\s-]?of[\s-]?the\b|\binner[\s-]?demon\b/i, badge: 'shadow_met' },
  { patterns: /\binnermost[\s-]?cave\b|\bdarkest[\s-]?moment\b|\bbottom[\s-]?of[\s-]?(the[\s-])?pit\b/i, badge: 'innermost_cave' },
  { patterns: /\bshapeshifter\b|\btransformed\b|\bno[\s-]?longer[\s-]?the[\s-]?same\b/i, badge: 'shapeshifter' },
  { patterns: /\bherald\b|\bwake[\s-]?up[\s-]?call\b|\blife[\s-]?interrupted\b/i,     badge: 'herald_call' },
  { patterns: /\btrickster\b|\bcoyote[\s-]?wisdom\b|\bfool'?s[\s-]?wisdom\b/i,         badge: 'trickster_mode' },
  { patterns: /\bally\b|\bfound[\s-]?my[\s-]?tribe\b|\bcompanion[\s-]?on[\s-]?(the[\s-])?journey\b/i, badge: 'ally_gained' },
  { patterns: /\bthe[\s-]?return\b|\broad[\s-]?to[\s-]?return\b|\bcoming[\s-]?home[\s-]?(changed|different|wiser)\b/i, badge: 'return_road' },
  // ── v19 Secret Boss — THE MYTHIC VAULT word triggers ─────────────────────────
  { patterns: /one[\s-]?ring[\s-]?(to[\s-]?rule|to[\s-]?find)|my[\s-]?precious|\bring[\s-]?of[\s-]?power/i, badge: 'tolkien_ring' },
  { patterns: /\b(odysseus|ulysses|ithaca|penelope|telemachus|cyclops)\b/i,             badge: 'odysseus_bow' },
  { patterns: /\b(gilgamesh|enkidu|great[\s-]?flood|utnapishtim|cedar[\s-]?forest)\b/i, badge: 'gilgamesh_word' },
  // ── v24 — THE ROGUELITE CODEX word turns ─────────────────────────────────────
  { patterns: /\bpermadeath\b|\bpermanent[\s-]?death\b|\bone[\s-]?life\b|\bno[\s-]?continues\b/i,                badge: 'permadeath_accepted' },
  { patterns: /\bprocgen\b|\brandom[\s-]?seed\b|\bprocedurally[\s-]?generated\b|\bnew[\s-]?run\b/i,              badge: 'procedural_run' },
  { patterns: /\brng\b|\bgod[\s-]?roll\b|\blucky[\s-]?run\b|\bblessed[\s-]?rng\b/i,                              badge: 'rng_blessed' },
  { patterns: /\bbiome\b|\bnew[\s-]?biome\b|\bfloor[\s-]?biome\b|\benvironment[\s-]?zone\b/i,                    badge: 'biome_entered' },
  { patterns: /\bmeta[\s-]?progression\b|\bpersistent[\s-]?upgrade\b|\bbetween[\s-]?runs\b|\bmetaprogress\b/i,   badge: 'meta_progress' },
  { patterns: /\bsynergy\b|\bbuild[\s-]?synergy\b|\bitem[\s-]?synergy\b|\bcombination[\s-]?discovered\b/i,       badge: 'synergy_found' },
  { patterns: /\bfloor[\s-]?cleared\b|\broom[\s-]?cleared\b|\bfloor[\s-]?complete\b|\bdungeon[\s-]?floor\b/i,   badge: 'floor_cleared' },
  { patterns: /\bmutation\b|\bpassive[\s-]?upgrade\b|\bpicked[\s-]?a[\s-]?passive\b|\bselected[\s-]?upgrade\b/i, badge: 'mutation_chosen' },
  { patterns: /\bheat[\s-]?level\b|\bheat[\s-]?gauge\b|\bdifficulty[\s-]?dial\b|\binfernal[\s-]?arms\b/i,       badge: 'heat_level' },
  { patterns: /\bdivine[\s-]?boon\b|\bboon\b|\bnectar[\s-]?offered\b|\bgods?[\s-]?blessings?\b/i,               badge: 'boon_accepted' },
  { patterns: /\bendless[\s-]?mode\b|\binfinite[\s-]?run\b|\bno[\s-]?escape\b|\bkeep[\s-]?going[\s-]?forever\b/i, badge: 'endless_mode' },
  { patterns: /\bascension\b|\bfinal[\s-]?ascension\b|\btrue[\s-]?ending\b|\bascended\b/i,                       badge: 'ascension_run' },
  // ── v21 Secret Boss — THE ROGUE VAULT word triggers ──────────────────────────
  { patterns: /\bshade\b|\bcharon\b|\bnyx\b|\bthanatos\b|\bhypnos\b|\belysium\b/i,                               badge: 'hades_shade' },
  { patterns: /\bnethack\b|\bascended\b|\byasd\b|\badom\b|\brogue[\s-]?variant\b/i,                              badge: 'nethack_rune' },
  { patterns: /\bgreedier[\s-]?mode\b|\bmega[\s-]?satan\b|\bafterbirth\b|\brepentance\b|\bbinding[\s-]?of\b/i,  badge: 'isaac_secret' },
  // ── v26 THE MAP ROOM — word turns ─────────────────────────────────────────
  { patterns: /\bfog[\s-]?of[\s-]?war\b|\bfog[\s-]?lifted\b|\bclarity[\s-]?came\b|\bemerged[\s-]?from[\s-]?the[\s-]?fog\b/i, badge: 'fog_lifted' },
  { patterns: /\btreasure[\s-]?room\b|\bunexpected[\s-]?find\b|\bfound[\s-]?gold\b|\bjackpot\b|\bthe[\s-]?motherlode\b/i,      badge: 'treasure_room' },
  { patterns: /\bsecret[\s-]?passage\b|\bhidden[\s-]?door\b|\bfound[\s-]?a[\s-]?secret\b|\bsecret[\s-]?room\b/i,              badge: 'secret_passage' },
  { patterns: /\btrap\b|\bdisarmed\b|\bsaw[\s-]?it[\s-]?coming\b|\bdefused[\s-]?it\b/i,                                       badge: 'trap_disarmed' },
  { patterns: /\bupdated[\s-]?my[\s-]?map\b|\bcharted\b|\bnew[\s-]?territory\b|\bmental[\s-]?map\b/i,                         badge: 'map_updated' },
  { patterns: /\blow[\s-]?hp\b|\brunning[\s-]?on[\s-]?empty\b|\bdepleted\b|\btank[\s-]?nearly[\s-]?empty\b/i,                 badge: 'low_hp' },
  { patterns: /\blit[\s-]?a[\s-]?candle\b|\bshed[\s-]?light[\s-]?on\b|\bbrought[\s-]?clarity\b|\billuminated\b/i,            badge: 'torch_lit' },
  { patterns: /\blocked[\s-]?door\b|\bblocked\b|\bnot[\s-]?ready[\s-]?yet\b|\bgated\b/i,                                      badge: 'locked_room' },
  { patterns: /\bfound[\s-]?the[\s-]?key\b|\bthat[\s-]?s[\s-]?the[\s-]?key\b|\bkey[\s-]?insight\b|\bunlocked[\s-]?it\b/i,   badge: 'key_drop' },
  { patterns: /\bfinal[\s-]?room\b|\blast[\s-]?door\b|\bendgame[\s-]?moment\b|\bthis[\s-]?is[\s-]?it\b/i,                    badge: 'final_room' },
  { patterns: /\brest[\s-]?point\b|\bsafe[\s-]?room\b|\btook[\s-]?a[\s-]?rest\b|\brest[\s-]?and[\s-]?recharge\b/i,          badge: 'rest_point' },
  { patterns: /\bfound[\s-]?the[\s-]?path\b|\bway[\s-]?forward\b|\bpath[\s-]?forward\b|\bnext[\s-]?level\b/i,                badge: 'path_found' },
  // ── v23 Secret Boss — THE ANCIENT VAULT word triggers ─────────────────────
  { patterns: /\bdark[\s-]?souls\b|\byou[\s-]?died\b|\bbonfire[\s-]?lit\b|\bestus[\s-]?flask\b|\bpraise[\s-]?the[\s-]?sun\b/i, badge: 'dark_souls_echo' },
  { patterns: /\bd[\s-]?n[\s-]?d\b|\bdungeons?[\s-]?and[\s-]?dragons?\b|\bnat[\s-]?20\b|\bnatural[\s-]?twenty\b|\bdungeon[\s-]?master\b/i, badge: 'd_n_d_roll' },
  { patterns: /\bmyst\b|\briven\b|\batrus\b|\bd[\s-]?ni\b|\blinking[\s-]?book\b/i,                                            badge: 'myst_island' },
  // ── v27 THE CHRONO OPERATOR word triggers ────────────────────────────────
  { patterns: /\btime[\s-]?loop\b|\bstuck[\s-]?in[\s-]?a[\s-]?loop\b|\bgroundhog[\s-]?day\b|\bsame[\s-]?cycle\b/i,          badge: 'time_loop_badge' },
  { patterns: /\bparadox\b|\bcontradiction\b|\bholding[\s-]?both[\s-]?truths\b|\bcognitive[\s-]?dissonance\b/i,               badge: 'paradox_log' },
  { patterns: /\bparallel\b|\balternative[\s-]?version\b|\bwhat[\s-]?if[\s-]?i[\s-]?had\b|\bother[\s-]?me\b/i,               badge: 'parallel_path' },
  { patterns: /\bnew[\s-]?chapter\b|\brewriting\b|\bfresh[\s-]?timeline\b|\bresetting[\s-]?my\b/i,                            badge: 'reset_timeline' },
  { patterns: /\bpast[\s-]?self\b|\byounger[\s-]?self\b|\bwent[\s-]?back[\s-]?to\b|\bold[\s-]?wound\b/i,                     badge: 'past_visitor' },
  { patterns: /\bfuture[\s-]?self\b|\bletter[\s-]?to[\s-]?future\b|\bfuture[\s-]?me\b|\becho[\s-]?from\b/i,                  badge: 'future_echo' },
  { patterns: /\bgrounded[\s-]?in[\s-]?now\b|\bcame[\s-]?back[\s-]?to\b|\banchored\b|\bbrought[\s-]?back\b/i,                badge: 'chrono_anchor' },
  { patterns: /\badrift\b|\blost[\s-]?track[\s-]?of[\s-]?time\b|\btime[\s-]?flew[\s-]?by\b|\blost[\s-]?sense\b/i,            badge: 'time_drifted' },
  { patterns: /\bslow[\s-]?down\b|\bslowed[\s-]?down\b|\btook[\s-]?it[\s-]?slow\b|\bsavored[\s-]?the\b/i,                   badge: 'slow_wave' },
  { patterns: /\bjumped[\s-]?ahead\b|\brushed[\s-]?through\b|\bfast[\s-]?forward\b|\bskipped[\s-]?over\b/i,                  badge: 'skip_frame' },
  { patterns: /\bturning[\s-]?point\b|\bnew[\s-]?era\b|\bhistoric[\s-]?for[\s-]?me\b|\bentered[\s-]?a[\s-]?new[\s-]?era\b/i, badge: 'epoch_turn' },
  { patterns: /\btime[\s-]?capsule\b|\bwrote[\s-]?to[\s-]?future\b|\bletter[\s-]?to[\s-]?future\b|\bsealed\b/i,              badge: 'time_vault' },
  // ── v24 Secret Boss — THE TIME VAULT word triggers ───────────────────────
  { patterns: /\btime[\s-]?machine\b|\btime[\s-]?traveler\b|\bh\.?g\.?[\s-]?wells\b|\bwar[\s-]?of[\s-]?the[\s-]?worlds\b/i, badge: 'wells_machine' },
  { patterns: /\bubik\b|\bpalmer[\s-]?eldritch\b|\btime[\s-]?out[\s-]?of[\s-]?joint\b|\bflow[\s-]?my[\s-]?tears\b/i,        badge: 'dick_time' },
  { patterns: /\bunstuck[\s-]?in[\s-]?time\b|\bbilly[\s-]?pilgrim\b|\bslaughterhouse\b|\bvonnegut\b/i,                        badge: 'vonnegut_stuck' },
  // ── v28 THE DUNGEON DELVER word triggers ──────────────────────────────────
  { patterns: /\bcritical[\s-]?success\b|\bscored[\s-]?a[\s-]?critical\b|\bperfect[\s-]?execution\b|\brolled[\s-]?perfectly\b|\bcrits?\b/i, badge: 'nat_twenty' },
  { patterns: /\bsaving[\s-]?throw\b|\bmade[\s-]?the[\s-]?save\b|\bresist[\s-]?the[\s-]?pull\b|\bdodged[\s-]?the[\s-]?blow\b/i,              badge: 'saving_throw' },
  { patterns: /\bleveled[\s-]?up\b|\bgained[\s-]?experience\b|\bnext[\s-]?level\b|\bcharacter[\s-]?growth\b|\bupgraded[\s-]?my\b/i,          badge: 'level_up_check' },
  { patterns: /\brolling[\s-]?the[\s-]?dice\b|\bleft[\s-]?it[\s-]?to[\s-]?chance\b|\bdice[\s-]?fall\b|\brisk[\s-]?the[\s-]?roll\b/i,        badge: 'roll_for_it' },
  { patterns: /\bdark[\s-]?corridor\b|\bwinding[\s-]?path[\s-]?down\b|\bcarved[\s-]?my[\s-]?way\b|\binto[\s-]?the[\s-]?depths\b|\blost[\s-]?in[\s-]?the\b/i, badge: 'dungeon_crawl' },
  { patterns: /\blong[\s-]?arc\b|\bcharacter[\s-]?arc\b|\bstory[\s-]?arc\b|\brunning[\s-]?campaign\b|\bthe[\s-]?long[\s-]?campaign\b/i,       badge: 'campaign_log_badge' },
  { patterns: /\bwearing[\s-]?many[\s-]?hats\b|\btwo[\s-]?paths[\s-]?at[\s-]?once\b|\bhybrid[\s-]?skill\b|\bboth[\s-]?roles\b|\bhyphenated[\s-]?identity\b/i, badge: 'multiclass_moment' },
  { patterns: /\bnoticed[\s-]?something\b|\bpaying[\s-]?closer[\s-]?attention\b|\blooked[\s-]?closer\b|\bsituational[\s-]?awareness\b/i,      badge: 'perception_check' },
  { patterns: /\bhit[\s-]?points\b|\brunning[\s-]?on[\s-]?fumes\b|\benergy[\s-]?depleted\b|\blow[\s-]?on[\s-]?reserves\b|\brunning[\s-]?empty\b/i, badge: 'hit_points_low' },
  { patterns: /\bfull[\s-]?recovery\b|\brestorative[\s-]?sleep\b|\bdeep[\s-]?sleep[\s-]?night\b|\brested[\s-]?and[\s-]?restored\b|\blong[\s-]?rest\b/i, badge: 'long_rest_badge' },
  { patterns: /\bkept[\s-]?going[\s-]?despite\b|\bendured[\s-]?the\b|\bstamina[\s-]?to\b|\bsheer[\s-]?persistence\b|\bconstitution[\s-]?to\b/i, badge: 'constitution_save' },
  { patterns: /\bfinal[\s-]?encounter\b|\bdecisive[\s-]?moment\b|\bmoment[\s-]?of[\s-]?truth\b|\bnow[\s-]?or[\s-]?never\b|\bthis[\s-]?is[\s-]?the[\s-]?one\b/i, badge: 'final_encounter' },
  // ── v25 Secret Boss — THE DRAGON'S VAULT word triggers ───────────────────
  { patterns: /\bmoria\b|\bmines[\s-]?of[\s-]?moria\b|\byou[\s-]?shall[\s-]?not[\s-]?pass\b|\bbalrog\b|\bkhazad[\s-]?dum\b/i,               badge: 'tolkien_dungeon' },
  { patterns: /\bgary[\s-]?gygax\b|\bpen[\s-]?and[\s-]?paper[\s-]?rpg\b|\btabletop[\s-]?rpg\b|\bdave[\s-]?arneson\b|\bpen[\s-]?and[\s-]?paper\b/i, badge: 'gygax_voice' },
  { patterns: /\bdragon[\s-]?hoard\b|\bsmaug\b|\bancient[\s-]?dragon\b|\bfirebreather\b|\bye[\s-]?olde[\s-]?dragon\b/i,                     badge: 'dragon_hoard' },
  // ── v29 Word Turns — THE JRPG ENGINE ────────────────────────────────────
  { patterns: /\boverworld\b|\bworld[\s-]?map\b|\bzoomed[\s-]?out\b|\bbigger[\s-]?picture\b|\bthe[\s-]?whole[\s-]?map\b/i,                     badge: 'overworld_step' },
  { patterns: /\binn\b|\brested[\s-]?at\b|\bsave[\s-]?state\b|\bfull[\s-]?rest\b|\brecovered[\s-]?my[\s-]?hp\b/i,                             badge: 'inn_rested_badge' },
  { patterns: /\bparty\b|\bfound[\s-]?my[\s-]?party\b|\bmy[\s-]?companions\b|\bteam[\s-]?assembled\b|\bwe[\s-]?are[\s-]?the[\s-]?party\b/i,   badge: 'party_formed' },
  { patterns: /\blimit[\s-]?break\b|\btrance[\s-]?state\b|\bawakened[\s-]?power\b|\bbeyond[\s-]?my[\s-]?limits\b|\bunleashed\b/i,               badge: 'limit_break_badge' },
  { patterns: /\bphoenix[\s-]?down\b|\bback[\s-]?from[\s-]?the[\s-]?dead\b|\bkko[\s-]?recovery\b|\brose[\s-]?again\b|\bfell[\s-]?and[\s-]?got[\s-]?back\b/i, badge: 'phoenix_down_badge' },
  { patterns: /\brandom[\s-]?encounter\b|\blife[\s-]?ambushed\b|\bcaught[\s-]?off[\s-]?guard\b|\bunexpected[\s-]?challenge\b|\bunplanned[\s-]?battle\b/i, badge: 'random_encounter_badge' },
  { patterns: /\bsummon\b|\bcalled[\s-]?upon\b|\binvoked[\s-]?my\b|\bsummoned[\s-]?the[\s-]?strength\b|\bcalled[\s-]?in[\s-]?help\b/i,           badge: 'summon_sequence' },
  { patterns: /\bside[\s-]?quest\b|\bdetour\b|\boff[\s-]?the[\s-]?main[\s-]?path\b|\bbonus[\s-]?mission\b|\boptional[\s-]?challenge\b/i,         badge: 'side_quest_badge' },
  { patterns: /\bsave[\s-]?point\b|\bcheckpoint\b|\bmarked[\s-]?my[\s-]?progress\b|\bsaved[\s-]?my[\s-]?game\b|\bsafe[\s-]?place\b/i,            badge: 'save_point_badge' },
  { patterns: /\bhp[\s-]?critical\b|\blow[\s-]?health\b|\bon[\s-]?my[\s-]?last[\s-]?hit[\s-]?point\b|\bnearly[\s-]?out\b|\bempty[\s-]?tank\b/i,  badge: 'hp_critical' },
  { patterns: /\bendgame\b|\bfinal[\s-]?boss\b|\blast[\s-]?dungeon\b|\bthe[\s-]?end[\s-]?of[\s-]?the[\s-]?game\b|\bultimate[\s-]?challenge\b/i,   badge: 'endgame_boss' },
  { patterns: /\bnew[\s-]?game[\s-]?plus\b|\bng\+\b|\bstarted[\s-]?over[\s-]?with[\s-]?wisdom\b|\bsecond[\s-]?playthrough\b|\bnew[\s-]?chapter\b/i, badge: 'new_game_plus' },
  // ── v29 Secret Boss — THE JRPG VAULT word triggers ───────────────────────
  { patterns: /\bfinal[\s-]?fantasy\b|\bcloud[\s-]?strife\b|\bsephiroth\b|\baerith\b|\btifa[\s-]?lockhart\b/i,                                   badge: 'cloud_signal' },
  { patterns: /\bchrono[\s-]?trigger\b|\bcrono\b|\bmarle\b|\blucca\b|\bmagus\b|\bfrog[\s-]?knight\b/i,                                           badge: 'chrono_trigger_signal' },
  { patterns: /\bmother[\s-]?game\b|\bearth[\s-]?bound\b|\bness\b|\bpk[\s-]?fire\b|\bonett\b|\bgiygas\b/i,                                       badge: 'mother_signal' },
  // ── v30 THE A.I. ENGINE — word turns (gap fix: added to WORD_TURNS for automatic detection) ───
  { patterns: /\bneural[\s-]?network\b|\bsynapse\b|\bneural[\s-]?path\b|\bbrain[\s-]?wiring\b|\bneuroplasticity\b/i,                              badge: 'neural_pattern' },
  { patterns: /\bin[\s-]?training\b|\bpractice[\s-]?run\b|\bbuilding[\s-]?the[\s-]?habit\b|\btraining[\s-]?day\b|\btraining[\s-]?log\b/i,       badge: 'training_log' },
  { patterns: /\bfull[\s-]?cycle\b|\bnew[\s-]?cycle\b|\bcycle[\s-]?ends\b|\bseason[\s-]?ends\b|\bepoch[\s-]?ends\b|\bnew[\s-]?epoch\b/i,       badge: 'epoch_tracked' },
  { patterns: /\bgradient\b|\bmomentum[\s-]?building\b|\bdirection[\s-]?clear\b|\bpointed[\s-]?toward\b|\bclear[\s-]?direction\b/i,              badge: 'gradient_lock' },
  { patterns: /\binference\b|\bdeduced\b|\bpiecing[\s-]?together\b|\bdrew[\s-]?a[\s-]?conclusion\b|\bmade[\s-]?the[\s-]?connection\b/i,         badge: 'inference_spark' },
  { patterns: /\bpaying[\s-]?attention\b|\bmindful[\s-]?presence\b|\bpresent[\s-]?moment\b|\bfull[\s-]?attention\b|\battentive\b/i,              badge: 'attention_mode' },
  { patterns: /\bdeeply[\s-]?rooted\b|\banchored[\s-]?in\b|\bgrounded[\s-]?in[\s-]?the\b|\bembodied[\s-]?in\b|\bembedded[\s-]?in\b/i,          badge: 'embedding_signal' },
  { patterns: /\bfine[\s-]?tuned\b|\bcalibrated[\s-]?to\b|\bdialed[\s-]?in\b|\bfine[\s-]?tune\b|\badjusted[\s-]?and\b|\btuned[\s-]?to\b/i,    badge: 'fine_tuned_badge' },
  { patterns: /\breality[\s-]?check\b|\bgrounded[\s-]?check\b|\bfact[\s-]?checked\b|\bchecking[\s-]?in[\s-]?honestly\b|\bground[\s-]?truth\b/i, badge: 'reality_check_badge' },
  { patterns: /\bresource[\s-]?economy\b|\ballocating[\s-]?my\b|\btracking[\s-]?what[\s-]?costs\b|\benergy[\s-]?budget\b|\bspend[\s-]?wisely\b/i, badge: 'token_tracked' },
  { patterns: /\basking[\s-]?the[\s-]?right\b|\bright[\s-]?question\b|\bhow[\s-]?I[\s-]?ask\b|\bframing[\s-]?the[\s-]?question\b|\bthe[\s-]?way[\s-]?I[\s-]?ask\b/i, badge: 'prompt_found' },
  { patterns: /\bsystem[\s-]?ready\b|\bloaded[\s-]?up\b|\binitialized\b|\bready[\s-]?to[\s-]?run\b|\bmodel[\s-]?is[\s-]?ready\b|\bready[\s-]?to[\s-]?go\b/i, badge: 'model_ready' },
  // ── v30 A.I. ENGINE — secret boss word triggers ────────────────────────────
  { patterns: /\bturing[\s-]?complete\b|\bturing[\s-]?machine\b|\balan[\s-]?turing\b|\bcomputational[\s-]?universality\b/i,                      badge: 'turing_complete' },
  { patterns: /\bg[oö]del\b|\bgoedel\b|\bincompleteness[\s-]?theorem\b|\bunprovable\b|\bundecidable[\s-]?proposition\b/i,                        badge: 'godel_found' },
  { patterns: /\bada[\s-]?lovelace\b|\bcharles[\s-]?babbage\b|\bdifference[\s-]?engine\b|\banalytical[\s-]?engine\b|\bfirst[\s-]?programmer\b/i, badge: 'ada_found' },
  // ── v31 THE MYTH ENGINE — word turns ──────────────────────────────────────
  { patterns: /\barchetype\b|\barchetypal\b|\bthe[\s-]?archetype\b|\bcollective[\s-]?pattern\b/i,                                                badge: 'archetype_found' },
  { patterns: /\borigin[\s-]?story\b|\bwhere[\s-]?it[\s-]?all[\s-]?began\b|\bthe[\s-]?genesis\b|\bfounding[\s-]?moment\b|\bwhere[\s-]?this[\s-]?began\b/i, badge: 'origin_signal' },
  { patterns: /\bsomething[\s-]?sacred\b|\bfeels[\s-]?sacred\b|\bholy[\s-]?ground\b|\bconsecrated\b|\bset[\s-]?apart[\s-]?from\b|\bthis[\s-]?is[\s-]?sacred\b/i, badge: 'sacred_found' },
  { patterns: /\bmy[\s-]?ritual\b|\bdaily[\s-]?ritual\b|\bthe[\s-]?ritual\b|\britualize\b|\bthe[\s-]?ceremony\b|\bmy[\s-]?ceremony\b|\bmorning[\s-]?ritual\b/i, badge: 'ritual_done' },
  { patterns: /\bmy[\s-]?mythology\b|\bpersonal[\s-]?myth\b|\bliving[\s-]?myth\b|\bmythological\b|\bthe[\s-]?mythology\b/i,                      badge: 'myth_signal' },
  { patterns: /\bsymbolic[\s-]?meaning\b|\bwhat[\s-]?it[\s-]?symbolizes\b|\bdeeply[\s-]?symbolic\b|\bthe[\s-]?symbolism\b|\bit[\s-]?symbolized\b|\bit[\s-]?was[\s-]?symbolic\b/i, badge: 'symbol_seen' },
  { patterns: /\bthe[\s-]?collective\b|\bcollective[\s-]?unconscious\b|\bshared[\s-]?human[\s-]?experience\b|\bwe[\s-]?as[\s-]?a[\s-]?species\b|\bhuman[\s-]?story\b/i, badge: 'collective_signal' },
  { patterns: /\bthe[\s-]?psyche\b|\binner[\s-]?landscape\b|\bthe[\s-]?unconscious\b|\bmapping[\s-]?my[\s-]?inner\b|\bpsychic[\s-]?energy\b|\bmy[\s-]?psyche\b/i, badge: 'psyche_map' },
  { patterns: /\beternal[\s-]?return\b|\balways[\s-]?comes[\s-]?back[\s-]?around\b|\bthe[\s-]?cycle[\s-]?repeats\b|\bpattern[\s-]?repeats[\s-]?itself\b|\bcomes[\s-]?back[\s-]?every[\s-]?time\b/i, badge: 'eternal_return' },
  { patterns: /\bsomething[\s-]?larger\b|\bbeyond[\s-]?ordinary\b|\bthe[\s-]?ineffable\b|\bsense[\s-]?of[\s-]?awe\b|\bnuminous\b|\btranscendent[\s-]?moment\b|\blarger[\s-]?than[\s-]?myself\b/i, badge: 'numinous_badge' },
  { patterns: /\bmeaning[\s-]?making\b|\bmaking[\s-]?meaning\b|\bthe[\s-]?story[\s-]?I[\s-]?tell\b|\bmy[\s-]?own[\s-]?mythology\b|\bnarrative[\s-]?I[\s-]?live[\s-]?by\b/i, badge: 'myth_made' },
  { patterns: /\bbeneath[\s-]?the[\s-]?surface\b|\bdeeper[\s-]?meaning\b|\bwhat[\s-]?it[\s-]?s[\s-]?pointing[\s-]?to\b|\bwhat[\s-]?it[\s-]?really[\s-]?means\b|\bdeeper[\s-]?layer\b/i, badge: 'deep_symbol' },
  // ── v31 THE MYTHIC VAULT — secret boss word triggers ──────────────────────
  { patterns: /\bcarl[\s-]?jung\b|\bjungian\b|\bcollective[\s-]?unconscious\b|\bindividuation\b|\banima\b|\banimus\b/i,                           badge: 'jung_found' },
  { patterns: /\bjoseph[\s-]?campbell\b|\bmonomyth\b|\bhero[\s-]?with[\s-]?a[\s-]?thousand[\s-]?faces\b|\bcomparative[\s-]?mythology\b/i,        badge: 'campbell_signal' },
  { patterns: /\bmircea[\s-]?eliade\b|\bhierophany\b|\bsacred[\s-]?and[\s-]?profane\b|\baxis[\s-]?mundi\b/i,                                     badge: 'eliade_found' },
  // ── v32 THE ARCADE MASTER — word turns ────────────────────────────────────
  { patterns: /\bhigh[\s-]?score\b|\bpersonal[\s-]?best\b|\bnew[\s-]?record\b|\bbeat[\s-]?my[\s-]?record\b|\bbest[\s-]?i'?ve[\s-]?ever[\s-]?done\b/i, badge: 'high_score' },
  { patterns: /\bkeep[\s-]?going\b|\bpress[\s-]?continue\b|\bcontinue[\s-]?anyway\b|\bnot[\s-]?giving[\s-]?up\b|\bhit[\s-]?continue\b|\bi[\s-]?continued\b/i, badge: 'continue_signal' },
  { patterns: /\bplayer[\s-]?two\b|\bhad[\s-]?backup\b|\bsomeone[\s-]?had[\s-]?my[\s-]?back\b|\bnot[\s-]?alone[\s-]?today\b|\bmy[\s-]?partner[\s-]?in\b|\bsomeone[\s-]?showed[\s-]?up\b/i, badge: 'player_two' },
  { patterns: /\brespawn\b|\bfresh[\s-]?start\b|\btry[\s-]?again\b|\breset[\s-]?and[\s-]?begin\b|\bnew[\s-]?game\b|\bstarting[\s-]?over\b|\bstart[\s-]?over\b/i, badge: 'respawn_point' },
  { patterns: /\blevel[\s-]?cleared\b|\bcleared[\s-]?it\b|\blevel[\s-]?complete\b|\bfinished[\s-]?the[\s-]?level\b|\bmoved[\s-]?to[\s-]?the[\s-]?next[\s-]?level\b|\bstage[\s-]?complete\b/i, badge: 'level_cleared' },
  { patterns: /\bpower[\s-]?up\b|\bpowered[\s-]?up\b|\benergy[\s-]?boost\b|\bsuddenly[\s-]?energized\b|\bfelt[\s-]?the[\s-]?power\b|\bpowered[\s-]?through\b/i, badge: 'power_up' },
  { patterns: /\bboss[\s-]?battle\b|\bfinal[\s-]?boss\b|\bfought[\s-]?the[\s-]?boss\b|\bboss[\s-]?level\b|\bthe[\s-]?big[\s-]?one\b|\bultimate[\s-]?challenge\b|\bboss[\s-]?mode\b/i, badge: 'boss_mode' },
  { patterns: /\bextra[\s-]?life\b|\bsecond[\s-]?chance\b|\bgiven[\s-]?another[\s-]?chance\b|\bbonus[\s-]?round\b|\bone[\s-]?more[\s-]?try\b|\ba[\s-]?reprieve\b|\blife[\s-]?left\b/i, badge: 'extra_life' },
  { patterns: /\bon[\s-]?a[\s-]?roll\b|\bmy[\s-]?combo\b|\bkeeping[\s-]?the[\s-]?streak\b|\bnot[\s-]?breaking[\s-]?the[\s-]?chain\b|\bconsecutive[\s-]?days\b|\bstreak[\s-]?going\b/i, badge: 'combo_breaker' },
  { patterns: /\bachievement[\s-]?unlocked\b|\bunlocked[\s-]?it\b|\bi[\s-]?earned[\s-]?it\b|\bmilestone[\s-]?reached\b|\bgot[\s-]?the[\s-]?badge\b|\bunlocked[\s-]?something\b/i, badge: 'achievement_unlocked' },
  { patterns: /\bput[\s-]?in[\s-]?the[\s-]?work\b|\binvested[\s-]?the[\s-]?time\b|\ball[\s-]?in\b|\bcommitted[\s-]?fully\b|\bcoin[\s-]?inserted\b|\bshowed[\s-]?up[\s-]?anyway\b|\bshowed[\s-]?up[\s-]?for\b/i, badge: 'insert_coin' },
  { patterns: /\bgame[\s-]?over\b|\bchapter[\s-]?closed\b|\bmission[\s-]?complete\b|\bthe[\s-]?end[\s-]?was[\s-]?just\b|\bfinished[\s-]?the[\s-]?game\b|\bfinal[\s-]?screen\b|\bthat[\s-]?chapter[\s-]?is[\s-]?done\b/i, badge: 'game_over_won' },
  // ── v32 THE ARCADE VAULT — secret boss word triggers ─────────────────────
  { patterns: /\batari\b|\bnolan[\s-]?bushnell\b|\bcoin[\s-]?op\b|\bquarters[\s-]?to[\s-]?play\b|\barcade[\s-]?cabinet\b/i,                       badge: 'atari_found' },
  { patterns: /\bnintendo\b|\bshigeru[\s-]?miyamoto\b|\bsuper[\s-]?mario\b|\blegend[\s-]?of[\s-]?zelda\b|\bmetroid\b|\bfamicom\b|\bsuper[\s-]?famicom\b/i, badge: 'nintendo_signal' },
  { patterns: /\bkonami[\s-]?code\b|\bup[\s-]?up[\s-]?down[\s-]?down\b|\bleft[\s-]?right[\s-]?b[\s-]?a\b|\b30[\s-]?lives\b|\bkonami\b/i,         badge: 'konami_code' },
  // ── v33 THE DREAM WEAVER — word turns ─────────────────────────────────────
  { patterns: /\b(lucid|lucid[\s-]?dream(?:ing)?|became[\s-]?lucid|i[\s-]?was[\s-]?dreaming|realized[\s-]?i[\s-]?was[\s-]?dreaming)\b/i,          badge: 'lucid_signal' },
  { patterns: /\b(dream[\s-]?journal|dream[\s-]?log|recorded[\s-]?(my[\s-]?)?dream|dream[\s-]?diary|kept[\s-]?a[\s-]?dream)\b/i,                   badge: 'dream_archive_badge' },
  { patterns: /\b(nightmare|night[\s-]?terror|bad[\s-]?dream|woke[\s-]?(?:up[\s-]?)?(?:from[\s-]?a[\s-]?)?nightmare|woke[\s-]?in[\s-]?fear)\b/i,  badge: 'nightmare_clear' },
  { patterns: /\b(hypnagogic|hypnopompic|half[\s-]?asleep|drifting[\s-]?off|edge[\s-]?of[\s-]?sleep|between[\s-]?wake[\s-]?and[\s-]?sleep)\b/i,   badge: 'hypnagogic_badge' },
  { patterns: /\b(sleep[\s-]?debt|sleep[\s-]?deprived|sleep[\s-]?deprivation|didn'?t[\s-]?sleep|no[\s-]?sleep|running[\s-]?on[\s-]?empty)\b/i,    badge: 'sleep_debt_found' },
  { patterns: /\b(somnolent|drowsy|heavy[\s-]?eyes|so[\s-]?sleepy|fighting[\s-]?sleep|can'?t[\s-]?stay[\s-]?awake)\b/i,                           badge: 'somnolent_found' },
  { patterns: /\b(dream[\s-]?symbol|what[\s-]?(?:the[\s-]?)?dream[\s-]?meant|my[\s-]?dream[\s-]?showed|dreaming[\s-]?of|i[\s-]?dreamed[\s-]?about)\b/i, badge: 'dream_symbol_found' },
  { patterns: /\b(astral|out[\s-]?of[\s-]?body|astral[\s-]?projection|leaving[\s-]?my[\s-]?body|astral[\s-]?travel|floated[\s-]?above)\b/i,       badge: 'astral_found' },
  { patterns: /\b(dreamscape|dream[\s-]?world|the[\s-]?dreaming|entered[\s-]?the[\s-]?dream|dream[\s-]?realm|inside[\s-]?the[\s-]?dream)\b/i,     badge: 'dreamscape_signal' },
  { patterns: /\b(collective[\s-]?dream|shared[\s-]?dream|universal[\s-]?dream|we[\s-]?all[\s-]?dream|humanity(?:'s)?[\s-]?dream|archetypal[\s-]?dream)\b/i, badge: 'collective_dream_found' },
  { patterns: /\b(sleep[\s-]?cycle|rem[\s-]?cycle|deep[\s-]?sleep[\s-]?stage|sleep[\s-]?science|slow[\s-]?wave[\s-]?sleep|sleep[\s-]?stages)\b/i, badge: 'sleep_cycle_signal' },
  { patterns: /\b(waking[\s-]?dream|between[\s-]?worlds|liminal[\s-]?state|neither[\s-]?here[\s-]?nor[\s-]?there|half[\s-]?awake|not[\s-]?quite[\s-]?awake)\b/i, badge: 'waking_dream_found' },
  // ── v33 THE DREAM VAULT — secret boss word triggers ───────────────────────
  { patterns: /\bneil[\s-]?gaiman\b|\bsandman[\s-]?comic\b|\bdream[\s-]?of[\s-]?the[\s-]?endless\b|\bthe[\s-]?dreaming[\s-]?realm\b|\bmorpheus[\s-]?(?:dream|endless)\b/i, badge: 'gaiman_signal' },
  { patterns: /\blovecraft\b|\bcthulhu\b|\br['']?lyeh\b|\bthat[\s-]?is[\s-]?not[\s-]?dead\b|\bdreaming[\s-]?in[\s-]?r['']?lyeh\b|\bnecronom(?:icon)?\b/i,                badge: 'lovecraft_dream' },
  { patterns: /\bcastaneda\b|\bdon[\s-]?juan\b|\bdreaming[\s-]?body\b|\bassemblage[\s-]?point\b|\bcontrolled[\s-]?dreaming\b|\bcarlos[\s-]?castaneda\b/i,                 badge: 'castaneda_dream' },
  // ── v34 — THE STOIC FIELD — word turns ────────────────────────────────────
  { patterns: /\bmemento[\s-]?mori\b|\bremember[\s-]?(we[\s-]?)?(all[\s-]?)?die\b|\bwe[\s-]?are[\s-]?mortal\b|\ball[\s-]?things[\s-]?end\b|\bfinite[\s-]?life\b/i,   badge: 'memento_mori_badge' },
  { patterns: /\bamor[\s-]?fati\b|\blove[\s-]?(of[\s-]?)?fate\b|\blove[\s-]?your[\s-]?fate\b|\blove[\s-]?what[\s-]?is\b|\bembrace[\s-]?fate\b/i,                    badge: 'amor_fati_badge' },
  { patterns: /\bstoic(ism)?\b|\bbeing[\s-]?stoic\b|\bstoic[\s-]?approach\b|\bstoic[\s-]?practice\b/i,                                                               badge: 'stoic_signal' },
  { patterns: /\bvirtue\b|\bvirtuous(ly)?\b|\bliving[\s-]?virtuously\b|\bpractice[\s-]?of[\s-]?virtue\b|\bthe[\s-]?four[\s-]?virtues\b/i,                           badge: 'virtue_lock' },
  { patterns: /\bself[\s-]?discipline\b|\biron[\s-]?discipline\b|\bpracticed[\s-]?discipline\b|\bdaily[\s-]?practice\b/i,                                             badge: 'discipline_found' },
  { patterns: /\bpreferred[\s-]?indifferent\b|\bnot[\s-]?in[\s-]?my[\s-]?control\b|\bnot[\s-]?up[\s-]?to[\s-]?me\b|\bexternals[\s-]?don'?t[\s-]?matter\b/i,       badge: 'indifferent_found' },
  { patterns: /\bequanim(ity|ous)\b|\btranquility[\s-]?of[\s-]?mind\b|\binner[\s-]?peace[\s-]?maintained\b|\buntroubled\b|\bequanimous\b/i,                           badge: 'tranquility_gate' },
  { patterns: /\bnegative[\s-]?visualization\b|\bpremeditatio([\s-]?malorum)?\b|\bworst[\s-]?case[\s-]?scenario\b|\bimagining[\s-]?the[\s-]?loss\b/i,                badge: 'negative_viz' },
  { patterns: /\bobstacle[\s-]?is[\s-]?the[\s-]?way\b|\bthe[\s-]?obstacle\b|\bthrough[\s-]?the[\s-]?obstacle\b|\bobstacle[\s-]?becomes[\s-]?path\b/i,                badge: 'obstacle_signal' },
  { patterns: /\bthe[\s-]?logos\b|\brational[\s-]?(soul|principle)\b|\bdivine[\s-]?reason\b|\bwhat[\s-]?is[\s-]?rational\b/i,                                        badge: 'logos_found' },
  { patterns: /\beudaimonia\b|\bflourishing\b|\bthe[\s-]?good[\s-]?life\b|\bfull[\s-]?flourishing\b|\bhuman[\s-]?flourishing\b/i,                                    badge: 'eudaimonia_badge' },
  { patterns: /\bhere[\s-]?and[\s-]?now\b|\bthis[\s-]?moment[\s-]?only\b|\bonly[\s-]?this\b|\bwhat[\s-]?is[\s-]?now\b|\bthis[\s-]?is[\s-]?all[\s-]?there[\s-]?is\b/i, badge: 'present_wisdom' },
  // ── v34 — THE PHILOSOPHY VAULT — secret boss word triggers ───────────────
  { patterns: /\bmarcus[\s-]?aurelius\b|\bthe[\s-]?meditations\b|\bmeditations[\s-]?by[\s-]?marcus\b|\bmarcus[\s-]?on[\s-]?the[\s-]?self\b/i,                       badge: 'aurelius_echo' },
  { patterns: /\benchiridion\b|\bepictetus\b|\bthe[\s-]?manual[\s-]?of[\s-]?epictetus\b|\bhandbook[\s-]?of[\s-]?epictetus\b/i,                                       badge: 'enchiridion_found' },
  { patterns: /\bseneca\b|\bletters[\s-]?to[\s-]?lucilius\b|\bthe[\s-]?shortness[\s-]?of[\s-]?life\b|\bon[\s-]?the[\s-]?happy[\s-]?life\b|\bon[\s-]?anger\b/i,     badge: 'seneca_signal' },
  // ── v35 — THE ZEN TERMINAL — word turns ───────────────────────────────────
  { patterns: /\bzazen\b|\bsitting[\s-]?meditation\b|\bmeditation[\s-]?cushion\b|\bzazen[\s-]?practice\b/i,                                                          badge: 'zazen_badge' },
  { patterns: /\bkoan\b|\bwhat[\s-]?is[\s-]?the[\s-]?sound\b|\bwhat[\s-]?was[\s-]?your[\s-]?face\b|\bmu[\s-]?answer\b/i,                                           badge: 'koan_solved' },
  { patterns: /\bbeginner'?s[\s-]?mind\b|\bshoshin\b|\bmind[\s-]?is[\s-]?empty\b|\bopen[\s-]?mind[\s-]?always\b|\bmind[\s-]?of[\s-]?a[\s-]?beginner\b/i,           badge: 'beginner_mind' },
  { patterns: /\bimpermanence\b|\banicca\b|\bnothing[\s-]?lasts\b|\ball[\s-]?things[\s-]?pass\b|\bthis[\s-]?too[\s-]?shall[\s-]?pass\b|\beverything[\s-]?changes\b/i, badge: 'impermanence_badge' },
  { patterns: /\bens[oō]\b|\bthe[\s-]?circle\b|\bdrawing[\s-]?the[\s-]?circle\b|\bbrushstroke[\s-]?complete\b/i,                                                    badge: 'enso_drawn' },
  { patterns: /\bdharma\b|\bthe[\s-]?dharma\b|\bdharma[\s-]?gate\b|\bdharma[\s-]?practice\b|\bthe[\s-]?teaching\b/i,                                                 badge: 'dharma_gate' },
  { patterns: /\bthe[\s-]?koan[\s-]?mu\b|\bno[\s-]?thing\b|\bthe[\s-]?great[\s-]?doubt\b|\bwithout[\s-]?buddha\b|\bmu!\b/i,                                        badge: 'mu_signal' },
  { patterns: /\bdojo\b|\bthe[\s-]?zendo\b|\bmeditation[\s-]?hall\b|\bpractice[\s-]?hall\b|\btraining[\s-]?hall\b/i,                                                 badge: 'dojo_active' },
  { patterns: /\bjust[\s-]?this\b|\bonly[\s-]?this\b|\bexactly[\s-]?this\b|\bnothing[\s-]?else[\s-]?needed\b|\bjust[\s-]?being[\s-]?here\b/i,                       badge: 'just_this' },
  { patterns: /\bno[\s-]?self\b|\banatta\b|\banatman\b|\bno[\s-]?fixed[\s-]?self\b|\bthe[\s-]?self[\s-]?is[\s-]?empty\b|\bthere[\s-]?is[\s-]?no[\s-]?self\b/i,     badge: 'no_self_badge' },
  { patterns: /\bsuchness\b|\btathata\b|\bthusness\b|\bas[\s-]?it[\s-]?is\b|\bjust[\s-]?as[\s-]?it[\s-]?is\b|\bthe[\s-]?way[\s-]?things[\s-]?are\b|\bisness\b/i,   badge: 'suchness_signal' },
  { patterns: /\bnirvana\b|\bparinirvana\b|\bawakening[\s-]?complete\b|\bliberation[\s-]?from\b|\bthe[\s-]?great[\s-]?peace\b|\bfinal[\s-]?release\b/i,              badge: 'nirvana_signal' },
  // ── v35 — THE ZEN VAULT — secret boss word triggers ──────────────────────
  { patterns: /\bhuang[\s-]?p[ōo]\b|\bhuangbo\b|\bno[\s-]?mind\b|\bdharma[\s-]?of[\s-]?mind[\s-]?transmission\b/i,                                                 badge: 'huang_po_signal' },
  { patterns: /\bjoshu\b|\bzhaozhou\b|\bwash[\s-]?your[\s-]?bowl\b|\bjoshu'?s[\s-]?dog\b|\bcase[\s-]?one\b/i,                                                       badge: 'joshu_gate_badge' },
  { patterns: /\bsatori\b|\bkensho\b|\bsudden[\s-]?awakening\b|\bgreat[\s-]?enlightenment\b|\bthe[\s-]?veil[\s-]?lifted\b|\bbreaking[\s-]?through\b/i,              badge: 'satori_signal' },
  // ── v37 — THE NATURE SIGNAL — word turns ─────────────────────────────────
  { patterns: /\bforest\b|\bwoods\b|\bwalk[\s-]?in[\s-]?the[\s-]?forest\b|\bthrough[\s-]?the[\s-]?trees\b|\bin[\s-]?the[\s-]?woods\b/i,                            badge: 'forest_signal' },
  { patterns: /\bmycelium\b|\bmycelial\b|\bfungal[\s-]?network\b|\bmushroom[\s-]?network\b|\bwood[\s-]?wide[\s-]?web\b/i,                                           badge: 'mycelium_net' },
  { patterns: /\bwatershed\b|\briver[\s-]?basin\b|\bwaterway\b|\bthe[\s-]?river[\s-]?flows\b|\bdrainage[\s-]?basin\b/i,                                             badge: 'watershed_badge' },
  { patterns: /\bbiophilia\b|\blove[\s-]?of[\s-]?nature\b|\bnature[\s-]?connection\b|\bnature[\s-]?deficit\b|\baffiliation[\s-]?with[\s-]?nature\b/i,               badge: 'biophilia' },
  { patterns: /\bdeep[\s-]?ecology\b|\becopsychology\b|\bnature[\s-]?psychology\b|\becotherapy\b|\becological[\s-]?self\b/i,                                         badge: 'deep_ecology' },
  { patterns: /\bforest[\s-]?bath(ing)?\b|\bshinrin[\s-]?yoku\b|\bforest[\s-]?therapy\b|\bwalk[\s-]?among[\s-]?trees\b|\bimmersive[\s-]?nature\b/i,                 badge: 'forest_bath' },
  { patterns: /\bphenology\b|\bseasonal[\s-]?cycles\b|\bbloom[\s-]?season\b|\bmigration[\s-]?patterns\b|\bphenological\b/i,                                         badge: 'phenology' },
  { patterns: /\broot[\s-]?system\b|\btap[\s-]?root\b|\bdeep[\s-]?roots\b|\binterconnected[\s-]?roots\b|\broot[\s-]?network\b/i,                                   badge: 'root_system' },
  { patterns: /\brewild(ing)?\b|\brestore[\s-]?habitat\b|\bwild[\s-]?spaces\b|\breintroduce\b|\bwildlife[\s-]?corridor\b/i,                                          badge: 'rewild_signal' },
  { patterns: /\bold[\s-]?growth\b|\bancient[\s-]?forest\b|\bthousand[\s-]?year[\s-]?tree\b|\bold[\s-]?trees\b|\bgrowth[\s-]?forest\b/i,                            badge: 'old_growth' },
  { patterns: /\btopsoil\b|\bhumus\b|\bsoil[\s-]?health\b|\bliving[\s-]?soil\b|\bsoil[\s-]?microbiome\b|\bmicrobiome[\s-]?of[\s-]?soil\b/i,                        badge: 'soil_alive' },
  { patterns: /\bemergence\b|\bemergent\b|\bself[\s-]?organizing\b|\bcomplexity[\s-]?of[\s-]?system\b|\bcomplex[\s-]?adaptive\b|\bmurmuration\b/i,                   badge: 'emergence_field' },
  // ── v37 — THE WILD VAULT — secret boss word triggers ─────────────────────
  { patterns: /\bjohn[\s-]?muir\b|\bthe[\s-]?mountains[\s-]?are[\s-]?calling\b|\byosemite\b|\bsierra[\s-]?nevada\b/i,                                              badge: 'muir_signal' },
  { patterns: /\bwalden\b|\bthoreau\b|\bcivil[\s-]?disobedience\b|\bbean[\s-]?field\b|\bwalden[\s-]?pond\b/i,                                                       badge: 'walden_signal' },
  { patterns: /\bgaia[\s-]?hypothesis\b|\bjames[\s-]?lovelock\b|\bliving[\s-]?earth\b|\bbiosphere\b|\bself[\s-]?regulating[\s-]?system\b/i,                         badge: 'gaia_hypothesis' },
  // ── v38 — THE BODY ELECTRIC — word turns ─────────────────────────────────
  { patterns: /\bsomatic\b|\bbody[\s-]?scan\b|\bbodily[\s-]?awareness\b|\bbody[\s-]?based[\s-]?practice\b|\bsomatic[\s-]?practice\b/i,                             badge: 'somatic_field' },
  { patterns: /\bproprioception\b|\bkinesthetic\b|\bspatial[\s-]?awareness\b|\bbody[\s-]?in[\s-]?space\b|\bbody[\s-]?sense\b|\bvestibular\b/i,                     badge: 'proprioception' },
  { patterns: /\bstretching?\b|\bflexibility\b|\bmobility[\s-]?work\b|\brange[\s-]?of[\s-]?motion\b|\bmobility[\s-]?practice\b/i,                                  badge: 'stretch_signal' },
  { patterns: /\bbreathwork\b|\bbreathe?[\s-]?work\b|\bpranayama\b|\bbreathing[\s-]?practice\b|\bbox[\s-]?breathing\b|\bwim[\s-]?hof\b|\bbreath[\s-]?work\b/i,    badge: 'breath_work' },
  { patterns: /\bchi\b|\bprana\b|\blife[\s-]?force\b|\bvitality\b|\bqi\b|\bki\b|\bbody[\s-]?electric\b|\bI[\s-]?sing[\s-]?the[\s-]?body\b/i,                     badge: 'body_electric' },
  { patterns: /\bmovement[\s-]?practice\b|\bdaily[\s-]?movement\b|\bintentional[\s-]?movement\b|\bsomatic[\s-]?movement\b|\bembodied[\s-]?movement\b/i,            badge: 'movement_arc' },
  { patterns: /\brest[\s-]?day\b|\bactive[\s-]?recovery\b|\brecovery[\s-]?day\b|\brest[\s-]?and[\s-]?recovery\b|\bdeload\b|\bdeload[\s-]?week\b/i,                badge: 'rest_signal' },
  { patterns: /\bposture\b|\bbody[\s-]?alignment\b|\bergonomics\b|\bspinal[\s-]?alignment\b|\balexander[\s-]?technique\b|\bfeldenkrais\b/i,                        badge: 'posture_arc' },
  { patterns: /\bcold[\s-]?shower\b|\bcold[\s-]?plunge\b|\bice[\s-]?bath\b|\bcold[\s-]?exposure\b|\bcryotherapy\b|\bcold[\s-]?water[\s-]?immersion\b/i,           badge: 'cold_signal' },
  { patterns: /\bworkout\b|\bexercise[\s-]?session\b|\btraining[\s-]?session\b|\bgym[\s-]?session\b|\bphysical[\s-]?training\b|\bstrength[\s-]?training\b/i,       badge: 'exercise_log' },
  { patterns: /\bflow[\s-]?state\b|\bin[\s-]?the[\s-]?zone\b|\bpeak[\s-]?performance\b|\boptimal[\s-]?experience\b|\bmihaly\b|\bcsikszentmihalyi\b/i,             badge: 'flow_state' },
  { patterns: /\bbody[\s-]?wisdom\b|\bsomatic[\s-]?intelligence\b|\bembodied[\s-]?intelligence\b|\blisten[\s-]?to[\s-]?your[\s-]?body\b|\bbody[\s-]?awareness\b/i, badge: 'body_wisdom' },
  // ── v38 — THE ELECTRIC VAULT — secret boss word triggers ──────────────────
  { patterns: /\bwalt[\s-]?whitman\b|\bi[\s-]?sing[\s-]?the[\s-]?body\b|\bleaves[\s-]?of[\s-]?grass\b|\bsong[\s-]?of[\s-]?myself\b/i,                            badge: 'whitman_signal' },
  { patterns: /\bmary[\s-]?shelley\b|\bfrankenstein\b|\bgalvanism\b|\bthe[\s-]?creature\b|\bmodern[\s-]?prometheus\b/i,                                            badge: 'frankenstein_signal' },
  { patterns: /\bcsikszentmihalyi\b|\bflow[\s-]?theory\b|\boptimal[\s-]?experience\b|\bthe[\s-]?flow[\s-]?experience\b/i,                                          badge: 'csikszentmihalyi_signal' },
]

/**
 * Scan text for word turn triggers.
 * Returns array of newly awarded badge IDs.
 * Call this when a memory answer or journal entry is submitted.
 */
export function detectWordTurns(text: string): BadgeType[] {
  if (!text || text.length < 2) return []

  const awarded: BadgeType[] = []

  for (const { patterns, badge } of WORD_TURNS) {
    if (!hasBadge(badge) && patterns.test(text)) {
      if (awardBadge(badge)) {
        awarded.push(badge)
      }
    }
  }

  return awarded
}

/**
 * Get the terminal response for a word turn.
 * Used by MemoryWidget to show a special message when a word turn fires.
 */
export function getWordTurnResponse(text: string): string | null {
  const lower = text.toLowerCase()

  if (/\b(i am fine|i'm fine)\b/.test(lower))
    return '↳ Fine. But what if you weren\'t? ∘'
  if (/\bnothing\b/.test(lower))
    return '↳ Nothing is data. ·'
  if (/\bi don\'?t know\b/.test(lower))
    return '↳ The unknown is a valid coordinate. ≈'
  if (/\bi failed\b/.test(lower))
    return '↳ A signal, not a verdict. The archive holds all of it. ∘'
  if (/\bi notice\b/.test(lower))
    return '↳ Self-observation token received. +XP ∘'
  if (/\bi am becoming\b/.test(lower))
    return '↳ Narrative evolution event. The story updates itself. ≈'
  if (/\bskip\b/.test(lower))
    return '↳ Counted. The silence is also data. ·'
  if (/\bhello\b/.test(lower))
    return '↳ HELLO. SYSTEM ONLINE. ∘'
  if (/\bstatus\b/.test(lower))
    return '↳ STATUS: ACTIVE. ARCHIVE RUNNING. QIE ONLINE.'
  if (/\binventory\b/.test(lower))
    return '↳ INVENTORY LOADED. Check your badge collection.'
  if (/\bload game\b/.test(lower))
    return '↳ LOADING... Memory story found. Chapter continues.'
  if (/\bsave\b/.test(lower))
    return '↳ Your story is always saved. ≋'
  if (/\bquit\b/.test(lower))
    return '↳ The system persists even when you step away.'
  if (/\boverride\b/.test(lower))
    return '↳ ▒▒░░▒ OVERRIDE SIGNAL RECEIVED ▒▒░░▒'
  if (/^\/debug$/.test(text.trim()))
    return '↳ DEBUG MODE — Signal integrity: ◉ — QIE: ARMED'
  if (/\bmap\b/.test(lower))
    return '↳ CQGS MAP LOADING... All modules visible.'
  if (/\bscore\b/.test(lower))
    return '↳ SCORE: XP ACCUMULATING. LEVEL CURRENT. MULTIPLIER ACTIVE.'
  if (/\bhistory\b/.test(lower))
    return '↳ HISTORY LOADED. Last 10 badge unlocks retrievable.'
  // ── v15 Oracle Archive terminal responses ────────────────────────────────
  if (/\boracle\b/.test(lower))
    return '↳ ORACLE ACTIVE. Ask clearly. ◉⊡◉'
  if (/\b42\b/.test(text))
    return '↳ THE ANSWER IS 42. ARCHIVE NOTES. ∞·42·∞'
  if (/\bcalibrate\b/.test(lower))
    return '↳ CALIBRATING. Precision loading. ▒═▒'
  if (/\bsync\b/.test(lower))
    return '↳ SYNC INITIATED. Aligning signal. ═══'
  if (/\bencrypt\b/.test(lower))
    return '↳ ▓▓▓ ENCRYPTED. Only you can read this.'
  if (/\bpulse\b/.test(lower))
    return '↳ ∘·∘·∘ Heartbeat confirmed.'
  if (/\bseldon\b/.test(lower))
    return '↳ THE PLAN IS IN MOTION. ≋·◉·≋'
  if (/heat.?death/.test(lower))
    return '↳ Maximum entropy acknowledged. ○→·'
  if (/\bconverge\b/.test(lower))
    return '↳ ←◉→ Lines meeting. Archive ready.'

  return null
}

// ── Behavioral v6 — Endurance Signals ────────────────────────────────────────

/**
 * Check Dawn Runner badge: 3+ check-ins before 06:00 in one calendar week.
 * Call on every check-in.
 */
export function checkDawnRunner(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dawn_runner')) return null

  const now = new Date()
  if (now.getHours() >= 6) return null

  try {
    const key = 'dawn_runner_log'
    const stored = localStorage.getItem(key)
    const log: string[] = stored ? JSON.parse(stored) : []
    const todayStr = now.toISOString().slice(0, 10)

    if (!log.includes(todayStr)) {
      log.push(todayStr)
      localStorage.setItem(key, JSON.stringify(log.slice(-14)))

      // Count entries in the current ISO week (Mon–Sun)
      const dayOfWeek = now.getDay() === 0 ? 7 : now.getDay()
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - dayOfWeek + 1)
      weekStart.setHours(0, 0, 0, 0)

      const thisWeek = log.filter(d => new Date(d) >= weekStart)
      if (thisWeek.length >= 3) {
        awardBadge('dawn_runner')
        return 'dawn_runner'
      }
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Check Three-Week Arc badge: journal entry every day for 21 consecutive days.
 * journalDates: sorted array of ISO date strings with at least one entry each.
 */
export function checkThreeWeekArc(journalDates: string[]): BadgeType | null {
  if (hasBadge('three_week_arc')) return null
  if (journalDates.length < 21) return null

  const sorted = [...new Set(journalDates)].sort()
  let consecutive = 1
  for (let i = sorted.length - 1; i > 0; i--) {
    const diff = Math.round(
      (new Date(sorted[i]).getTime() - new Date(sorted[i - 1]).getTime())
      / (1000 * 60 * 60 * 24)
    )
    if (diff === 1) {
      consecutive++
      if (consecutive >= 21) {
        awardBadge('three_week_arc')
        return 'three_week_arc'
      }
    } else {
      break
    }
  }
  return null
}

// ── Behavioral v7 — Deep Patterns ────────────────────────────────────────────

/**
 * Check Triple Session badge: 3+ journal entries in one day.
 * journalCountToday: number of journal entries submitted today.
 */
export function checkTripleSession(journalCountToday: number): BadgeType | null {
  if (hasBadge('triple_session')) return null
  if (journalCountToday >= 3) {
    awardBadge('triple_session')
    return 'triple_session'
  }
  return null
}

/**
 * Check Cron Job badge: check-in at the same exact minute 7 consecutive days.
 * Call on every check-in.
 */
export function checkCronJob(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('cron_job')) return null

  try {
    const now = new Date()
    const minute = now.getMinutes()
    const todayStr = now.toISOString().slice(0, 10)
    const key = 'cron_job_log'
    const stored = localStorage.getItem(key)
    const log: Array<{ date: string; minute: number }> = stored ? JSON.parse(stored) : []

    if (!log.find(e => e.date === todayStr)) {
      log.push({ date: todayStr, minute })
      const recent = log.slice(-10)
      localStorage.setItem(key, JSON.stringify(recent))

      if (recent.length >= 7) {
        const sorted = [...recent].sort((a, b) => a.date.localeCompare(b.date))
        const anchorMinute = sorted[sorted.length - 1].minute
        let consecutive = 1
        for (let i = sorted.length - 1; i > 0; i--) {
          const dayDiff = Math.round(
            (new Date(sorted[i].date).getTime() - new Date(sorted[i - 1].date).getTime())
            / (1000 * 60 * 60 * 24)
          )
          if (dayDiff === 1 && Math.abs(sorted[i - 1].minute - anchorMinute) <= 1) {
            consecutive++
            if (consecutive >= 7) {
              awardBadge('cron_job')
              return 'cron_job'
            }
          } else {
            break
          }
        }
      }
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Check Lucky Return badge: return after exactly 7 days (6–8 day window).
 * Call this on check-in BEFORE recording activity.
 */
export function checkLuckyReturn(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('lucky_return')) return null

  try {
    const lastActivity = localStorage.getItem('last_activity_date')
    if (!lastActivity) return null

    const daysSince = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince >= 6 && daysSince <= 8) {
      awardBadge('lucky_return')
      return 'lucky_return'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Secret Boss v6/v7 — Special Triggers ─────────────────────────────────────

/**
 * Check Void Master badge: write "void" in 5 different answer sessions.
 * voidCount: total number of sessions where "void" was used (from server stats).
 */
export function checkVoidMaster(voidCount: number): BadgeType | null {
  if (hasBadge('void_master')) return null
  if (voidCount >= 5) {
    awardBadge('void_master')
    return 'void_master'
  }
  return null
}

/**
 * Check The Answer Is Words badge: exactly 42 words in a journal entry.
 * Call this when a journal entry is submitted.
 */
export function checkTheAnswerIsWords(journalText: string): BadgeType | null {
  if (hasBadge('the_answer_is_words')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(Boolean).length
  if (wordCount === 42) {
    awardBadge('the_answer_is_words')
    return 'the_answer_is_words'
  }
  return null
}

/**
 * Check Welcome Back Program badge: return after 360–370 days of absence.
 * The full-year return. Call on check-in before recordActivity.
 */
export function checkWelcomeBackProgram(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('welcome_back_program')) return null

  try {
    const lastActivity = localStorage.getItem('last_activity_date')
    if (!lastActivity) return null

    const daysSince = Math.floor(
      (Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24)
    )

    if (daysSince >= 360 && daysSince <= 370) {
      awardBadge('welcome_back_program')
      return 'welcome_back_program'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Anniversary detection ─────────────────────────────────────────────────────

/**
 * Check account anniversary badge.
 * signupDate should be ISO string from user profile.
 */
export function checkAnniversary(signupDate: string): BadgeType | null {
  if (hasBadge('anniversary')) return null

  try {
    const signup = new Date(signupDate)
    const now = new Date()

    const sameMonthDay =
      signup.getMonth() === now.getMonth() &&
      signup.getDate() === now.getDate()

    const differentYear = signup.getFullYear() < now.getFullYear()

    if (sameMonthDay && differentYear) {
      awardBadge('anniversary')
      return 'anniversary'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Master check-in scanner ──────────────────────────────────────────────────

/**
 * Run all check-in time easter egg checks at once.
 * Call this when user performs any check-in action.
 * Returns all newly awarded badge IDs.
 */
export function runCheckInEasterEggs(
  activityCount?: number,
  activityTimestamps?: string[],
): BadgeType[] {
  const awarded: BadgeType[] = []

  // Time-based (v1 + v2 + v5 + v6)
  const timeResults = checkTimeEasterEggs()
  awarded.push(...timeResults)

  // Calendar-based (v1 + v4 + v5)
  const calResults = checkCalendarEasterEggs()
  awarded.push(...calResults)

  // Behavioral — gap detection (must run before recordActivity)
  const quantumLeap = checkQuantumLeap()
  if (quantumLeap) awarded.push(quantumLeap)

  const ghost = checkGhostProtocol()
  if (ghost) awarded.push(ghost)

  const silent = checkSilentHour()
  if (silent) awarded.push(silent)

  // Behavioral v4: analog reboot (180+ day gap)
  const analogReboot = checkAnalogReboot()
  if (analogReboot) awarded.push(analogReboot)

  const friday = checkFridayRitual()
  if (friday) awarded.push(friday)

  if (activityCount !== undefined) {
    const overclock = checkOverclock(activityCount)
    if (overclock) awarded.push(overclock)
  }

  if (activityTimestamps !== undefined) {
    const speedrun = checkSpeedrun(activityTimestamps)
    if (speedrun) awarded.push(speedrun)
  }

  // Behavioral v5: time anchor (same hour 14 consecutive days)
  const timeAnchor = checkTimeAnchor()
  if (timeAnchor) awarded.push(timeAnchor)

  // Behavioral v6: dawn runner (3 early check-ins in one week)
  const dawnRunner = checkDawnRunner()
  if (dawnRunner) awarded.push(dawnRunner)

  // Behavioral v7: cron job (same minute 7 consecutive days)
  const cronJob = checkCronJob()
  if (cronJob) awarded.push(cronJob)

  // Behavioral v7: lucky return (7-day gap)
  const luckyReturn = checkLuckyReturn()
  if (luckyReturn) awarded.push(luckyReturn)

  // Secret Boss v7: welcome back program (365-day gap)
  const welcomeBack = checkWelcomeBackProgram()
  if (welcomeBack) awarded.push(welcomeBack)

  // v30 A.I. Engine: context window (3:00–3:14 AM)
  const contextWindow = checkContextWindow()
  if (contextWindow) awarded.push(contextWindow)

  // v31 Myth Engine: dawn rite (5:00–5:14 AM)
  const dawnRite = checkDawnRite()
  if (dawnRite) awarded.push(dawnRite)

  // v32 Arcade Master: midnight continue (23:45–23:59)
  const midnightContinue = checkMidnightContinue()
  if (midnightContinue) awarded.push(midnightContinue)

  // v34 Stoic Field: sunrise discipline (before 06:00 AM, 5 consecutive days)
  const sunriseDiscipline = checkSunriseDiscipline()
  if (sunriseDiscipline) awarded.push(sunriseDiscipline)

  // v36 Jazz Engine: late_set (wire-up fix: was defined but not called in check-ins)
  const lateSet = checkLateSet()
  if (lateSet) awarded.push(lateSet)

  // v37 Nature Signal: dawn_walker (05:00–07:00)
  const dawnWalker = checkDawnWalker()
  if (dawnWalker) awarded.push(dawnWalker)

  // v38 Body Electric: morning_mover (06:00–09:00)
  const morningMover = checkMorningMover()
  if (morningMover) awarded.push(morningMover)

  // v46 Observatory: calendar, eagle_landed (8:17), pi_minute (3:14), streak/age masteries, arcs
  awarded.push(...runObservatoryCheckIn())
  // v47 Solstice: calendar, candle_hour (16:32), thaw gap, streak/age masteries, arcs
  awarded.push(...runSolsticeCheckIn())
  // v48 Last Save: Dec 24/26/31, 11 PM save, anniversary, week/lap/200-save masteries, arcs
  awarded.push(...runLastSaveCheckIn())
  // v49 Arena: Jan 1 / Jan 17 / Nov 27, 10/100 days, 30/100 streaks, comeback, rematch, arcs
  awarded.push(...runArenaCheckIn())
  // v50 Dojo: Jan 11 / Oct 28 / Dec 14, dawn check-in, 21/150/300-day belts, 7/60 kata streaks, arcs
  awarded.push(...runDojoCheckIn())
  // v51 Greenhouse: Mar 7 / May 1 / Jun 5, golden-hour check-in, 30/120/365-day growth, 14/90 streaks, arcs
  awarded.push(...runGreenhouseCheckIn())
  // v52 Starport: Sep 8 / Jun 30 / Jul 16, night-watch check-in, 45/180/365-day ranks, 7/60 docking streaks, arcs
  awarded.push(...runStarportCheckIn())

  // Record activity after all checks (so gap detection works next time)
  recordActivity()

  return awarded
}

/**
 * Run journal-submit easter egg checks.
 * Call this when a journal entry is saved, passing the entry text.
 * Returns all newly awarded badge IDs.
 */
export function runJournalEasterEggs(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  // Behavioral v4: night scribe
  const nightScribe = checkNightScribe()
  if (nightScribe) awarded.push(nightScribe)

  // Behavioral v5: deep scribe (≥500 chars)
  const deepScribe = checkDeepScribe(journalText)
  if (deepScribe) awarded.push(deepScribe)

  // Secret Boss v7: the answer is words (exactly 42 words)
  const answerIsWords = checkTheAnswerIsWords(journalText)
  if (answerIsWords) awarded.push(answerIsWords)

  // Behavioral v12: alchemist session (3+ alchemist words in one entry)
  const alchemistSession = checkAlchemistSession(journalText)
  if (alchemistSession) awarded.push(alchemistSession)

  // Behavioral v12: night alchemist (alchemist word after 21:00)
  const nightAlchemist = checkNightAlchemist(journalText)
  if (nightAlchemist) awarded.push(nightAlchemist)

  // Behavioral v12: great work sequence (7+ consecutive journal days)
  const greatWork = checkGreatWorkSequence()
  if (greatWork) awarded.push(greatWork)

  // Behavioral v13: quantum session (3+ Quantum Library words in one entry)
  const quantumSess = checkQuantumSession(journalText)
  if (quantumSess) awarded.push(quantumSess)

  // Behavioral v13: library run (14+ consecutive journal days)
  const libraryRun = checkLibraryRun()
  if (libraryRun) awarded.push(libraryRun)

  // Behavioral v14: arcade run (5+ Neon Arcade words in one entry)
  const arcadeRun = checkArcadeRun(journalText)
  if (arcadeRun) awarded.push(arcadeRun)

  // Behavioral v14: quarter drop (check in midnight–01:00)
  const quarterDrop = checkQuarterDrop()
  if (quarterDrop) awarded.push(quarterDrop)

  // Behavioral v14: three lives left (journal after 3+ day gap)
  const threeLives = checkThreeLivesLeft()
  if (threeLives) awarded.push(threeLives)

  // Behavioral v15: signal peak (5+ Midnight Radio words)
  const signalPeak = checkSignalPeak(journalText)
  if (signalPeak) awarded.push(signalPeak)

  // Behavioral v15: midnight broadcast (journal written 23:00–00:00)
  const midnightBroadcast = checkMidnightBroadcast()
  if (midnightBroadcast) awarded.push(midnightBroadcast)

  // Behavioral v15: static clear (return after 7+ day gap)
  const staticClear = checkStaticClear()
  if (staticClear) awarded.push(staticClear)

  // Behavioral v16: bio session (3+ Bio-Terminal v19 words in one entry)
  const bioSession = checkBioSession(journalText)
  if (bioSession) awarded.push(bioSession)

  // Behavioral v16: body signal (journal entry >= 300 words)
  const bodySignal = checkBodySignal(journalText)
  if (bodySignal) awarded.push(bodySignal)

  // v30 A.I. Engine behavioral
  const aiSession = checkAISession(journalText)
  if (aiSession) awarded.push(aiSession)
  const modelMarathon = checkModelMarathon(journalText)
  if (modelMarathon) awarded.push(modelMarathon)
  const aiVault = checkAIVault(journalText)
  awarded.push(...aiVault)

  // v31 Myth Engine behavioral
  const mythSession = checkMythSession(journalText)
  if (mythSession) awarded.push(mythSession)
  const theEpic = checkTheEpic(journalText)
  if (theEpic) awarded.push(theEpic)
  const mythVault = checkMythVault(journalText)
  awarded.push(...mythVault)

  // v32 Arcade Master behavioral
  const arcadeSession = checkArcadeSession(journalText)
  if (arcadeSession) awarded.push(arcadeSession)
  const arcadeVault = checkArcadeVault(journalText)
  awarded.push(...arcadeVault)

  // v34 Stoic Field behavioral
  const stoicSession = checkStoicSession(journalText)
  if (stoicSession) awarded.push(stoicSession)
  const ironLog = checkIronLog(journalText)
  if (ironLog) awarded.push(ironLog)

  // v35 Zen Terminal behavioral
  const zenSession = checkZenSession(journalText)
  if (zenSession) awarded.push(zenSession)
  const dawnScribe = checkDawnScribe(journalText)
  if (dawnScribe) awarded.push(dawnScribe)
  const eveningAudit = checkEveningAudit(journalText)
  if (eveningAudit) awarded.push(eveningAudit)
  const zenVault = checkZenVault(journalText)
  awarded.push(...zenVault)

  // v36 Jazz Engine behavioral + word turns (wire-up fix: were defined but not called)
  const jazzWordTurns = checkJazzWordTurns(journalText)
  awarded.push(...jazzWordTurns)
  const jazzSession = checkJazzSession(journalText)
  if (jazzSession) awarded.push(jazzSession)
  const soloPractice = checkSoloPractice(journalText)
  if (soloPractice) awarded.push(soloPractice)

  // v37 Nature Signal behavioral
  const natureSession = checkNatureSession(journalText)
  if (natureSession) awarded.push(natureSession)
  const longWalk = checkLongWalk(journalText)
  if (longWalk) awarded.push(longWalk)

  // v38 Body Electric behavioral
  const somaticSession = checkSomaticSession(journalText)
  if (somaticSession) awarded.push(somaticSession)
  const longBody = checkLongBody(journalText)
  if (longBody) awarded.push(longBody)

  // Word turns from journal text
  const wordTurns = detectWordTurns(journalText)
  awarded.push(...wordTurns)

  // v39–v45 engines (Dream/Emotion/Philosophy/Quantum/Cyber/Tarot/Laboratory)
  awarded.push(...runEngineWordTurns(journalText))

  return awarded
}

/**
 * Run memory-answer easter egg checks.
 * Call this when a memory answer is submitted, passing the answer text.
 * Returns all newly awarded badge IDs.
 */
export function runMemoryAnswerEasterEggs(answerText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  // Behavioral v4: epic transmission (≥1,000 chars)
  const epicTransmission = checkEpicTransmission(answerText)
  if (epicTransmission) awarded.push(epicTransmission)

  // Midnight sigil
  const midnight = checkMidnightSigil()
  if (midnight) awarded.push(midnight)

  // Behavioral v14: double depth (two 100+ char answers same day)
  const doubleDepth = checkDoubleDepth(answerText)
  if (doubleDepth) awarded.push(doubleDepth)

  // Behavioral v13: deep decoder (200+ char memory answer)
  const deepDecoder = checkDeepDecoder(answerText)
  if (deepDecoder) awarded.push(deepDecoder)

  // Word turns from answer text
  const wordTurns = detectWordTurns(answerText)
  awarded.push(...wordTurns)

  awarded.push(...runEngineWordTurns(answerText))

  return awarded
}

// ── Time Easter Egg v15 — Oracle Hours ───────────────────────────────────────

export function checkFirstCode(): BadgeType | null {
  if (hasBadge('first_code')) return null
  const now = new Date()
  if (now.getHours() === 1 && now.getMinutes() === 1) {
    awardBadge('first_code')
    return 'first_code'
  }
  return null
}

export function checkLeetHour(): BadgeType | null {
  if (hasBadge('leet_hour')) return null
  const now = new Date()
  if (now.getHours() === 13 && now.getMinutes() === 37) {
    awardBadge('leet_hour')
    return 'leet_hour'
  }
  return null
}

export function checkQuadSignal(): BadgeType | null {
  if (hasBadge('quad_signal')) return null
  const now = new Date()
  if (now.getHours() === 22 && now.getMinutes() === 22) {
    awardBadge('quad_signal')
    return 'quad_signal'
  }
  return null
}

export function checkSignalGate(): BadgeType | null {
  if (hasBadge('signal_gate')) return null
  const now = new Date()
  if (now.getHours() === 18 && now.getMinutes() === 18) {
    awardBadge('signal_gate')
    return 'signal_gate'
  }
  return null
}

// ── Calendar Easter Egg v14 — Oracle Calendar ─────────────────────────────────

export function checkInfinityGate(): BadgeType | null {
  if (hasBadge('infinity_gate')) return null
  const now = new Date()
  if (now.getMonth() + 1 === 8 && now.getDate() === 8) {
    awardBadge('infinity_gate')
    return 'infinity_gate'
  }
  return null
}

export function checkMoleDay(): BadgeType | null {
  if (hasBadge('mole_day')) return null
  const now = new Date()
  if (now.getMonth() + 1 === 10 && now.getDate() === 23) {
    awardBadge('mole_day')
    return 'mole_day'
  }
  return null
}

export function checkWorldWaterDay(): BadgeType | null {
  if (hasBadge('world_water_day')) return null
  const now = new Date()
  if (now.getMonth() + 1 === 3 && now.getDate() === 22) {
    awardBadge('world_water_day')
    return 'world_water_day'
  }
  return null
}

// ── Behavioral Easter Egg v14 — Oracle Patterns ──────────────────────────────

/**
 * Check Page One badge: very first journal entry ever on this account.
 * Call when a journal entry is saved, passing the lifetime journal count (before this entry).
 */
export function checkPageOne(lifetimeJournalCountBefore: number): BadgeType | null {
  if (hasBadge('page_one')) return null
  if (lifetimeJournalCountBefore === 0) {
    awardBadge('page_one')
    return 'page_one'
  }
  return null
}

/**
 * Check Full Stack Day badge: journal + mood + self-care + memory all in same calendar day.
 * widgetTypesToday: set of widget types used today (e.g. ['journal','mood','self_care','memory'])
 */
export function checkFullStackDay(widgetTypesToday: string[]): BadgeType | null {
  if (hasBadge('full_stack_day')) return null
  const required = ['journal', 'mood', 'self_care', 'memory']
  if (required.every(t => widgetTypesToday.includes(t))) {
    awardBadge('full_stack_day')
    return 'full_stack_day'
  }
  return null
}

/**
 * Check Double Depth badge: two memory answers of 100+ chars each in the same calendar day.
 * Call when a memory answer is submitted.
 */
export function checkDoubleDepth(answerText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('double_depth')) return null
  if (answerText.length < 100) return null

  try {
    const todayStr = new Date().toISOString().slice(0, 10)
    const key = 'double_depth_log'
    const stored = localStorage.getItem(key)
    const log: Array<{ date: string; len: number }> = stored ? JSON.parse(stored) : []

    log.push({ date: todayStr, len: answerText.length })
    const todayDeep = log.filter(e => e.date === todayStr && e.len >= 100)
    localStorage.setItem(key, JSON.stringify(log.slice(-20)))

    if (todayDeep.length >= 2) {
      awardBadge('double_depth')
      return 'double_depth'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Behavioral Easter Egg v12 — Alchemist Patterns ───────────────────────────

const ALCHEMIST_WORDS_V12 = [
  /\btransmute(d|s|r)?\b/i,
  /\bcrucible(s)?\b/i,
  /\bdistill(ed|s|ing|ation)?\b/i,
  /\bcatalyst(s)?\b/i,
  /\balloy(s|ed|ing)?\b/i,
  /\bsublimate(d|s|ing|ion)?\b/i,
  /\bprima\b/i,
  /\bopus\b/i,
  /\belixir(s)?\b/i,
  /\bchrysal(is|id)?\b/i,
  /\brefine(d|s|r|ment|ments|ing|ry)?\b/i,
  /\banneal(ed|s|ing)?\b/i,
]

/**
 * Award alchemist_session badge if 3+ distinct Alchemist (v12) words appear in one entry.
 * Call when a journal entry is saved.
 */
export function checkAlchemistSession(journalText: string): BadgeType | null {
  if (hasBadge('alchemist_session')) return null
  const matchCount = ALCHEMIST_WORDS_V12.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('alchemist_session')
    return 'alchemist_session'
  }
  return null
}

/**
 * Award night_alchemist badge if an Alchemist word is used in a journal entry after 21:00.
 * Call when a journal entry is saved.
 */
export function checkNightAlchemist(journalText: string): BadgeType | null {
  if (hasBadge('night_alchemist')) return null
  const h = new Date().getHours()
  if (h < 21) return null
  const hasAlchemistWord = ALCHEMIST_WORDS_V12.some(r => r.test(journalText))
  if (hasAlchemistWord) {
    awardBadge('night_alchemist')
    return 'night_alchemist'
  }
  return null
}

/**
 * Award great_work_sequence badge for 7+ consecutive journal days.
 * Reads the journal_dates localStorage key (array of ISO date strings, deduped per day).
 * Call when a journal entry is saved.
 */
export function checkGreatWorkSequence(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('great_work_sequence')) return null

  try {
    const stored = localStorage.getItem('journal_dates')
    if (!stored) return null
    const raw: string[] = JSON.parse(stored)
    // Dedupe and sort descending
    const dates = Array.from(new Set(raw.map(d => d.slice(0, 10)))).sort().reverse()
    if (dates.length < 7) return null

    let consecutive = 1
    for (let i = 0; i < dates.length - 1; i++) {
      const a = new Date(dates[i])
      const b = new Date(dates[i + 1])
      const diff = Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24))
      if (diff === 1) {
        consecutive++
        if (consecutive >= 7) {
          awardBadge('great_work_sequence')
          return 'great_work_sequence'
        }
      } else {
        consecutive = 1
      }
    }
  } catch { /* non-critical */ }

  return null
}

// ── Behavioral Easter Egg v13 — Terminal Patterns ────────────────────────────

const QUANTUM_WORDS_V16 = [
  /\bentangle(d|s|ment)?\b/i,
  /\bsingularity\b/i,
  /\bmatrix\b/i,
  /\bcortex\b/i,
  /\bholograph?(ic)?\b/i,
  /\buplink(s|ed|ing)?\b/i,
  /\bgrid(s|ded|ding)?\b/i,
  /\boverride(s|d|ing)?\b/i,
  /\bclone(d|s|r)?\b/i,
  /\bbandwidth\b/i,
  /\bsynthetic\b/i,
  /\b(cipher|cypher|decrypt|decode)(d|s|ing|er)?\b/i,
]

/**
 * Award quantum_session badge if 3+ distinct Quantum Library (v16) words appear in one entry.
 * Call when a journal entry is saved.
 */
export function checkQuantumSession(journalText: string): BadgeType | null {
  if (hasBadge('quantum_session')) return null
  const matchCount = QUANTUM_WORDS_V16.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('quantum_session')
    return 'quantum_session'
  }
  return null
}

/**
 * Award library_run badge for 14+ consecutive journal days.
 * Reads the journal_dates localStorage key (array of ISO date strings).
 * Call when a journal entry is saved.
 */
export function checkLibraryRun(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('library_run')) return null

  try {
    const stored = localStorage.getItem('journal_dates')
    if (!stored) return null
    const raw: string[] = JSON.parse(stored)
    const dates = Array.from(new Set(raw.map(d => d.slice(0, 10)))).sort().reverse()
    if (dates.length < 14) return null

    let consecutive = 1
    for (let i = 0; i < dates.length - 1; i++) {
      const a = new Date(dates[i])
      const b = new Date(dates[i + 1])
      const diff = Math.round((a.getTime() - b.getTime()) / (1000 * 60 * 60 * 24))
      if (diff === 1) {
        consecutive++
        if (consecutive >= 14) {
          awardBadge('library_run')
          return 'library_run'
        }
      } else {
        consecutive = 1
      }
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Award deep_decoder badge for a memory answer of 200+ characters.
 * Call when a memory answer is submitted, passing the answer text.
 */
export function checkDeepDecoder(answerText: string): BadgeType | null {
  if (hasBadge('deep_decoder')) return null
  if (answerText.length >= 200) {
    awardBadge('deep_decoder')
    return 'deep_decoder'
  }
  return null
}

// ── Behavioral Easter Egg v14 — Arcade Patterns ──────────────────────────────

const ARCADE_WORDS_V17 = [
  /\bneon\b/i,
  /\bcombo(s)?\b/i,
  /\bhigh[\s-]?score(s)?\b/i,
  /\bfree[\s-]?play\b/i,
  /\b(extra[\s-]?life|1[\s-]?up)\b/i,
  /\bspeed[\s-]?run(s|ning|ner)?\b/i,
  /\bside[\s-]?quest(s)?\b/i,
  /\bsurge(d|s|ing)?\b/i,
  /\bcartridge(s)?\b/i,
  /\bcontinue(d|s|ing)?\b/i,
  /\bjoystick(s)?\b/i,
  /\bcheckpoint(s|ed)?\b/i,
]

/**
 * Award arcade_run badge if 5+ distinct Neon Arcade (v17) words appear in one entry.
 * Call when a journal entry is saved.
 */
export function checkArcadeRun(journalText: string): BadgeType | null {
  if (hasBadge('arcade_run')) return null
  const matchCount = ARCADE_WORDS_V17.filter(r => r.test(journalText)).length
  if (matchCount >= 5) {
    awardBadge('arcade_run')
    return 'arcade_run'
  }
  return null
}

/**
 * Award quarter_drop badge when checking in between midnight and 01:00 local.
 * Call at check-in time.
 */
export function checkQuarterDrop(): BadgeType | null {
  if (hasBadge('quarter_drop')) return null
  const h = new Date().getHours()
  if (h === 0) {
    awardBadge('quarter_drop')
    return 'quarter_drop'
  }
  return null
}

/**
 * Award three_lives_left badge when a journal entry is written after a 3+ day gap.
 * Reads journal_dates localStorage key (array of ISO date strings).
 * Call when a journal entry is saved.
 */
export function checkThreeLivesLeft(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('three_lives_left')) return null

  try {
    const stored = localStorage.getItem('journal_dates')
    if (!stored) return null
    const raw: string[] = JSON.parse(stored)
    const dates = Array.from(new Set(raw.map(d => d.slice(0, 10)))).sort().reverse()
    if (dates.length < 2) return null

    const latest = new Date(dates[0])
    const previous = new Date(dates[1])
    const gapDays = Math.round((latest.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24))
    if (gapDays >= 3) {
      awardBadge('three_lives_left')
      return 'three_lives_left'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Behavioral Easter Egg v15 — Broadcast Patterns ───────────────────────────

const RADIO_WORDS_V18 = [
  /\bfrequenc(y|ies)\b/i,
  /\bbroadcast(ing|s|ed)?\b/i,
  /\bwavelength(s)?\b/i,
  /\bantenna(s|e)?\b/i,
  /\breception\b/i,
  /\btransmit(s|ted|ting)?|transmission(s)?\b/i,
  /\btuned?\s*(in)?\b|\btuning\b/i,
  /\bchannel(s|ed|ing)?\b/i,
  /\bcarrier(s)?\b/i,
  /\bamplif(y|ied|ies|ying)|amplitude(s)?\b/i,
  /\binterference\b/i,
  /\bmodulat(e|es|ed|ing|ion)\b/i,
]

/**
 * Award signal_peak badge if 5+ distinct Midnight Radio (v18) words appear in one entry.
 * Call when a journal entry is saved.
 */
export function checkSignalPeak(journalText: string): BadgeType | null {
  if (hasBadge('signal_peak')) return null
  const matchCount = RADIO_WORDS_V18.filter(r => r.test(journalText)).length
  if (matchCount >= 5) {
    awardBadge('signal_peak')
    return 'signal_peak'
  }
  return null
}

/**
 * Award midnight_broadcast badge when a journal entry is written between 23:00–00:00 local.
 * Call when a journal entry is saved.
 */
export function checkMidnightBroadcast(): BadgeType | null {
  if (hasBadge('midnight_broadcast')) return null
  const h = new Date().getHours()
  if (h === 23) {
    awardBadge('midnight_broadcast')
    return 'midnight_broadcast'
  }
  return null
}

/**
 * Award static_clear badge when returning to journaling after a 7+ day gap.
 * Reads journal_dates localStorage key (array of ISO date strings).
 * Call when a journal entry is saved.
 */
export function checkStaticClear(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('static_clear')) return null

  try {
    const stored = localStorage.getItem('journal_dates')
    if (!stored) return null
    const raw: string[] = JSON.parse(stored)
    const dates = Array.from(new Set(raw.map(d => d.slice(0, 10)))).sort().reverse()
    if (dates.length < 2) return null

    const latest = new Date(dates[0])
    const previous = new Date(dates[1])
    const gapDays = Math.round((latest.getTime() - previous.getTime()) / (1000 * 60 * 60 * 24))
    if (gapDays >= 7) {
      awardBadge('static_clear')
      return 'static_clear'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Bio-Terminal v19 behavioral checks ───────────────────────────────────────

const BIO_WORDS_V19 = [
  /\b(pulse|heartbeat|heart[\s-]?rate)\b/i,
  /\b(cortisol|stress[\s-]?hormone)\b/i,
  /\b(circadian|body[\s-]?clock)\b/i,
  /\b(rem[\s-]?sleep|deep[\s-]?sleep)\b|\bREM\b/,
  /\bdopamine\b/i,
  /\b(serotonin|wellbeing)\b/i,
  /\b(neuroplasticit(y|ies)|neuroplastic|rewir(e|es|ed|ing))\b/i,
  /\b(vagal|vagus|parasympathetic)\b/i,
  /\b(prefrontal|executive[\s-]?function)\b/i,
  /\b(endorphin(s)?|runner['']?s[\s-]?high)\b/i,
  /\b(biorhythm(s)?|body[\s-]?rhythm)\b/i,
  /\b(homeostasis|equilibrium|baseline)\b/i,
]

/**
 * Award bio_session badge if 3+ distinct Bio-Terminal (v19) words appear in one entry.
 */
export function checkBioSession(journalText: string): BadgeType | null {
  if (hasBadge('bio_session')) return null
  const matchCount = BIO_WORDS_V19.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('bio_session')
    return 'bio_session'
  }
  return null
}

/**
 * Award body_signal badge if journal entry is 300+ words.
 */
export function checkBodySignal(journalText: string): BadgeType | null {
  if (hasBadge('body_signal')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 300) {
    awardBadge('body_signal')
    return 'body_signal'
  }
  return null
}

/**
 * Award morning_pulse badge if user checked in before 08:00 local time 5+ times in 7 days.
 * Call this on each check-in event.
 */
export function checkMorningPulse(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('morning_pulse')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour >= 8) return null

  try {
    const key = 'checkin_timestamps'
    const stored = localStorage.getItem(key)
    const timestamps: string[] = stored ? JSON.parse(stored) : []
    timestamps.push(now.toISOString())
    localStorage.setItem(key, JSON.stringify(timestamps.slice(-100)))

    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const earlyMornings = timestamps.filter(ts => {
      const d = new Date(ts)
      return d >= sevenDaysAgo && d.getHours() < 8
    })
    if (earlyMornings.length >= 5) {
      awardBadge('morning_pulse')
      return 'morning_pulse'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Codex Reader v20 behavioral checks ───────────────────────────────────────

const CODEX_WORDS_V20 = [
  /\basimov\b/i,
  /\b(fremen|arrakis|sandworm|bene[\s-]?gesserit)\b/i,
  /\b(red[\s-]?pill|blue[\s-]?pill|rabbit[\s-]?hole|morpheus)\b/i,
  /\b(wintermute|console[\s-]?cowboy|molly[\s-]?millions)\b/i,
  /\bdon'?t\s+panic\b|\bbabel[\s-]?fish\b/i,
  /\b(doublethink|thoughtcrime|newspeak)\b/i,
  /\b(fahrenheit|montag|bradbury)\b|\b451\b/i,
  /\b(le[\s-]?guin|ekumen|gethen)\b/i,
  /\b(androids[\s-]?dream|electric[\s-]?sheep)\b/i,
  /\b(thinking[\s-]?ocean|stanislaw[\s-]?lem)\b/i,
  /\b(octavia[\s-]?butler|parable[\s-]?of[\s-]?the|oankali)\b/i,
  /\b(heinlein|stranger[\s-]?in[\s-]?a[\s-]?strange)\b/i,
]

/**
 * Award reader_session badge if 2+ Codex Reader (v20) words appear in one journal entry.
 */
export function checkReaderSession(journalText: string): BadgeType | null {
  if (hasBadge('reader_session')) return null
  const matchCount = CODEX_WORDS_V20.filter(r => r.test(journalText)).length
  if (matchCount >= 2) {
    awardBadge('reader_session')
    return 'reader_session'
  }
  return null
}

/**
 * Award long_read badge if journal entry is 400+ words.
 */
export function checkLongRead(journalText: string): BadgeType | null {
  if (hasBadge('long_read')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 400) {
    awardBadge('long_read')
    return 'long_read'
  }
  return null
}

/**
 * Award page_turner badge if user answers 3+ memory questions within a 20-minute window.
 * Call this after each memory answer is submitted; tracks timestamps in localStorage.
 */
export function checkPageTurner(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('page_turner')) return null

  try {
    const key = 'memory_answer_timestamps'
    const now = Date.now()
    const stored = localStorage.getItem(key)
    const timestamps: number[] = stored ? JSON.parse(stored) : []
    timestamps.push(now)
    localStorage.setItem(key, JSON.stringify(timestamps.slice(-50)))

    const twentyMin = 20 * 60 * 1000
    const recent = timestamps.filter(t => now - t <= twentyMin)
    if (recent.length >= 3) {
      awardBadge('page_turner')
      return 'page_turner'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Cyberspace Codex v21 behavioral checks ────────────────────────────────────

const CYBERSPACE_WORDS_V21 = [
  /\b(simulation|construct|agent[\s-]?smith)\b/i,
  /\b(cyborg|neural[\s-]?link|brain[\s-]?computer[\s-]?interface|bci)\b/i,
  /\bgrok(ked|king|s)?\b/i,
  /\b(ansible|ekumen|instantaneous[\s-]?communication)\b/i,
  /\b(melange|prescient|spice[\s-]?(flow|harvest))\b/i,
  /\bgolden[\s-]?path\b|\bforesight[\s-]?of[\s-]?leto\b/i,
  /\bocean[\s-]?consciousness\b|\bcontact[\s-]?impossible\b/i,
  /\b(seldon[\s-]?plan|second[\s-]?foundation)\b/i,
  /\bneuromancer\b|\bwilliam[\s-]?gibson\b/i,
  /\breplicant\b|\bmore[\s-]?human[\s-]?than[\s-]?human\b/i,
  /\b(uplift|transcendence|transcending)\b/i,
  /\bleft[\s-]?hand[\s-]?of[\s-]?darkness\b|\bgethen\b/i,
]

/**
 * Award codex_session badge if 3+ Cyberspace Codex (v21) words appear in one journal entry.
 */
export function checkCodexSession(journalText: string): BadgeType | null {
  if (hasBadge('codex_session')) return null
  const matchCount = CYBERSPACE_WORDS_V21.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('codex_session')
    return 'codex_session'
  }
  return null
}

/**
 * Award deep_read badge if journal entry is 400+ words.
 */
export function checkDeepRead(journalText: string): BadgeType | null {
  if (hasBadge('deep_read')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 400) {
    awardBadge('deep_read')
    return 'deep_read'
  }
  return null
}

/**
 * Award night_operator badge if user checks in after 22:00 local time 3+ times in any 7-day window.
 */
export function checkNightOperator(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('night_operator')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour < 22) return null

  try {
    const key = 'night_checkin_timestamps'
    const stored = localStorage.getItem(key)
    const timestamps: string[] = stored ? JSON.parse(stored) : []
    timestamps.push(now.toISOString())
    localStorage.setItem(key, JSON.stringify(timestamps.slice(-100)))

    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const nightCheckins = timestamps.filter(ts => {
      const d = new Date(ts)
      return d >= sevenDaysAgo && d.getHours() >= 22
    })
    if (nightCheckins.length >= 3) {
      awardBadge('night_operator')
      return 'night_operator'
    }
  } catch { /* non-critical */ }

  return null
}

// ── L33T Hour — time check ────────────────────────────────────────────────────

// ── Hero's Journey v22 behavioral checks ─────────────────────────────────────

const HERO_WORDS_V22 = [
  /\bcall[\s-]?to[\s-]?adventure\b|\bjourney[\s-]?calls?\b/i,
  /\bthreshold\b|\bcrossing[\s-]?the[\s-]?line\b/i,
  /\bmentor\b|\bwise[\s-]?(guide|advisor|elder)\b/i,
  /\bordeal\b|\bsurvived[\s-]?(the[\s-])?test\b/i,
  /\belixir\b|\bthe[\s-]?boon\b|\btreasure[\s-]?found\b/i,
  /\bshadow[\s-]?self\b|\bdark[\s-]?night[\s-]?of[\s-]?the\b/i,
  /\binnermost[\s-]?cave\b|\bdarkest[\s-]?moment\b/i,
  /\bshapeshifter\b|\btransformed\b/i,
  /\bherald\b|\bwake[\s-]?up[\s-]?call\b/i,
  /\btrickster\b|\bcoyote[\s-]?wisdom\b/i,
  /\bally\b|\bfound[\s-]?my[\s-]?tribe\b/i,
  /\bthe[\s-]?return\b|\broad[\s-]?to[\s-]?return\b/i,
]

/**
 * Award hero_session badge if 3+ Hero's Journey (v22) words appear in one journal entry.
 */
export function checkHeroSession(journalText: string): BadgeType | null {
  if (hasBadge('hero_session')) return null
  const matchCount = HERO_WORDS_V22.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('hero_session')
    return 'hero_session'
  }
  return null
}

/**
 * Award long_quest badge if journal entry is 500+ words.
 */
export function checkLongQuest(journalText: string): BadgeType | null {
  if (hasBadge('long_quest')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 500) {
    awardBadge('long_quest')
    return 'long_quest'
  }
  return null
}

/**
 * Award threshold_moment badge if user checks in between 00:00 and 00:30 local time.
 */
export function checkThresholdMoment(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('threshold_moment')) return null

  const now = new Date()
  const hour = now.getHours()
  const minute = now.getMinutes()
  if (hour === 0 && minute <= 30) {
    awardBadge('threshold_moment')
    return 'threshold_moment'
  }
  return null
}

// ── Stoic Field v34 behavioral checks ─────────────────────────────────────────

const STOIC_WORDS_V34 = [
  /\bmemento[\s-]?mori\b|\bremember[\s-]?(we[\s-]?)?(all[\s-]?)?die\b|\bwe[\s-]?are[\s-]?mortal\b/i,
  /\bamor[\s-]?fati\b|\blove[\s-]?(of[\s-]?)?fate\b|\blove[\s-]?what[\s-]?is\b/i,
  /\bstoic(ism)?\b/i,
  /\bvirtue\b|\bvirtuous(ly)?\b|\bthe[\s-]?four[\s-]?virtues\b/i,
  /\bself[\s-]?discipline\b|\biron[\s-]?discipline\b|\bdaily[\s-]?practice\b/i,
  /\b(preferred[\s-]?indifferent|not[\s-]?in[\s-]?my[\s-]?control|not[\s-]?up[\s-]?to[\s-]?me)\b/i,
  /\bequanim(ity|ous)\b|\btranquility[\s-]?of[\s-]?mind\b|\buntroubled\b/i,
  /\b(negative[\s-]?visualization|premeditatio([\s-]?malorum)?)\b/i,
  /\bobstacle[\s-]?is[\s-]?the[\s-]?way\b|\bthrough[\s-]?the[\s-]?obstacle\b/i,
  /\bthe[\s-]?logos\b|\brational[\s-]?(soul|principle)\b|\bdivine[\s-]?reason\b/i,
  /\beudaimonia\b|\bflourishing\b|\bthe[\s-]?good[\s-]?life\b|\bhuman[\s-]?flourishing\b/i,
  /\bhere[\s-]?and[\s-]?now\b|\bthis[\s-]?moment[\s-]?only\b|\bonly[\s-]?this\b/i,
]

/**
 * Award stoic_session badge if 3+ Stoic Field (v34) words appear in one journal entry.
 */
export function checkStoicSession(journalText: string): BadgeType | null {
  if (hasBadge('stoic_session')) return null
  const matchCount = STOIC_WORDS_V34.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('stoic_session')
    return 'stoic_session'
  }
  return null
}

/**
 * Award iron_log badge if journal entry is 700+ words.
 */
export function checkIronLog(journalText: string): BadgeType | null {
  if (hasBadge('iron_log')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 700) {
    awardBadge('iron_log')
    return 'iron_log'
  }
  return null
}

/**
 * Award sunrise_discipline badge if user checks in before 06:00 AM for 5 consecutive calendar days.
 * Tracks early check-in calendar days in localStorage.
 */
export function checkSunriseDiscipline(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('sunrise_discipline')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour >= 6) return null

  try {
    const key = 'early_checkin_days'
    const today = now.toISOString().slice(0, 10)
    const stored = localStorage.getItem(key)
    const days: string[] = stored ? JSON.parse(stored) : []
    if (!days.includes(today)) {
      days.push(today)
      days.sort()
      localStorage.setItem(key, JSON.stringify(days.slice(-30)))
    }

    // Check 5 consecutive calendar days
    const unique = Array.from(new Set(days)).sort()
    let consecutive = 1
    for (let i = unique.length - 1; i > 0; i--) {
      const curr = new Date(unique[i])
      const prev = new Date(unique[i - 1])
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays === 1) {
        consecutive++
        if (consecutive >= 5) {
          awardBadge('sunrise_discipline')
          return 'sunrise_discipline'
        }
      } else {
        break
      }
    }
  } catch { /* non-critical */ }

  return null
}
// ── RPG Codex v23 — word detection and behavioral checks ─────────────────────

const RPG_WORDS_V23 = [
  /\blevel[\s-]?up\b|\bleveled[\s-]?up\b|\bgained[\s-]?a[\s-]?level\b/i,
  /\bexperience[\s-]?points\b|\b[Xx][Pp]\b|\bgrinding\b|\bgrind[\s-]?session\b/i,
  /\bquest[\s-]?log\b|\bside[\s-]?quest\b|\bmain[\s-]?quest\b|\bnew[\s-]?quest\b/i,
  /\bdungeon\b|\bdungeon[\s-]?crawl\b|\bboss[\s-]?room\b|\blevel[\s-]?boss\b/i,
  /\bcast[\s-]?a[\s-]?spell\b|\bmana\b|\bspellbook\b|\bincantation\b/i,
  /\bloot[\s-]?drop\b|\btreasure[\s-]?chest\b|\brave[\s-]?item\b|\blegendary[\s-]?drop\b/i,
  /\brespawn\b|\bsecond[\s-]?chance\b|\bcheckpoint[\s-]?saved\b|\bnew[\s-]?life[\s-]?begins\b/i,
  /\bguild\b|\braid[\s-]?party\b|\bjoin[\s-]?the[\s-]?guild\b|\bparty[\s-]?member\b/i,
  /\bboss[\s-]?fight\b|\bfinal[\s-]?boss\b|\bendgame[\s-]?boss\b|\bboss[\s-]?battle\b/i,
  /\bcharacter[\s-]?class\b|\bmy[\s-]?class\b|\bskill[\s-]?build\b|\barchetype[\s-]?choice\b/i,
  /\binventory[\s-]?full\b|\bbackpack\b|\bloadout\b|\bitem[\s-]?slots\b/i,
  /\bskill[\s-]?tree\b|\btalent[\s-]?tree\b|\bpassive[\s-]?ability\b|\bunlock[\s-]?skill\b/i,
]

/**
 * Award rpg_session badge if 3+ RPG Codex (v23) words appear in one journal entry.
 */
export function checkRPGSession(journalText: string): BadgeType | null {
  if (hasBadge('rpg_session')) return null
  const matchCount = RPG_WORDS_V23.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('rpg_session')
    return 'rpg_session'
  }
  return null
}

/**
 * Award marathon_log badge if journal entry is 600+ words.
 */
export function checkMarathonLog(journalText: string): BadgeType | null {
  if (hasBadge('marathon_log')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 600) {
    awardBadge('marathon_log')
    return 'marathon_log'
  }
  return null
}

/**
 * Check word-turn badges for RPG Codex v23 keywords in journal text.
 * Returns array of newly awarded badge IDs.
 */
export function checkRPGCodexWordTurns(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  const text = journalText

  const checks: Array<[RegExp, BadgeType]> = [
    [/\blevel[\s-]?up\b|\bleveled[\s-]?up\b|\bgained[\s-]?a[\s-]?level\b/i, 'levelup_signal'],
    [/\bexperience[\s-]?points\b|\b[Xx][Pp]\b|\bgrinding\b|\bgrind[\s-]?session\b/i, 'xp_earned'],
    [/\bquest[\s-]?log\b|\bside[\s-]?quest\b|\bmain[\s-]?quest\b|\bnew[\s-]?quest\b/i, 'quest_log_entry'],
    [/\bdungeon\b|\bdungeon[\s-]?crawl\b|\bboss[\s-]?room\b|\blevel[\s-]?boss\b/i, 'dungeon_dive'],
    [/\bcast[\s-]?a[\s-]?spell\b|\bmana\b|\bspellbook\b|\bincantation\b/i, 'spell_cast'],
    [/\bloot[\s-]?drop\b|\btreasure[\s-]?chest\b|\brave[\s-]?item\b|\blegendary[\s-]?drop\b/i, 'loot_drop'],
    [/\brespawn\b|\bsecond[\s-]?chance\b|\bcheckpoint[\s-]?saved\b|\bnew[\s-]?life[\s-]?begins\b/i, 'respawn_signal'],
    [/\bguild\b|\braid[\s-]?party\b|\bjoin[\s-]?the[\s-]?guild\b|\bparty[\s-]?member\b/i, 'guild_protocol'],
    [/\bboss[\s-]?fight\b|\bfinal[\s-]?boss\b|\bendgame[\s-]?boss\b|\bboss[\s-]?battle\b/i, 'boss_encounter'],
    [/\bcharacter[\s-]?class\b|\bmy[\s-]?class\b|\bskill[\s-]?build\b|\barchetype[\s-]?choice\b/i, 'character_class'],
    [/\binventory[\s-]?full\b|\bbackpack\b|\bloadout\b|\bitem[\s-]?slots\b/i, 'inventory_check'],
    [/\bskill[\s-]?tree\b|\btalent[\s-]?tree\b|\bpassive[\s-]?ability\b|\bunlock[\s-]?skill\b/i, 'skill_tree_node'],
  ]

  for (const [pattern, badgeId] of checks) {
    if (!hasBadge(badgeId) && pattern.test(text)) {
      if (awardBadge(badgeId)) awarded.push(badgeId)
    }
  }
  return awarded
}

/**
 * Check secret boss v20 — hidden RPG/Gaming triggers.
 * Returns array of newly awarded badge IDs.
 */
export function checkFinalBossVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  if (!hasBadge('zelda_triforce') && /\btriforce\b|\bhyrule\b|\blink's[\s-]?journey\b|\bganondorf\b/i.test(journalText)) {
    if (awardBadge('zelda_triforce')) awarded.push('zelda_triforce')
  }
  if (!hasBadge('pac_ghost') && /\bpac[\s-]?man\b|\bwaka[\s-]?waka\b|\bblinky\b|\bpower[\s-]?pellet\b|\binky[\s-]?pinky\b/i.test(journalText)) {
    if (awardBadge('pac_ghost')) awarded.push('pac_ghost')
  }
  if (!hasBadge('konami_code') && /\bkonami[\s-]?code\b|\bup[\s-]?up[\s-]?down[\s-]?down\b|\bb[\s-]?a[\s-]?start\b|\bbarrel[\s-]?roll\b/i.test(journalText)) {
    if (awardBadge('konami_code')) awarded.push('konami_code')
  }

  return awarded
}

// ── v34 — THE ROGUELITE CODEX ─────────────────────────────────────────────────

const ROGUE_WORDS_V24 = [
  /\bpermadeath\b|\bpermanent[\s-]?death\b|\bone[\s-]?life\b|\bno[\s-]?continues\b/i,
  /\bprocgen\b|\brandom[\s-]?seed\b|\bprocedurally[\s-]?generated\b|\bnew[\s-]?run\b/i,
  /\brng\b|\bgod[\s-]?roll\b|\blucky[\s-]?run\b|\bblessed[\s-]?rng\b/i,
  /\bbiome\b|\bnew[\s-]?biome\b|\bfloor[\s-]?biome\b|\benvironment[\s-]?zone\b/i,
  /\bmeta[\s-]?progression\b|\bpersistent[\s-]?upgrade\b|\bbetween[\s-]?runs\b|\bmetaprogress\b/i,
  /\bsynergy\b|\bbuild[\s-]?synergy\b|\bitem[\s-]?synergy\b|\bcombination[\s-]?discovered\b/i,
  /\bfloor[\s-]?cleared\b|\broom[\s-]?cleared\b|\bfloor[\s-]?complete\b|\bdungeon[\s-]?floor\b/i,
  /\bmutation\b|\bpassive[\s-]?upgrade\b|\bpicked[\s-]?a[\s-]?passive\b|\bselected[\s-]?upgrade\b/i,
  /\bheat[\s-]?level\b|\bheat[\s-]?gauge\b|\bdifficulty[\s-]?dial\b|\binfernal[\s-]?arms\b/i,
  /\bdivine[\s-]?boon\b|\bboon\b|\bnectar[\s-]?offered\b|\bgods?[\s-]?blessings?\b/i,
  /\bendless[\s-]?mode\b|\binfinite[\s-]?run\b|\bno[\s-]?escape\b|\bkeep[\s-]?going[\s-]?forever\b/i,
  /\bascension\b|\bfinal[\s-]?ascension\b|\btrue[\s-]?ending\b|\bascended\b/i,
]

/**
 * Award roguelite_session badge if 3+ Roguelite Codex (v24) words appear in one journal entry.
 */
export function checkRogueliteSession(journalText: string): BadgeType | null {
  if (hasBadge('roguelite_session')) return null
  const matchCount = ROGUE_WORDS_V24.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('roguelite_session')
    return 'roguelite_session'
  }
  return null
}

/**
 * Award nine_nine_hour badge if check-in occurs at 09:09 local time.
 */
export function checkNineNineHour(): BadgeType | null {
  if (hasBadge('nine_nine_hour')) return null
  const now = new Date()
  if (now.getHours() === 9 && now.getMinutes() === 9) {
    awardBadge('nine_nine_hour')
    return 'nine_nine_hour'
  }
  return null
}

/**
 * Award fresh_start badge if this is the first check-in after a 14+ day gap.
 * Requires lastCheckInDate from stats.
 */
export function checkFreshStart(lastCheckInDate: string | null | undefined): BadgeType | null {
  if (hasBadge('fresh_start')) return null
  if (!lastCheckInDate) return null
  const last = new Date(lastCheckInDate)
  const now = new Date()
  const dayGap = (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
  if (dayGap >= 14) {
    awardBadge('fresh_start')
    return 'fresh_start'
  }
  return null
}

/**
 * Check word-turn badges for Roguelite Codex v24 keywords in journal text.
 * Returns array of newly awarded badge IDs.
 */
export function checkRogueliteCodexWordTurns(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  const text = journalText

  const checks: Array<[RegExp, BadgeType]> = [
    [/\bpermadeath\b|\bpermanent[\s-]?death\b|\bone[\s-]?life\b|\bno[\s-]?continues\b/i, 'permadeath_accepted'],
    [/\bprocgen\b|\brandom[\s-]?seed\b|\bprocedurally[\s-]?generated\b|\bnew[\s-]?run\b/i, 'procedural_run'],
    [/\brng\b|\bgod[\s-]?roll\b|\blucky[\s-]?run\b|\bblessed[\s-]?rng\b/i, 'rng_blessed'],
    [/\bbiome\b|\bnew[\s-]?biome\b|\bfloor[\s-]?biome\b|\benvironment[\s-]?zone\b/i, 'biome_entered'],
    [/\bmeta[\s-]?progression\b|\bpersistent[\s-]?upgrade\b|\bbetween[\s-]?runs\b|\bmetaprogress\b/i, 'meta_progress'],
    [/\bsynergy\b|\bbuild[\s-]?synergy\b|\bitem[\s-]?synergy\b|\bcombination[\s-]?discovered\b/i, 'synergy_found'],
    [/\bfloor[\s-]?cleared\b|\broom[\s-]?cleared\b|\bfloor[\s-]?complete\b|\bdungeon[\s-]?floor\b/i, 'floor_cleared'],
    [/\bmutation\b|\bpassive[\s-]?upgrade\b|\bpicked[\s-]?a[\s-]?passive\b|\bselected[\s-]?upgrade\b/i, 'mutation_chosen'],
    [/\bheat[\s-]?level\b|\bheat[\s-]?gauge\b|\bdifficulty[\s-]?dial\b|\binfernal[\s-]?arms\b/i, 'heat_level'],
    [/\bdivine[\s-]?boon\b|\bboon\b|\bnectar[\s-]?offered\b|\bgods?[\s-]?blessings?\b/i, 'boon_accepted'],
    [/\bendless[\s-]?mode\b|\binfinite[\s-]?run\b|\bno[\s-]?escape\b|\bkeep[\s-]?going[\s-]?forever\b/i, 'endless_mode'],
    [/\bascension\b|\bfinal[\s-]?ascension\b|\btrue[\s-]?ending\b|\bascended\b/i, 'ascension_run'],
  ]

  for (const [pattern, badgeId] of checks) {
    if (!hasBadge(badgeId) && pattern.test(text)) {
      if (awardBadge(badgeId)) awarded.push(badgeId)
    }
  }
  return awarded
}

/**
 * Check secret boss v21 — hidden Roguelite vault triggers.
 * Returns array of newly awarded badge IDs.
 */
export function checkRogueVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  if (!hasBadge('hades_shade') && /\bshade\b|\bcharon\b|\bnyx\b|\bthanatos\b|\bhypnos\b|\belysium\b/i.test(journalText)) {
    if (awardBadge('hades_shade')) awarded.push('hades_shade')
  }
  if (!hasBadge('nethack_rune') && /\bnethack\b|\byasd\b|\badom\b|\brogue[\s-]?variant\b/i.test(journalText)) {
    if (awardBadge('nethack_rune')) awarded.push('nethack_rune')
  }
  if (!hasBadge('isaac_secret') && /\bgreedier[\s-]?mode\b|\bmega[\s-]?satan\b|\bafterbirth\b|\brepentance\b|\bbinding[\s-]?of\b/i.test(journalText)) {
    if (awardBadge('isaac_secret')) awarded.push('isaac_secret')
  }

  return awarded
}

/**
 * Check word-turn badges for Puzzle Codex v25 keywords in journal text.
 * Returns array of newly awarded badge IDs.
 */
export function checkPuzzleCodexWordTurns(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  const text = journalText

  const checks: Array<[RegExp, BadgeType]> = [
    [/\bpuzzle[d]?\b|\bsolve[\s-]?the[\s-]?puzzle\b|\bpiece[\s-]?together\b/i, 'puzzle_solved'],
    [/\bportal\b|\bwormhole[\s-]?portal\b|\bteleport\b|\bgateway[\s-]?portal\b/i, 'portal_open'],
    [/\bchamber\b|\btest[\s-]?chamber\b|\bsolution[\s-]?chamber\b|\btrap[\s-]?chamber\b/i, 'chamber_cleared'],
    [/\brecursion\b|\brecursive[\s-]?loop\b|\bit[\s-]?loops\b|\bcircular[\s-]?loop\b/i, 'recursion_loop'],
    [/\bparadox\b|\bcatch[\s-]?22\b|\bcontradiction\b|\bimpossible[\s-]?loop\b/i, 'paradox_found'],
    [/\btestimony\b|\bwitness[\s-]?statement\b|\bdepose\b|\baccount[\s-]?given\b/i, 'testimony_given'],
    [/\balgorithm\b|\balgorithmic\b|\bsequence[\s-]?path\b|\bsorted[\s-]?by\b/i, 'algorithm_path'],
    [/\bescape[\s-]?room\b|\blocked[\s-]?room\b|\bpuzzle[\s-]?escape\b|\bescape[\s-]?from\b/i, 'escape_room'],
    [/\blogic\b|\blogical\b|\bif[\s-]?then\b|\bbinary[\s-]?logic\b|\bdecision[\s-]?tree\b/i, 'logic_gate'],
    [/\bdimension\b|\bnew[\s-]?dimension\b|\bshifted[\s-]?dimension\b|\bdimensional\b/i, 'dimension_shift'],
    [/\bpapers[\s-]?please\b|\bpaperwork\b|\bstamped[\s-]?approved\b|\bdocuments[\s-]?cleared\b/i, 'paperwork_clear'],
    [/\brevelation\b|\bepiphany\b|\bsuddenly[\s-]?realized\b|\baha[\s-]?moment\b/i, 'revelation_node'],
  ]

  for (const [pattern, badgeId] of checks) {
    if (!hasBadge(badgeId) && pattern.test(text)) {
      if (awardBadge(badgeId)) awarded.push(badgeId)
    }
  }
  return awarded
}

/**
 * Award puzzle_session badge if 3+ Puzzle Codex (v25) words appear in one journal entry.
 */
export function checkPuzzleSession(journalText: string): BadgeType | null {
  if (hasBadge('puzzle_session')) return null
  const puzzlePatterns = [
    /\bpuzzle[d]?\b|\bsolve[\s-]?the[\s-]?puzzle\b/i,
    /\bportal\b|\bwormhole[\s-]?portal\b|\bteleport\b/i,
    /\bchamber\b|\btest[\s-]?chamber\b/i,
    /\brecursion\b|\brecursive[\s-]?loop\b/i,
    /\bparadox\b|\bcatch[\s-]?22\b|\bcontradiction\b/i,
    /\btestimony\b|\bwitness[\s-]?statement\b/i,
    /\balgorithm\b|\balgorithmic\b/i,
    /\bescape[\s-]?room\b|\blocked[\s-]?room\b/i,
    /\blogic\b|\blogical\b|\bif[\s-]?then\b/i,
    /\bdimension\b|\bnew[\s-]?dimension\b/i,
    /\bpapers[\s-]?please\b|\bpaperwork\b/i,
    /\brevelation\b|\bepiphany\b|\bsuddenly[\s-]?realized\b/i,
  ]
  const matchCount = puzzlePatterns.filter(p => p.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('puzzle_session')
    return 'puzzle_session'
  }
  return null
}

/**
 * Check secret boss v22 — hidden Puzzle Vault triggers.
 * Returns array of newly awarded badge IDs.
 */
export function checkPuzzleVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  if (!hasBadge('portal_turret') && /\bcompanion[\s-]?cube\b|\baperture\b|\bglados\b|\bwheatley\b|\bcake[\s-]?is[\s-]?a[\s-]?lie\b/i.test(journalText)) {
    if (awardBadge('portal_turret')) awarded.push('portal_turret')
  }
  if (!hasBadge('the_witness_eye') && /\bthe[\s-]?witness\b|\bjungle[\s-]?puzzles\b|\bisland[\s-]?lasers\b|\blaser[\s-]?beams\b/i.test(journalText)) {
    if (awardBadge('the_witness_eye')) awarded.push('the_witness_eye')
  }
  if (!hasBadge('baba_is_you') && /\bbaba[\s-]?is[\s-]?you\b|\bkeke\b|\bwin[\s-]?condition\b|\brock[\s-]?is\b/i.test(journalText)) {
    if (awardBadge('baba_is_you')) awarded.push('baba_is_you')
  }

  return awarded
}

/**
 * Check morning_solve badge: check-in between 06:00 and 08:00 for 5 consecutive days.
 */
export function checkMorningSolve(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('morning_solve')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour < 6 || hour >= 8) return null

  try {
    const key = 'morning_solve_streak'
    const raw = localStorage.getItem(key)
    const streak = raw ? JSON.parse(raw) : { count: 0, lastDate: '' }
    const today = now.toISOString().split('T')[0]
    if (streak.lastDate === today) return null

    const yesterday = new Date(now)
    yesterday.setDate(yesterday.getDate() - 1)
    const yDate = yesterday.toISOString().split('T')[0]

    const newCount = streak.lastDate === yDate ? streak.count + 1 : 1
    localStorage.setItem(key, JSON.stringify({ count: newCount, lastDate: today }))

    if (newCount >= 5) {
      awardBadge('morning_solve')
      return 'morning_solve'
    }
  } catch { /* non-critical */ }
  return null
}


// ── v26 MAP ROOM — behavioral detection ──────────────────────────────────────

const MAP_WORDS_V26: RegExp[] = [
  /\bfog[\s-]?of[\s-]?war\b|\bfog[\s-]?lifted\b|\bclarity[\s-]?came\b/i,
  /\btreasure[\s-]?room\b|\bunexpected[\s-]?find\b|\bfound[\s-]?gold\b/i,
  /\bsecret[\s-]?passage\b|\bhidden[\s-]?door\b|\bsecret[\s-]?room\b/i,
  /\btrap\b|\bdisarmed\b|\bsaw[\s-]?it[\s-]?coming\b/i,
  /\bupdated[\s-]?my[\s-]?map\b|\bcharted\b|\bnew[\s-]?territory\b/i,
  /\blow[\s-]?hp\b|\brunning[\s-]?on[\s-]?empty\b|\bdepleted\b/i,
  /\blit[\s-]?a[\s-]?candle\b|\bshed[\s-]?light[\s-]?on\b|\billuminated\b/i,
  /\blocked[\s-]?door\b|\bnot[\s-]?ready[\s-]?yet\b|\bgated\b/i,
  /\bfound[\s-]?the[\s-]?key\b|\bkey[\s-]?insight\b|\bunlocked[\s-]?it\b/i,
  /\bfinal[\s-]?room\b|\blast[\s-]?door\b|\bendgame[\s-]?moment\b/i,
  /\brest[\s-]?point\b|\bsafe[\s-]?room\b|\brest[\s-]?and[\s-]?recharge\b/i,
  /\bfound[\s-]?the[\s-]?path\b|\bway[\s-]?forward\b|\bpath[\s-]?forward\b/i,
]

/**
 * Award map_session if 3+ Map Room (v26) words appear in one journal entry.
 */
export function checkMapSession(journalText: string): BadgeType | null {
  if (hasBadge('map_session')) return null
  const matchCount = MAP_WORDS_V26.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('map_session')
    return 'map_session'
  }
  return null
}

/**
 * Award illuminated if journal entry is 700+ words (the cartographer's log).
 */
export function checkIlluminated(journalText: string): BadgeType | null {
  if (hasBadge('illuminated')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 700) {
    awardBadge('illuminated')
    return 'illuminated'
  }
  return null
}

/**
 * Award dawn_patrol if check-in happens before 06:00 local on 2 separate days.
 */
export function checkDawnPatrol(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dawn_patrol')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour >= 6) return null

  try {
    const key = 'dawn_patrol_dates'
    const raw = localStorage.getItem(key)
    const dates: string[] = raw ? JSON.parse(raw) : []
    const today = now.toISOString().split('T')[0]
    if (!dates.includes(today)) {
      dates.push(today)
      localStorage.setItem(key, JSON.stringify(dates.slice(-30)))
    }
    if (dates.length >= 2) {
      awardBadge('dawn_patrol')
      return 'dawn_patrol'
    }
  } catch { /* non-critical */ }
  return null
}

/**
 * Check secret boss v23 — hidden Ancient Vault triggers.
 * Returns array of newly awarded badge IDs.
 */
export function checkAncientVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  if (!hasBadge('dark_souls_echo') && /\bdark[\s-]?souls\b|\byou[\s-]?died\b|\bbonfire[\s-]?lit\b|\bestus[\s-]?flask\b|\bpraise[\s-]?the[\s-]?sun\b/i.test(journalText)) {
    if (awardBadge('dark_souls_echo')) awarded.push('dark_souls_echo')
  }
  if (!hasBadge('d_n_d_roll') && /\bd[\s-]?n[\s-]?d\b|\bdungeons?[\s-]?and[\s-]?dragons?\b|\bnat[\s-]?20\b|\bnatural[\s-]?twenty\b/i.test(journalText)) {
    if (awardBadge('d_n_d_roll')) awarded.push('d_n_d_roll')
  }
  if (!hasBadge('myst_island') && /\bmyst\b|\briven\b|\batrus\b|\bd[\s-]?ni\b|\blinking[\s-]?book\b/i.test(journalText)) {
    if (awardBadge('myst_island')) awarded.push('myst_island')
  }

  return awarded
}

/**
 * Check behavioral v24 — Chrono Session (3+ v27 words in one entry).
 */
export function checkChronoSession(journalText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('chrono_session')) return null

  const chronoPatterns = [
    /\btime[\s-]?loop\b|\bstuck[\s-]?in[\s-]?a[\s-]?loop\b|\bgroundhog[\s-]?day\b|\bsame[\s-]?cycle\b/i,
    /\bparadox\b|\bcontradiction\b|\bholding[\s-]?both[\s-]?truths\b|\bcognitive[\s-]?dissonance\b/i,
    /\bparallel\b|\balternative[\s-]?version\b|\bwhat[\s-]?if[\s-]?i[\s-]?had\b|\bother[\s-]?me\b/i,
    /\bnew[\s-]?chapter\b|\brewriting\b|\bfresh[\s-]?timeline\b|\bresetting[\s-]?my\b/i,
    /\bpast[\s-]?self\b|\byounger[\s-]?self\b|\bwent[\s-]?back[\s-]?to\b|\bold[\s-]?wound\b/i,
    /\bfuture[\s-]?self\b|\bletter[\s-]?to[\s-]?future\b|\bfuture[\s-]?me\b|\becho[\s-]?from\b/i,
    /\bgrounded[\s-]?in[\s-]?now\b|\bcame[\s-]?back[\s-]?to\b|\banchored\b|\bbrought[\s-]?back\b/i,
    /\badrift\b|\blost[\s-]?track[\s-]?of[\s-]?time\b|\btime[\s-]?flew[\s-]?by\b|\blost[\s-]?sense\b/i,
    /\bslow[\s-]?down\b|\bslowed[\s-]?down\b|\btook[\s-]?it[\s-]?slow\b|\bsavored[\s-]?the\b/i,
    /\bjumped[\s-]?ahead\b|\brushed[\s-]?through\b|\bfast[\s-]?forward\b|\bskipped[\s-]?over\b/i,
    /\bturning[\s-]?point\b|\bnew[\s-]?era\b|\bhistoric[\s-]?for[\s-]?me\b|\bentered[\s-]?a[\s-]?new[\s-]?era\b/i,
    /\btime[\s-]?capsule\b|\bwrote[\s-]?to[\s-]?future\b|\bletter[\s-]?to[\s-]?future\b|\bsealed\b/i,
  ]
  const matches = chronoPatterns.filter(p => p.test(journalText)).length
  if (matches >= 3) {
    if (awardBadge('chrono_session')) return 'chrono_session'
  }
  return null
}

/**
 * Check behavioral v24 — Deep Archive (journal entry >= 600 words).
 */
export function checkDeepArchive(journalText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('deep_archive')) return null

  const wordCount = journalText.trim().split(/\s+/).filter(Boolean).length
  if (wordCount >= 600) {
    if (awardBadge('deep_archive')) return 'deep_archive'
  }
  return null
}

/**
 * Check behavioral v24 — Retrograde Check (check-in 04:00–05:00 local).
 */
export function checkRetrogradeCheck(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('retrograde_check')) return null

  const hour = new Date().getHours()
  if (hour === 4) {
    if (awardBadge('retrograde_check')) return 'retrograde_check'
  }
  return null
}

/**
 * Check secret boss v24 — hidden Time Vault triggers.
 * Returns array of newly awarded badge IDs.
 */
export function checkTimeVaultBoss(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  if (!hasBadge('wells_machine') && /\btime[\s-]?machine\b|\btime[\s-]?traveler\b|\bh\.?g\.?[\s-]?wells\b|\bwar[\s-]?of[\s-]?the[\s-]?worlds\b/i.test(journalText)) {
    if (awardBadge('wells_machine')) awarded.push('wells_machine')
  }
  if (!hasBadge('dick_time') && /\bubik\b|\bpalmer[\s-]?eldritch\b|\btime[\s-]?out[\s-]?of[\s-]?joint\b|\bflow[\s-]?my[\s-]?tears\b/i.test(journalText)) {
    if (awardBadge('dick_time')) awarded.push('dick_time')
  }
  if (!hasBadge('vonnegut_stuck') && /\bunstuck[\s-]?in[\s-]?time\b|\bbilly[\s-]?pilgrim\b|\bslaughterhouse\b|\bvonnegut\b/i.test(journalText)) {
    if (awardBadge('vonnegut_stuck')) awarded.push('vonnegut_stuck')
  }

  return awarded
}

// ── v28 DUNGEON DELVER — behavioral detection ─────────────────────────────

const DUNGEON_WORDS_V28: RegExp[] = [
  /\bcritical[\s-]?success\b|\bscored[\s-]?a[\s-]?critical\b|\bperfect[\s-]?execution\b|\brolled[\s-]?perfectly\b/i,
  /\bsaving[\s-]?throw\b|\bmade[\s-]?the[\s-]?save\b|\bresist[\s-]?the[\s-]?pull\b|\bdodged[\s-]?the[\s-]?blow\b/i,
  /\bleveled[\s-]?up\b|\bgained[\s-]?experience\b|\bnext[\s-]?level\b|\bcharacter[\s-]?growth\b/i,
  /\brolling[\s-]?the[\s-]?dice\b|\bleft[\s-]?it[\s-]?to[\s-]?chance\b|\bdice[\s-]?fall\b/i,
  /\bdark[\s-]?corridor\b|\bwinding[\s-]?path[\s-]?down\b|\bcarved[\s-]?my[\s-]?way\b|\binto[\s-]?the[\s-]?depths\b/i,
  /\blong[\s-]?arc\b|\bcharacter[\s-]?arc\b|\bstory[\s-]?arc\b|\brunning[\s-]?campaign\b/i,
  /\bwearing[\s-]?many[\s-]?hats\b|\btwo[\s-]?paths[\s-]?at[\s-]?once\b|\bhybrid[\s-]?skill\b/i,
  /\bnoticed[\s-]?something\b|\bpaying[\s-]?closer[\s-]?attention\b|\blooked[\s-]?closer\b/i,
  /\bhit[\s-]?points\b|\brunning[\s-]?on[\s-]?fumes\b|\benergy[\s-]?depleted\b|\blow[\s-]?on[\s-]?reserves\b/i,
  /\bfull[\s-]?recovery\b|\brestorative[\s-]?sleep\b|\bdeep[\s-]?sleep[\s-]?night\b|\brested[\s-]?and[\s-]?restored\b/i,
  /\bkept[\s-]?going[\s-]?despite\b|\bendured[\s-]?the\b|\bstamina[\s-]?to\b|\bsheer[\s-]?persistence\b/i,
  /\bfinal[\s-]?encounter\b|\bdecisive[\s-]?moment\b|\bmoment[\s-]?of[\s-]?truth\b|\bnow[\s-]?or[\s-]?never\b/i,
]

export function checkDungeonSession(journalText: string): BadgeType | null {
  if (hasBadge('dungeon_session')) return null
  const matchCount = DUNGEON_WORDS_V28.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('dungeon_session')
    return 'dungeon_session'
  }
  return null
}

export function checkMarathonQuest(journalText: string): BadgeType | null {
  if (hasBadge('marathon_quest')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 750) {
    awardBadge('marathon_quest')
    return 'marathon_quest'
  }
  return null
}

export function checkMidnightCampaign(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('midnight_campaign')) return null

  const hour = new Date().getHours()
  if (hour === 22) {
    if (awardBadge('midnight_campaign')) return 'midnight_campaign'
  }
  return null
}

export function checkDragonVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []

  if (!hasBadge('tolkien_dungeon') && /\bmoria\b|\bmines[\s-]?of[\s-]?moria\b|\byou[\s-]?shall[\s-]?not[\s-]?pass\b|\bbalrog\b|\bkhazad[\s-]?dum\b/i.test(journalText)) {
    if (awardBadge('tolkien_dungeon')) awarded.push('tolkien_dungeon')
  }
  if (!hasBadge('gygax_voice') && /\bgary[\s-]?gygax\b|\bpen[\s-]?and[\s-]?paper[\s-]?rpg\b|\btabletop[\s-]?rpg\b|\bdave[\s-]?arneson\b/i.test(journalText)) {
    if (awardBadge('gygax_voice')) awarded.push('gygax_voice')
  }
  if (!hasBadge('dragon_hoard') && /\bdragon[\s-]?hoard\b|\bsmaug\b|\bancient[\s-]?dragon\b|\bfirebreather\b|\bye[\s-]?olde[\s-]?dragon\b/i.test(journalText)) {
    if (awardBadge('dragon_hoard')) awarded.push('dragon_hoard')
  }

  return awarded
}

// ── v29 THE JRPG ENGINE — Behavioral checks ──────────────────────────────────

/** Award jrpg_session when 3+ v29 JRPG words appear in a single journal entry */
export function checkJrpgSession(journalText: string): BadgeType | null {
  if (hasBadge('jrpg_session')) return null
  const patterns = [
    /\boverworld\b|\bworld[\s-]?map\b/i,
    /\binn\b|\bsave[\s-]?state\b/i,
    /\bparty\b|\bmy[\s-]?companions\b/i,
    /\blimit[\s-]?break\b|\btrance[\s-]?state\b/i,
    /\bphoenix[\s-]?down\b|\bback[\s-]?from[\s-]?the[\s-]?dead\b/i,
    /\brandom[\s-]?encounter\b|\blife[\s-]?ambushed\b/i,
    /\bsummon\b|\bcalled[\s-]?upon\b/i,
    /\bside[\s-]?quest\b|\bdetour\b/i,
    /\bsave[\s-]?point\b|\bcheckpoint\b/i,
    /\bhp[\s-]?critical\b|\blow[\s-]?health\b/i,
    /\bendgame\b|\bfinal[\s-]?boss\b/i,
    /\bnew[\s-]?game[\s-]?plus\b|\bng\+\b/i,
  ]
  const hits = patterns.filter(p => p.test(journalText)).length
  if (hits >= 3) {
    if (awardBadge('jrpg_session')) return 'jrpg_session'
  }
  return null
}

/** Award overworld_return when user returns after 14+ day absence */
export function checkOverworldReturn(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('overworld_return')) return null
  try {
    const lastCheckIn = localStorage.getItem('lot_last_checkin_date')
    if (!lastCheckIn) return null
    const last = new Date(lastCheckIn)
    const now = new Date()
    const daysSince = (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
    if (daysSince >= 14) {
      if (awardBadge('overworld_return')) return 'overworld_return'
    }
  } catch { /* ignore */ }
  return null
}

/** Award jrpg_marathon when journal entry >= 600 words */
export function checkJrpgMarathon(journalText: string): BadgeType | null {
  if (hasBadge('jrpg_marathon')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 600) {
    if (awardBadge('jrpg_marathon')) return 'jrpg_marathon'
  }
  return null
}

/** Award JRPG Vault secret boss badges from journal text */
export function checkJrpgVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  if (!hasBadge('cloud_signal') && /\bfinal[\s-]?fantasy\b|\bcloud[\s-]?strife\b|\bsephiroth\b|\baerith\b|\btifa[\s-]?lockhart\b/i.test(journalText)) {
    if (awardBadge('cloud_signal')) awarded.push('cloud_signal')
  }
  if (!hasBadge('chrono_trigger_signal') && /\bchrono[\s-]?trigger\b|\bcrono\b|\bmarle\b|\blucca\b|\bmagus\b|\bfrog[\s-]?knight\b/i.test(journalText)) {
    if (awardBadge('chrono_trigger_signal')) awarded.push('chrono_trigger_signal')
  }
  if (!hasBadge('mother_signal') && /\bmother[\s-]?game\b|\bearth[\s-]?bound\b|\bness\b|\bpk[\s-]?fire\b|\bonett\b|\bgiygas\b/i.test(journalText)) {
    if (awardBadge('mother_signal')) awarded.push('mother_signal')
  }
  return awarded
}

// ── v30 THE A.I. ENGINE — Word turn detection ─────────────────────────────────

const AI_WORDS_V30: { badge: BadgeType; pattern: RegExp }[] = [
  { badge: 'neural_pattern',      pattern: /\bneural[\s-]?network\b|\bsynapse\b|\bneural[\s-]?path\b|\bbrain[\s-]?wiring\b|\bbrain[\s-]?plasticity\b|\bneuroplasticity\b/i },
  { badge: 'training_log',        pattern: /\bin[\s-]?training\b|\bpractice[\s-]?run\b|\bbuilding[\s-]?the[\s-]?habit\b|\btraining[\s-]?day\b|\btraining[\s-]?log\b/i },
  { badge: 'epoch_tracked',       pattern: /\bfull[\s-]?cycle\b|\bnew[\s-]?cycle\b|\bcycle[\s-]?ends\b|\bseason[\s-]?ends\b|\bepoch[\s-]?ends\b|\bnew[\s-]?epoch\b/i },
  { badge: 'gradient_lock',       pattern: /\bgradient\b|\bmomentum[\s-]?building\b|\bdirection[\s-]?clear\b|\bpointed[\s-]?toward\b|\bclear[\s-]?direction\b/i },
  { badge: 'inference_spark',     pattern: /\binference\b|\bdeduced\b|\bpiecing[\s-]?together\b|\bdrew[\s-]?a[\s-]?conclusion\b|\bmade[\s-]?the[\s-]?connection\b/i },
  { badge: 'attention_mode',      pattern: /\bpaying[\s-]?attention\b|\bmindful[\s-]?presence\b|\bpresent[\s-]?moment\b|\bfull[\s-]?attention\b|\battentive\b/i },
  { badge: 'embedding_signal',    pattern: /\bdeeply[\s-]?rooted\b|\banchored[\s-]?in\b|\bgrounded[\s-]?in[\s-]?the\b|\bembodied[\s-]?in\b|\bembedded[\s-]?in\b/i },
  { badge: 'fine_tuned_badge',    pattern: /\bfine[\s-]?tuned\b|\bcalibrated[\s-]?to\b|\bdialed[\s-]?in\b|\bfine[\s-]?tune\b|\badjusted[\s-]?and\b|\btuned[\s-]?to\b/i },
  { badge: 'reality_check_badge', pattern: /\breality[\s-]?check\b|\bgrounded[\s-]?check\b|\bfact[\s-]?checked\b|\bchecking[\s-]?in[\s-]?honestly\b|\bground[\s-]?truth\b/i },
  { badge: 'token_tracked',       pattern: /\bresource[\s-]?economy\b|\ballocating[\s-]?my\b|\btracking[\s-]?what[\s-]?costs\b|\benergy[\s-]?budget\b|\bspend[\s-]?wisely\b/i },
  { badge: 'prompt_found',        pattern: /\basking[\s-]?the[\s-]?right\b|\bright[\s-]?question\b|\bhow[\s-]?I[\s-]?ask\b|\bframing[\s-]?the[\s-]?question\b|\bthe[\s-]?way[\s-]?I[\s-]?ask\b/i },
  { badge: 'model_ready',         pattern: /\bsystem[\s-]?ready\b|\bloaded[\s-]?up\b|\binitialized\b|\bready[\s-]?to[\s-]?run\b|\bmodel[\s-]?is[\s-]?ready\b|\bready[\s-]?to[\s-]?go\b/i },
]

/** Run v30 A.I. Engine word turn checks on journal text. Returns newly awarded badge IDs. */
export function checkAIWordTurns(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  for (const { badge, pattern } of AI_WORDS_V30) {
    if (!hasBadge(badge) && pattern.test(journalText)) {
      if (awardBadge(badge)) awarded.push(badge)
    }
  }
  return awarded
}

/** Award ai_session when 3+ v30 A.I. words appear in a single journal entry */
export function checkAISession(journalText: string): BadgeType | null {
  if (hasBadge('ai_session')) return null
  const hits = AI_WORDS_V30.filter(({ pattern }) => pattern.test(journalText)).length
  if (hits >= 3) {
    if (awardBadge('ai_session')) return 'ai_session'
  }
  return null
}

/** Award context_window when checking in 03:00–03:14 AM local */
export function checkContextWindow(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('context_window')) return null
  const now = new Date()
  const hour = now.getHours()
  const min = now.getMinutes()
  if (hour === 3 && min <= 14) {
    if (awardBadge('context_window')) return 'context_window'
  }
  return null
}

/** Award model_marathon when journal entry >= 800 words */
export function checkModelMarathon(journalText: string): BadgeType | null {
  if (hasBadge('model_marathon')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 800) {
    if (awardBadge('model_marathon')) return 'model_marathon'
  }
  return null
}

/** Award A.I. Vault secret boss badges from journal text */
export function checkAIVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  if (!hasBadge('turing_complete') && /\bturing[\s-]?complete\b|\bturing[\s-]?machine\b|\balan[\s-]?turing\b|\balan[\s-]?m\.?[\s-]?turing\b|\bcomputational[\s-]?universality\b/i.test(journalText)) {
    if (awardBadge('turing_complete')) awarded.push('turing_complete')
  }
  if (!hasBadge('godel_found') && /\bg[oö]del\b|\bgoedel\b|\bincompleteness[\s-]?theorem\b|\bunprovable\b|\bundecidable[\s-]?proposition\b/i.test(journalText)) {
    if (awardBadge('godel_found')) awarded.push('godel_found')
  }
  if (!hasBadge('ada_found') && /\bada[\s-]?lovelace\b|\bcharles[\s-]?babbage\b|\bdifference[\s-]?engine\b|\banalytical[\s-]?engine\b|\bfirst[\s-]?programmer\b/i.test(journalText)) {
    if (awardBadge('ada_found')) awarded.push('ada_found')
  }
  return awarded
}

// ── v31 THE MYTH ENGINE — Behavioral detection ────────────────────────────────

const MYTH_WORDS_V31: RegExp[] = [
  /\barchetype\b|\barchetypal\b|\bthe[\s-]?archetype\b|\bcollective[\s-]?pattern\b/i,
  /\borigin[\s-]?story\b|\bwhere[\s-]?it[\s-]?all[\s-]?began\b|\bthe[\s-]?genesis\b|\bfounding[\s-]?moment\b/i,
  /\bsomething[\s-]?sacred\b|\bfeels[\s-]?sacred\b|\bholy[\s-]?ground\b|\bconsecrated\b|\bthis[\s-]?is[\s-]?sacred\b/i,
  /\bmy[\s-]?ritual\b|\bdaily[\s-]?ritual\b|\bthe[\s-]?ritual\b|\britualize\b|\bmorning[\s-]?ritual\b/i,
  /\bmy[\s-]?mythology\b|\bpersonal[\s-]?myth\b|\bliving[\s-]?myth\b|\bmythological\b|\bthe[\s-]?mythology\b/i,
  /\bsymbolic[\s-]?meaning\b|\bwhat[\s-]?it[\s-]?symbolizes\b|\bdeeply[\s-]?symbolic\b|\bthe[\s-]?symbolism\b/i,
  /\bthe[\s-]?collective\b|\bcollective[\s-]?unconscious\b|\bshared[\s-]?human[\s-]?experience\b|\bhuman[\s-]?story\b/i,
  /\bthe[\s-]?psyche\b|\binner[\s-]?landscape\b|\bthe[\s-]?unconscious\b|\bmy[\s-]?psyche\b/i,
  /\beternal[\s-]?return\b|\balways[\s-]?comes[\s-]?back[\s-]?around\b|\bthe[\s-]?cycle[\s-]?repeats\b/i,
  /\bsomething[\s-]?larger\b|\bbeyond[\s-]?ordinary\b|\bthe[\s-]?ineffable\b|\bsense[\s-]?of[\s-]?awe\b|\bnuminous\b/i,
  /\bmeaning[\s-]?making\b|\bmaking[\s-]?meaning\b|\bmy[\s-]?own[\s-]?mythology\b|\bnarrative[\s-]?I[\s-]?live[\s-]?by\b/i,
  /\bbeneath[\s-]?the[\s-]?surface\b|\bdeeper[\s-]?meaning\b|\bwhat[\s-]?it[\s-]?really[\s-]?means\b|\bdeeper[\s-]?layer\b/i,
]

/** Award myth_session when 3+ Myth Engine words appear in a single journal entry */
export function checkMythSession(journalText: string): BadgeType | null {
  if (hasBadge('myth_session')) return null
  const hits = MYTH_WORDS_V31.filter(p => p.test(journalText)).length
  if (hits >= 3) {
    if (awardBadge('myth_session')) return 'myth_session'
  }
  return null
}

/** Award dawn_rite when checking in 5:00–5:14 AM local */
export function checkDawnRite(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dawn_rite')) return null
  const now = new Date()
  const hour = now.getHours()
  const min = now.getMinutes()
  if (hour === 5 && min <= 14) {
    if (awardBadge('dawn_rite')) return 'dawn_rite'
  }
  return null
}

/** Award the_epic when journal entry >= 1,200 words */
export function checkTheEpic(journalText: string): BadgeType | null {
  if (hasBadge('the_epic')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 1200) {
    if (awardBadge('the_epic')) return 'the_epic'
  }
  return null
}

/** Award Mythic Vault secret boss badges from journal text */
export function checkMythVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  if (!hasBadge('jung_found') && /\bcarl[\s-]?jung\b|\bjungian\b|\bcollective[\s-]?unconscious\b|\bindividuation\b|\banima\b|\banimus\b/i.test(journalText)) {
    if (awardBadge('jung_found')) awarded.push('jung_found')
  }
  if (!hasBadge('campbell_signal') && /\bjoseph[\s-]?campbell\b|\bmonomyth\b|\bhero[\s-]?with[\s-]?a[\s-]?thousand[\s-]?faces\b|\bcomparative[\s-]?mythology\b/i.test(journalText)) {
    if (awardBadge('campbell_signal')) awarded.push('campbell_signal')
  }
  if (!hasBadge('eliade_found') && /\bmircea[\s-]?eliade\b|\bhierophany\b|\bsacred[\s-]?and[\s-]?profane\b|\baxis[\s-]?mundi\b/i.test(journalText)) {
    if (awardBadge('eliade_found')) awarded.push('eliade_found')
  }
  return awarded
}

// ── v32 THE ARCADE MASTER — Behavioral detection ──────────────────────────────

const ARCADE_WORDS_V32: RegExp[] = [
  /\bhigh[\s-]?score\b|\bpersonal[\s-]?best\b|\bnew[\s-]?record\b|\bbeat[\s-]?my[\s-]?record\b|\bbest[\s-]?i'?ve[\s-]?ever[\s-]?done\b/i,
  /\bkeep[\s-]?going\b|\bpress[\s-]?continue\b|\bcontinue[\s-]?anyway\b|\bnot[\s-]?giving[\s-]?up\b|\bhit[\s-]?continue\b/i,
  /\bplayer[\s-]?two\b|\bhad[\s-]?backup\b|\bsomeone[\s-]?had[\s-]?my[\s-]?back\b|\bnot[\s-]?alone[\s-]?today\b/i,
  /\brespawn\b|\bfresh[\s-]?start\b|\btry[\s-]?again\b|\breset[\s-]?and[\s-]?begin\b|\bnew[\s-]?game\b|\bstart[\s-]?over\b/i,
  /\blevel[\s-]?cleared\b|\bcleared[\s-]?it\b|\blevel[\s-]?complete\b|\bfinished[\s-]?the[\s-]?level\b|\bstage[\s-]?complete\b/i,
  /\bpower[\s-]?up\b|\bpowered[\s-]?up\b|\benergy[\s-]?boost\b|\bsuddenly[\s-]?energized\b|\bfelt[\s-]?the[\s-]?power\b/i,
  /\bboss[\s-]?battle\b|\bfinal[\s-]?boss\b|\bfought[\s-]?the[\s-]?boss\b|\bboss[\s-]?level\b|\bboss[\s-]?mode\b/i,
  /\bextra[\s-]?life\b|\bsecond[\s-]?chance\b|\bgiven[\s-]?another[\s-]?chance\b|\bbonus[\s-]?round\b|\bone[\s-]?more[\s-]?try\b/i,
  /\bon[\s-]?a[\s-]?roll\b|\bmy[\s-]?combo\b|\bkeeping[\s-]?the[\s-]?streak\b|\bnot[\s-]?breaking[\s-]?the[\s-]?chain\b/i,
  /\bachievement[\s-]?unlocked\b|\bunlocked[\s-]?it\b|\bi[\s-]?earned[\s-]?it\b|\bmilestone[\s-]?reached\b/i,
  /\bput[\s-]?in[\s-]?the[\s-]?work\b|\binvested[\s-]?the[\s-]?time\b|\ball[\s-]?in\b|\bcommitted[\s-]?fully\b|\bshowed[\s-]?up[\s-]?anyway\b/i,
  /\bgame[\s-]?over\b|\bchapter[\s-]?closed\b|\bmission[\s-]?complete\b|\bfinished[\s-]?the[\s-]?game\b|\bfinal[\s-]?screen\b/i,
]

/** Award arcade_session when 3+ Arcade Master words appear in a single journal entry */
export function checkArcadeSession(journalText: string): BadgeType | null {
  if (hasBadge('arcade_session')) return null
  const hits = ARCADE_WORDS_V32.filter(p => p.test(journalText)).length
  if (hits >= 3) {
    if (awardBadge('arcade_session')) return 'arcade_session'
  }
  return null
}

/** Award speed_run when 50+ words are submitted in under 90 seconds */
export function checkSpeedRun(journalText: string, elapsedMs: number): BadgeType | null {
  if (hasBadge('speed_run')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 50 && elapsedMs <= 90000) {
    if (awardBadge('speed_run')) return 'speed_run'
  }
  return null
}

/** Award midnight_continue when checking in between 23:45–23:59 local time */
export function checkMidnightContinue(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('midnight_continue')) return null
  const now = new Date()
  const hour = now.getHours()
  const min = now.getMinutes()
  if (hour === 23 && min >= 45) {
    if (awardBadge('midnight_continue')) return 'midnight_continue'
  }
  return null
}

/** Award Arcade Vault secret boss badges from journal text */
export function checkArcadeVault(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  if (!hasBadge('atari_found') && /\batari\b|\bnolan[\s-]?bushnell\b|\bcoin[\s-]?op\b|\bquarters[\s-]?to[\s-]?play\b|\barcade[\s-]?cabinet\b/i.test(journalText)) {
    if (awardBadge('atari_found')) awarded.push('atari_found')
  }
  if (!hasBadge('nintendo_signal') && /\bnintendo\b|\bshigeru[\s-]?miyamoto\b|\bsuper[\s-]?mario\b|\blegend[\s-]?of[\s-]?zelda\b|\bmetroid\b|\bfamicom\b|\bsuper[\s-]?famicom\b/i.test(journalText)) {
    if (awardBadge('nintendo_signal')) awarded.push('nintendo_signal')
  }
  if (!hasBadge('konami_code') && /\bkonami[\s-]?code\b|\bup[\s-]?up[\s-]?down[\s-]?down\b|\bleft[\s-]?right[\s-]?b[\s-]?a\b|\b30[\s-]?lives\b|\bkonami\b/i.test(journalText)) {
    if (awardBadge('konami_code')) awarded.push('konami_code')
  }
  return awarded
}

// ── Word Turn v33 — THE DREAM WEAVER ─────────────────────────────────────────

const DREAM_WEAVER_TURNS: Array<{ patterns: RegExp; badge: BadgeType }> = [
  { patterns: /\b(lucid|lucid[\s-]?dream(?:ing)?|became[\s-]?lucid|i[\s-]?was[\s-]?dreaming|realized[\s-]?i[\s-]?was[\s-]?dreaming)\b/i, badge: 'lucid_signal' },
  { patterns: /\b(dream[\s-]?journal|dream[\s-]?log|recorded[\s-]?(my[\s-]?)?dream|dream[\s-]?diary|kept[\s-]?a[\s-]?dream)\b/i, badge: 'dream_archive_badge' },
  { patterns: /\b(nightmare|night[\s-]?terror|bad[\s-]?dream|woke[\s-]?(?:up[\s-]?)?(?:from[\s-]?)?(?:a[\s-]?)?nightmare|woke[\s-]?in[\s-]?fear)\b/i, badge: 'nightmare_clear' },
  { patterns: /\b(hypnagogic|hypnopompic|half[\s-]?asleep|drifting[\s-]?off|edge[\s-]?of[\s-]?sleep|between[\s-]?wake[\s-]?and[\s-]?sleep|that[\s-]?moment[\s-]?before[\s-]?sleep)\b/i, badge: 'hypnagogic_badge' },
  { patterns: /\b(sleep[\s-]?debt|sleep[\s-]?deprived|sleep[\s-]?deprivation|didn'?t[\s-]?sleep|no[\s-]?sleep(?:[\s-]?last[\s-]?night)?|slept[\s-]?(?:so[\s-]?)?little|running[\s-]?on[\s-]?empty)\b/i, badge: 'sleep_debt_found' },
  { patterns: /\b(somnolent|drowsy|heavy[\s-]?eyes|can'?t[\s-]?(?:stay|keep[\s-]?my[\s-]?eyes?)[\s-]?awake|so[\s-]?sleepy|fighting[\s-]?sleep)\b/i, badge: 'somnolent_found' },
  { patterns: /\b(dream[\s-]?symbol|what[\s-]?(?:the[\s-]?)?dream[\s-]?meant|my[\s-]?dream[\s-]?showed|dreaming[\s-]?of|i[\s-]?dreamed[\s-]?about|the[\s-]?dream[\s-]?had)\b/i, badge: 'dream_symbol_found' },
  { patterns: /\b(astral|out[\s-]?of[\s-]?body|astral[\s-]?projection|leaving[\s-]?my[\s-]?body|astral[\s-]?travel|floated[\s-]?above|saw[\s-]?myself[\s-]?below)\b/i, badge: 'astral_found' },
  { patterns: /\b(dreamscape|dream[\s-]?world|the[\s-]?dreaming|entered[\s-]?the[\s-]?dream|dream[\s-]?realm|inside[\s-]?the[\s-]?dream|within[\s-]?the[\s-]?dream)\b/i, badge: 'dreamscape_signal' },
  { patterns: /\b(collective[\s-]?dream|shared[\s-]?dream|universal[\s-]?dream|we[\s-]?all[\s-]?dream|humanity(?:'s)?[\s-]?dream|the[\s-]?same[\s-]?dream|archetypal[\s-]?dream)\b/i, badge: 'collective_dream_found' },
  { patterns: /\b(sleep[\s-]?cycle|rem[\s-]?cycle|deep[\s-]?sleep[\s-]?stage|sleep[\s-]?science|n3[\s-]?sleep|slow[\s-]?wave[\s-]?sleep|sleep[\s-]?stages|90[\s-]?minute[\s-]?cycle)\b/i, badge: 'sleep_cycle_signal' },
  { patterns: /\b(waking[\s-]?dream|between[\s-]?worlds|liminal[\s-]?state|neither[\s-]?here[\s-]?nor[\s-]?there|half[\s-]?awake|not[\s-]?quite[\s-]?awake|the[\s-]?threshold[\s-]?between)\b/i, badge: 'waking_dream_found' },
]

/** Scan text for Dream Weaver word turn triggers */
export function detectDreamWeaverTurns(text: string): BadgeType[] {
  if (!text || text.length < 2) return []
  const awarded: BadgeType[] = []
  for (const { patterns, badge } of DREAM_WEAVER_TURNS) {
    if (!hasBadge(badge) && patterns.test(text)) {
      if (awardBadge(badge)) awarded.push(badge)
    }
  }
  return awarded
}

// ── Calendar EE v31 — THE DREAM CALENDAR ─────────────────────────────────────

/** Check Dream Calendar easter eggs based on current date */
export function checkDreamCalendarEasterEggs(): BadgeType[] {
  const awarded: BadgeType[] = []
  const now = new Date()
  const month = now.getMonth() + 1
  const day = now.getDate()

  // World Dream Day: September 25
  if (!hasBadge('world_dream_day') && month === 9 && day === 25) {
    awardBadge('world_dream_day')
    awarded.push('world_dream_day')
  }

  // Neil Gaiman birthday: November 10 (born 1960)
  if (!hasBadge('gaiman_birthday') && month === 11 && day === 10) {
    awardBadge('gaiman_birthday')
    awarded.push('gaiman_birthday')
  }

  // Sigmund Freud birthday: May 6 (born 1856)
  if (!hasBadge('freud_birthday') && month === 5 && day === 6) {
    awardBadge('freud_birthday')
    awarded.push('freud_birthday')
  }

  return awarded
}

// ── Behavioral v30 — DREAM PATTERNS ──────────────────────────────────────────

/**
 * Check Dream Logger badge: 3+ journal entries mentioning dreams in 7 days.
 * Call this when a journal entry is saved.
 */
export function checkDreamLogger(journalText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dream_logger')) return null

  const dreamPattern = /\b(dream|dreamed|dreaming|dreamt|nightmare|lucid|dreamscape|rem[\s-]?sleep|sleep[\s-]?cycle)\b/i
  if (!dreamPattern.test(journalText)) return null

  try {
    const key = 'dream_logger_dates'
    const stored = localStorage.getItem(key)
    const entries: string[] = stored ? JSON.parse(stored) : []
    const todayStr = new Date().toISOString().slice(0, 10)

    // Add today if not already logged
    if (!entries.includes(todayStr)) {
      entries.push(todayStr)
    }

    // Keep only entries in last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    const recent = entries.filter(d => d >= sevenDaysAgo)
    localStorage.setItem(key, JSON.stringify(recent))

    if (recent.length >= 3) {
      awardBadge('dream_logger')
      return 'dream_logger'
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Check Night Vision badge: check-in between 00:30–01:30 AM (deep dream hours).
 * Call this on every check-in.
 */
export function checkNightVisionBadge(): BadgeType | null {
  if (hasBadge('night_vision_badge')) return null
  const now = new Date()
  const h = now.getHours()
  const m = now.getMinutes()
  const totalMins = h * 60 + m
  // 00:30 = 30 mins, 01:30 = 90 mins
  if (totalMins >= 30 && totalMins <= 90) {
    awardBadge('night_vision_badge')
    return 'night_vision_badge'
  }
  return null
}

/**
 * Check Dawn Dreamer badge: 7+ consecutive days with check-in before 08:00 AM.
 * Call this on every check-in.
 */
export function checkDawnDreamer(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dawn_dreamer')) return null

  const now = new Date()
  if (now.getHours() >= 8) return null  // Not before 08:00

  try {
    const key = 'dawn_dreamer_log'
    const stored = localStorage.getItem(key)
    const log: string[] = stored ? JSON.parse(stored) : []
    const todayStr = now.toISOString().slice(0, 10)

    if (!log.includes(todayStr)) {
      log.push(todayStr)
      const recent = log.slice(-10)
      localStorage.setItem(key, JSON.stringify(recent))

      if (recent.length >= 7) {
        const sorted = [...recent].sort()
        let consecutive = 1
        for (let i = sorted.length - 1; i > 0; i--) {
          const diff = Math.round(
            (new Date(sorted[i]).getTime() - new Date(sorted[i - 1]).getTime())
            / (1000 * 60 * 60 * 24)
          )
          if (diff === 1) {
            consecutive++
            if (consecutive >= 7) {
              awardBadge('dawn_dreamer')
              return 'dawn_dreamer'
            }
          } else {
            break
          }
        }
      }
    }
  } catch { /* non-critical */ }

  return null
}

/** Award Dream Vault secret boss badges from journal/memory text */
export function checkDreamVault(text: string): BadgeType[] {
  const awarded: BadgeType[] = []
  if (!hasBadge('gaiman_signal') && /\bneil[\s-]?gaiman\b|\bsandman[\s-]?comic\b|\bmorpheus[\s-]?(?:dream|endless)\b|\bdream[\s-]?of[\s-]?the[\s-]?endless\b|\bthe[\s-]?dreaming[\s-]?realm\b|\bsandman'?s[\s-]?library\b/i.test(text)) {
    if (awardBadge('gaiman_signal')) awarded.push('gaiman_signal')
  }
  if (!hasBadge('lovecraft_dream') && /\blovecraft\b|\bcthulhu\b|\br['']?lyeh\b|\bthat[\s-]?is[\s-]?not[\s-]?dead\b|\bdreaming[\s-]?in[\s-]?r['']?lyeh\b|\bph'nglui\b|\bnecronom(?:icon)?\b/i.test(text)) {
    if (awardBadge('lovecraft_dream')) awarded.push('lovecraft_dream')
  }
  if (!hasBadge('castaneda_dream') && /\bcastaneda\b|\bdon[\s-]?juan\b|\bdreaming[\s-]?body\b|\bassemblage[\s-]?point\b|\bcontrolled[\s-]?dreaming\b|\bcarlos[\s-]?castaneda\b|\bthe[\s-]?art[\s-]?of[\s-]?dreaming\b/i.test(text)) {
    if (awardBadge('castaneda_dream')) awarded.push('castaneda_dream')
  }
  return awarded
}

// ── Zen Terminal v35 behavioral checks ───────────────────────────────────────

const ZEN_WORDS_V35 = [
  /\bzazen\b|\bsitting[\s-]?meditation\b|\bmeditation[\s-]?cushion\b/i,
  /\bkoan\b|\bwhat[\s-]?is[\s-]?the[\s-]?sound\b|\bmu[\s-]?answer\b/i,
  /\bbeginner'?s[\s-]?mind\b|\bshoshin\b|\bmind[\s-]?of[\s-]?a[\s-]?beginner\b/i,
  /\bimpermanence\b|\banicca\b|\bnothing[\s-]?lasts\b|\ball[\s-]?things[\s-]?pass\b/i,
  /\bens[oō]\b|\bthe[\s-]?circle\b|\bbrushstroke[\s-]?complete\b/i,
  /\bdharma\b|\bdharma[\s-]?gate\b|\bdharma[\s-]?practice\b/i,
  /\bthe[\s-]?koan[\s-]?mu\b|\bno[\s-]?thing\b|\bthe[\s-]?great[\s-]?doubt\b/i,
  /\bdojo\b|\bthe[\s-]?zendo\b|\bmeditation[\s-]?hall\b|\bpractice[\s-]?hall\b/i,
  /\bjust[\s-]?this\b|\bonly[\s-]?this\b|\bexactly[\s-]?this\b|\bnothing[\s-]?else[\s-]?needed\b/i,
  /\bno[\s-]?self\b|\banatta\b|\banatman\b|\bno[\s-]?fixed[\s-]?self\b/i,
  /\bsuchness\b|\btathata\b|\bthusness\b|\bjust[\s-]?as[\s-]?it[\s-]?is\b/i,
  /\bnirvana\b|\bparinirvana\b|\bawakening[\s-]?complete\b|\bthe[\s-]?great[\s-]?peace\b/i,
]

/**
 * Award zen_session badge if 3+ Zen Terminal (v35) words appear in one journal entry.
 */
export function checkZenSession(journalText: string): BadgeType | null {
  if (hasBadge('zen_session')) return null
  const matchCount = ZEN_WORDS_V35.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('zen_session')
    return 'zen_session'
  }
  return null
}

/**
 * Award dawn_scribe badge if journal written before 05:00 AM, 7+ times in last 30 days.
 */
export function checkDawnScribe(journalText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dawn_scribe')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour >= 5) return null

  try {
    const key = 'dawn_scribe_days'
    const today = now.toISOString().slice(0, 10)
    const stored = localStorage.getItem(key)
    const days: string[] = stored ? JSON.parse(stored) : []
    if (!days.includes(today)) {
      days.push(today)
      const thirtyAgo = new Date()
      thirtyAgo.setDate(thirtyAgo.getDate() - 30)
      const recent = days.filter(d => new Date(d) >= thirtyAgo)
      localStorage.setItem(key, JSON.stringify(recent))
      if (recent.length >= 7) {
        awardBadge('dawn_scribe')
        return 'dawn_scribe'
      }
    }
  } catch { /* non-critical */ }

  return null
}

/**
 * Award evening_audit badge if journal written 20:00–22:59 for 5 consecutive days.
 */
export function checkEveningAudit(journalText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('evening_audit')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour < 20 || hour >= 23) return null

  try {
    const key = 'evening_audit_days'
    const today = now.toISOString().slice(0, 10)
    const stored = localStorage.getItem(key)
    const days: string[] = stored ? JSON.parse(stored) : []
    if (!days.includes(today)) {
      days.push(today)
      days.sort()
      localStorage.setItem(key, JSON.stringify(days.slice(-30)))
    }
    const unique = Array.from(new Set(days)).sort()
    let consecutive = 1
    for (let i = unique.length - 1; i > 0; i--) {
      const curr = new Date(unique[i])
      const prev = new Date(unique[i - 1])
      const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24))
      if (diffDays === 1) {
        consecutive++
        if (consecutive >= 5) {
          awardBadge('evening_audit')
          return 'evening_audit'
        }
      } else {
        break
      }
    }
  } catch { /* non-critical */ }

  return null
}

/** Award Zen Vault secret boss badges from journal/memory text */
export function checkZenVault(text: string): BadgeType[] {
  const awarded: BadgeType[] = []
  if (!hasBadge('huang_po_signal') && /\bhuang[\s-]?p[ōo]\b|\bhuangbo\b|\bno[\s-]?mind\b|\bdharma[\s-]?of[\s-]?mind[\s-]?transmission\b/i.test(text)) {
    if (awardBadge('huang_po_signal')) awarded.push('huang_po_signal')
  }
  if (!hasBadge('joshu_gate_badge') && /\bjoshu\b|\bzhaozhou\b|\bwash[\s-]?your[\s-]?bowl\b|\bjoshu'?s[\s-]?dog\b|\bcase[\s-]?one\b/i.test(text)) {
    if (awardBadge('joshu_gate_badge')) awarded.push('joshu_gate_badge')
  }
  if (!hasBadge('satori_signal') && /\bsatori\b|\bkensho\b|\bsudden[\s-]?awakening\b|\bgreat[\s-]?enlightenment\b|\bthe[\s-]?veil[\s-]?lifted\b|\bbreaking[\s-]?through\b/i.test(text)) {
    if (awardBadge('satori_signal')) awarded.push('satori_signal')
  }
  return awarded
}

// ── Jazz Engine v36 — word turn + behavioral checks ───────────────────────────

const JAZZ_WORDS_V36 = [
  /\bimprovise\b|\bad[\s-]?lib\b|\bgoing[\s-]?with[\s-]?it\b|\bmake[\s-]?it[\s-]?up\b/i,
  /\bthe[\s-]?changes\b|\bchord[\s-]?changes\b|\bchanges[\s-]?happening\b/i,
  /\bwoodshed\b|\bpracticing[\s-]?alone\b|\bthe[\s-]?shed\b|\bdeep[\s-]?practice\b/i,
  /\bblow[\s-]?free\b|\bblowing[\s-]?free\b|\blet[\s-]?it[\s-]?out\b|\bjust[\s-]?blow\b/i,
  /\bcomping\b|\bcomped\b|\bbacking[\s-]?up\b|\bsupporting[\s-]?the\b/i,
  /\bjazz[\s-]?standard\b|\bthe[\s-]?standard\b|\btimeless[\s-]?song\b|\bstandards\b/i,
  /\btrading[\s-]?fours\b|\btrade[\s-]?fours\b|\byour[\s-]?turn\b|\bpass[\s-]?it[\s-]?back\b/i,
  /\bin[\s-]?the[\s-]?pocket\b|\blocked[\s-]?in\b|\bin[\s-]?the[\s-]?groove\b|\bthe[\s-]?pocket\b/i,
  /\bblue[\s-]?notes?\b|\bthe[\s-]?bend\b|\bthe[\s-]?ache\b|\bminor[\s-]?third\b/i,
  /\bthe[\s-]?session\b|\bjam[\s-]?session\b|\blate[\s-]?session\b|\bsession[\s-]?tonight\b/i,
  /\bsideman\b|\bside[\s-]?player\b|\bsupporting[\s-]?role\b|\bplaying[\s-]?support\b/i,
  /\breal[\s-]?book\b|\bthe[\s-]?real[\s-]?book\b|\bthe[\s-]?chart\b|\blead[\s-]?sheet\b|\bfake[\s-]?book\b/i,
]

const JAZZ_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\ba[\s-]?love[\s-]?supreme\b|\blove[\s-]?supreme\b|\bcoltrane[\s-]?suite\b/i, badge: 'coltrane_love' },
  { regex: /\bkind[\s-]?of[\s-]?blue\b|\bmiles[\s-]?davis\b|\bbitches[\s-]?brew\b/i, badge: 'miles_kind_of' },
  { regex: /\bthelonious[\s-]?monk\b|\bmonk'?s[\s-]?dream\b|\bround[\s-]?midnight\b/i, badge: 'monk_theorem' },
]

const JAZZ_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\bimprovise\b|\bad[\s-]?lib\b|\bgoing[\s-]?with[\s-]?it\b|\bmake[\s-]?it[\s-]?up\b/i, badge: 'improvise_badge' },
  { regex: /\bthe[\s-]?changes\b|\bchord[\s-]?changes\b|\bchanges[\s-]?happening\b/i, badge: 'the_changes' },
  { regex: /\bwoodshed\b|\bpracticing[\s-]?alone\b|\bthe[\s-]?shed\b|\bdeep[\s-]?practice\b/i, badge: 'woodshed_mode' },
  { regex: /\bblow[\s-]?free\b|\bblowing[\s-]?free\b|\blet[\s-]?it[\s-]?out\b|\bjust[\s-]?blow\b/i, badge: 'blow_session' },
  { regex: /\bcomping\b|\bcomped\b|\bbacking[\s-]?up\b|\bsupporting[\s-]?the\b/i, badge: 'comping_signal' },
  { regex: /\bjazz[\s-]?standard\b|\bthe[\s-]?standard\b|\btimeless[\s-]?song\b|\bstandards\b/i, badge: 'standards_badge' },
  { regex: /\btrading[\s-]?fours\b|\btrade[\s-]?fours\b|\byour[\s-]?turn\b|\bpass[\s-]?it[\s-]?back\b/i, badge: 'trading_fours' },
  { regex: /\bin[\s-]?the[\s-]?pocket\b|\blocked[\s-]?in\b|\bin[\s-]?the[\s-]?groove\b|\bthe[\s-]?pocket\b/i, badge: 'in_the_pocket' },
  { regex: /\bblue[\s-]?notes?\b|\bthe[\s-]?bend\b|\bthe[\s-]?ache\b|\bminor[\s-]?third\b/i, badge: 'blue_notes_badge' },
  { regex: /\bthe[\s-]?session\b|\bjam[\s-]?session\b|\blate[\s-]?session\b|\bsession[\s-]?tonight\b/i, badge: 'session_signal' },
  { regex: /\bsideman\b|\bside[\s-]?player\b|\bsupporting[\s-]?role\b|\bplaying[\s-]?support\b/i, badge: 'sideman_signal' },
  { regex: /\breal[\s-]?book\b|\bthe[\s-]?real[\s-]?book\b|\bthe[\s-]?chart\b|\blead[\s-]?sheet\b|\bfake[\s-]?book\b/i, badge: 'real_book_badge' },
]

/** Scan journal text for all 12 Jazz Engine (v36) word turns + 3 secret boss words. */
export function checkJazzWordTurns(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  for (const { regex, badge } of JAZZ_WORD_MAP) {
    if (!hasBadge(badge) && regex.test(journalText)) {
      awardBadge(badge)
      awarded.push(badge)
    }
  }
  for (const { regex, badge } of JAZZ_SECRET_WORDS) {
    if (!hasBadge(badge) && regex.test(journalText)) {
      awardBadge(badge)
      awarded.push(badge)
    }
  }
  return awarded
}

/** Award jazz_session badge if 3+ Jazz Engine (v36) words appear in one journal entry. */
export function checkJazzSession(journalText: string): BadgeType | null {
  if (hasBadge('jazz_session')) return null
  const matchCount = JAZZ_WORDS_V36.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('jazz_session')
    return 'jazz_session'
  }
  return null
}

/** Award late_set badge if user checks in 22:00–23:00 for 3+ times in 7 days. */
export function checkLateSet(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('late_set')) return null

  const now = new Date()
  const hour = now.getHours()
  if (hour < 22 || hour >= 23) return null

  try {
    const key = 'late_set_timestamps'
    const stored = localStorage.getItem(key)
    const timestamps: string[] = stored ? JSON.parse(stored) : []
    timestamps.push(now.toISOString())
    localStorage.setItem(key, JSON.stringify(timestamps.slice(-100)))
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const lateCheckins = timestamps.filter(ts => {
      const d = new Date(ts)
      return d >= sevenDaysAgo && d.getHours() >= 22 && d.getHours() < 23
    })
    if (lateCheckins.length >= 3) {
      awardBadge('late_set')
      return 'late_set'
    }
  } catch { /* non-critical */ }

  return null
}

/** Award solo_practice badge if journal 300+ words written 3+ times in one week. */
export function checkSoloPractice(journalText: string): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('solo_practice')) return null

  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount < 300) return null

  try {
    const key = 'solo_practice_dates'
    const stored = localStorage.getItem(key)
    const dates: string[] = stored ? JSON.parse(stored) : []
    const today = new Date().toISOString().split('T')[0]
    if (!dates.includes(today)) {
      dates.push(today)
      localStorage.setItem(key, JSON.stringify(dates.slice(-365)))
    }
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    const recentDates = dates.filter(d => d >= sevenDaysAgo)
    if (recentDates.length >= 3) {
      awardBadge('solo_practice')
      return 'solo_practice'
    }
  } catch { /* non-critical */ }

  return null
}

// ── Nature Signal v37 — behavioral checks ─────────────────────────────────────

const NATURE_WORDS_V37 = [
  /\bforest\b|\bwoods\b|\bwalk[\s-]?in[\s-]?the[\s-]?forest\b|\bthrough[\s-]?the[\s-]?trees\b/i,
  /\bmycelium\b|\bmycelial\b|\bfungal[\s-]?network\b|\bmushroom[\s-]?network\b/i,
  /\bwatershed\b|\briver[\s-]?basin\b|\bwaterway\b/i,
  /\bbiophilia\b|\blove[\s-]?of[\s-]?nature\b|\bnature[\s-]?connection\b/i,
  /\bdeep[\s-]?ecology\b|\becopsychology\b|\becotherapy\b/i,
  /\bforest[\s-]?bath(ing)?\b|\bshinrin[\s-]?yoku\b|\bforest[\s-]?therapy\b/i,
  /\bphenology\b|\bseasonal[\s-]?cycles\b|\bmigration[\s-]?patterns\b/i,
  /\broot[\s-]?system\b|\btap[\s-]?root\b|\bdeep[\s-]?roots\b/i,
  /\brewild(ing)?\b|\brestore[\s-]?habitat\b|\bwild[\s-]?spaces\b/i,
  /\bold[\s-]?growth\b|\bancient[\s-]?forest\b|\bthousand[\s-]?year[\s-]?tree\b/i,
  /\btopsoil\b|\bhumus\b|\bsoil[\s-]?health\b|\bliving[\s-]?soil\b/i,
  /\bemergence\b|\bemergent\b|\bself[\s-]?organizing\b|\bmurmuration\b/i,
]

/** Award nature_session badge if 3+ Nature Signal (v37) words appear in one journal entry. */
export function checkNatureSession(journalText: string): BadgeType | null {
  if (hasBadge('nature_session')) return null
  const matchCount = NATURE_WORDS_V37.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('nature_session')
    return 'nature_session'
  }
  return null
}

/** Award dawn_walker badge if journal entry is written between 05:00 and 07:00 local time. */
export function checkDawnWalker(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('dawn_walker')) return null
  const now = new Date()
  const hour = now.getHours()
  if (hour >= 5 && hour < 7) {
    awardBadge('dawn_walker')
    return 'dawn_walker'
  }
  return null
}

/** Award long_walk badge if journal entry has 400+ words. */
export function checkLongWalk(journalText: string): BadgeType | null {
  if (hasBadge('long_walk')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 400) {
    awardBadge('long_walk')
    return 'long_walk'
  }
  return null
}
// ── Body Electric v38 — behavioral checks ─────────────────────────────────────

const BODY_WORDS_V38 = [
  /\bsomatic\b|\bbody[\s-]?scan\b|\bbodily[\s-]?awareness\b|\bbody[\s-]?based[\s-]?practice\b/i,
  /\bproprioception\b|\bkinesthetic\b|\bspatial[\s-]?awareness\b|\bbody[\s-]?in[\s-]?space\b/i,
  /\bstretching?\b|\bflexibility\b|\bmobility[\s-]?work\b|\brange[\s-]?of[\s-]?motion\b/i,
  /\bbreathwork\b|\bbreathe?[\s-]?work\b|\bpranayama\b|\bbreathing[\s-]?practice\b|\bbox[\s-]?breathing\b/i,
  /\bchi\b|\bprana\b|\blife[\s-]?force\b|\bvitality\b|\bqi\b|\bki\b|\bbody[\s-]?electric\b/i,
  /\bmovement[\s-]?practice\b|\bdaily[\s-]?movement\b|\bintentional[\s-]?movement\b|\bsomatic[\s-]?movement\b/i,
  /\brest[\s-]?day\b|\bactive[\s-]?recovery\b|\brecovery[\s-]?day\b|\brest[\s-]?and[\s-]?recovery\b/i,
  /\bposture\b|\bbody[\s-]?alignment\b|\bergonomics\b|\bspinal[\s-]?alignment\b/i,
  /\bcold[\s-]?shower\b|\bcold[\s-]?plunge\b|\bice[\s-]?bath\b|\bcold[\s-]?exposure\b|\bcryotherapy\b/i,
  /\bworkout\b|\bexercise[\s-]?session\b|\btraining[\s-]?session\b|\bgym[\s-]?session\b/i,
  /\bflow[\s-]?state\b|\bin[\s-]?the[\s-]?zone\b|\bpeak[\s-]?performance\b|\boptimal[\s-]?experience\b/i,
  /\bbody[\s-]?wisdom\b|\bsomatic[\s-]?intelligence\b|\bembodied[\s-]?intelligence\b|\blisten[\s-]?to[\s-]?your[\s-]?body\b/i,
]

/** Award somatic_session badge if 3+ Body Electric (v38) words appear in one journal entry. */
export function checkSomaticSession(journalText: string): BadgeType | null {
  if (hasBadge('somatic_session')) return null
  const matchCount = BODY_WORDS_V38.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('somatic_session')
    return 'somatic_session'
  }
  return null
}

/** Award morning_mover badge if journal entry is written between 06:00 and 09:00 local time. */
export function checkMorningMover(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('morning_mover')) return null
  const now = new Date()
  const hour = now.getHours()
  if (hour >= 6 && hour < 9) {
    awardBadge('morning_mover')
    return 'morning_mover'
  }
  return null
}

/** Award long_body badge if journal entry has 500+ words. */
export function checkLongBody(journalText: string): BadgeType | null {
  if (hasBadge('long_body')) return null
  const wordCount = journalText.trim().split(/\s+/).filter(w => w.length > 0).length
  if (wordCount >= 500) {
    awardBadge('long_body')
    return 'long_body'
  }
  return null
}

// ── Dream Laboratory v39 — word turn patterns ─────────────────────────────────

export const DREAM_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\blucid[\s-]?dream(?:ing)?\b|\bi[\s-]?became[\s-]?lucid\b|\baware[\s-]?in[\s-]?the[\s-]?dream\b|\bdream[\s-]?aware(?:ness)?\b/i, badge: 'lucid_dreamer' },
  { regex: /\bhypnagogic\b|\bhypnagogia\b|\bthe[\s-]?edge[\s-]?of[\s-]?sleep\b|\bfalling[\s-]?asleep[\s-]?into\b/i, badge: 'hypnagogic_badge' },
  { regex: /\bREM\b|\brapid[\s-]?eye[\s-]?movement\b|\bdeep[\s-]?sleep[\s-]?stage\b|\bsleep[\s-]?cycle\b/i, badge: 'rem_signal' },
  { regex: /\btheta[\s-]?waves?\b|\btheta[\s-]?brainwave\b|\btheta[\s-]?state\b|\btheta[\s-]?frequency\b/i, badge: 'theta_state' },
  { regex: /\bdreamscape\b|\bdream[\s-]?world\b|\bdream[\s-]?realm\b|\bdream[\s-]?landscape\b/i, badge: 'dreamscape' },
  { regex: /\bsomnambulant\b|\bsleepwalking\b|\bhalf[\s-]?asleep\b|\bbetween[\s-]?sleep[\s-]?and[\s-]?waking\b/i, badge: 'somnambulant' },
  { regex: /\bsubconscious\b|\bthe[\s-]?subconscious\b|\bunconscious[\s-]?mind\b|\bthe[\s-]?deep[\s-]?mind\b/i, badge: 'subconscious_map' },
  { regex: /\bwaking[\s-]?vision\b|\bdream[\s-]?vision\b|\bvision[\s-]?came[\s-]?to[\s-]?me\b|\ba[\s-]?vision\b/i, badge: 'vision_window' },
  { regex: /\bdelta[\s-]?waves?\b|\bslow[\s-]?wave[\s-]?sleep\b|\bdreamless[\s-]?sleep\b|\bdeepest[\s-]?sleep\b/i, badge: 'delta_wave' },
  { regex: /\bsleep[\s-]?hygiene\b|\bsleep[\s-]?ritual\b|\bsleep[\s-]?ceremony\b|\bsleep[\s-]?protocol\b|\bwinding[\s-]?down\b/i, badge: 'sleep_ceremony' },
  { regex: /\bdream[\s-]?journal\b|\bwrite[\s-]?my[\s-]?dreams?\b|\brecorded[\s-]?my[\s-]?dream\b|\bdream[\s-]?log\b|\bdream[\s-]?notes?\b/i, badge: 'dream_journal' },
  { regex: /\bthe[\s-]?dream[\s-]?told[\s-]?me\b|\bdream[\s-]?message\b|\bnight[\s-]?oracle\b|\bmy[\s-]?dream[\s-]?showed\b|\bthe[\s-]?dream[\s-]?revealed\b/i, badge: 'night_oracle' },
]

export const DREAM_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\bcastaneda\b|\bdon[\s-]?juan\b|\bthe[\s-]?separate[\s-]?reality\b|\bdreaming[\s-]?body\b|\btensegrity\b/i, badge: 'castaneda_signal' },
  { regex: /\bborges\b|\bgarden[\s-]?of[\s-]?forking[\s-]?paths\b|\blibrary[\s-]?of[\s-]?babel\b|\blabyrinths\b/i, badge: 'borges_dream' },
  { regex: /\ble[\s-]?guin\b|\blathe[\s-]?of[\s-]?heaven\b|\bearthsea\b|\bthe[\s-]?dispossessed\b|\bursula[\s-]?k\b/i, badge: 'le_guin_dream' },
]

const DREAM_WORDS_V39 = DREAM_WORD_MAP.map(e => e.regex)

/** Scan journal text for all 12 Dream Laboratory (v39) word turns + 3 secret boss words. */
export function checkDreamWordTurns(journalText: string): BadgeType[] {
  const awarded: BadgeType[] = []
  for (const { regex, badge } of DREAM_WORD_MAP) {
    if (!hasBadge(badge) && regex.test(journalText)) {
      awardBadge(badge)
      awarded.push(badge)
    }
  }
  for (const { regex, badge } of DREAM_SECRET_WORDS) {
    if (!hasBadge(badge) && regex.test(journalText)) {
      awardBadge(badge)
      awarded.push(badge)
    }
  }
  return awarded
}

/** Award dream_session badge if 3+ Dream Laboratory (v39) words appear in one journal entry. */
export function checkDreamSession(journalText: string): BadgeType | null {
  if (hasBadge('dream_session')) return null
  const matchCount = DREAM_WORDS_V39.filter(r => r.test(journalText)).length
  if (matchCount >= 3) {
    awardBadge('dream_session')
    return 'dream_session'
  }
  return null
}

/** Award liminal_hour badge if check-in occurs between 03:00–04:00 local time. */
export function checkLiminalHourDeep(): BadgeType | null {
  if (typeof window === 'undefined') return null
  if (hasBadge('liminal_hour')) return null
  const now = new Date()
  const hour = now.getHours()
  if (hour >= 3 && hour < 4) {
    awardBadge('liminal_hour')
    return 'liminal_hour'
  }
  return null
}

/** Award long_dream badge if journal entry has 444+ characters. */
export function checkLongDream(journalText: string): BadgeType | null {
  if (hasBadge('long_dream')) return null
  if (journalText.length >= 444) {
    awardBadge('long_dream')
    return 'long_dream'
  }
  return null
}

// ── Emotion Engine v40 — word turn patterns ──────────────────────────────────

export const EMOTION_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(joy|joyful|genuine joy|real joy|i felt joy|pure joy)\b/i,          badge: 'joy_signal' },
  { regex: /\b(grief|grieving|grief wave|holding grief|grief arose)\b/i,           badge: 'grief_held' },
  { regex: /\b(anger|angry|i feel anger|anger is information|naming anger)\b/i,    badge: 'anger_named' },
  { regex: /\b(awe[\s\-]struck|sense of awe|awe and wonder|overwhelming beauty|(?<!\w)awe(?!\w))/i, badge: 'awe_found' },
  { regex: /\b(wonder|wondering|sense of wonder|full of wonder|wondrous)\b/i,      badge: 'wonder_state' },
  { regex: /\b(compassion|self[\s\-]compassion|compassionate|compassion for)\b/i,  badge: 'compassion_field' },
  { regex: /\b(longing|i long for|deep longing|nostalgic|longing for)\b/i,         badge: 'longing_signal' },
  { regex: /\b(shame|shame spiral|naming shame|shame came up|feeling ashamed)\b/i, badge: 'shame_named' },
  { regex: /\b(fear|afraid|i am afraid|fear surfaced|fear showed)\b/i,             badge: 'fear_surfaced' },
  { regex: /\b(emotional regulation|affect|emotional landscape|naming emotion)\b/i,badge: 'affect_map' },
  { regex: /\b(tenderness|tender|i felt tender|tenderness toward|tender feeling)\b/i, badge: 'tenderness_found' },
  { regex: /\b(wonder engine|emotion engine|full spectrum|all feelings)\b/i,       badge: 'wonder_engine' },
]

export const EMOTION_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(bren[eé] brown|shame resilience|daring greatly|vulnerability is not weakness)\b/i, badge: 'brene_signal' },
  { regex: /\b(william james|james[\s\-]lange|what is an emotion|bodily feeling is emotion)\b/i,  badge: 'james_affect' },
  { regex: /\b(plutchik|wheel of emotions|dyads|ecstasy|grief terror rage)\b/i,                    badge: 'plutchik_wheel' },
]

const EMOTION_WORDS_V40 = EMOTION_WORD_MAP.map(e => e.regex)

/** Check all Emotion Engine (v40) word turns and secret boss words. */
export function checkEmotionEngine(journalText: string): BadgeType[] {
  const found: BadgeType[] = []
  for (const { regex, badge } of EMOTION_WORD_MAP) {
    if (regex.test(journalText)) found.push(badge)
  }
  for (const { regex, badge } of EMOTION_SECRET_WORDS) {
    if (regex.test(journalText)) found.push(badge)
  }
  return found
}

/** Award emotion_session badge if 3+ Emotion Engine words appear in one entry. */
export function checkEmotionSession(journalText: string): BadgeType | null {
  if (hasBadge('emotion_session')) return null
  const hits = EMOTION_WORDS_V40.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('emotion_session')
    return 'emotion_session'
  }
  return null
}

/** Award long_feeling badge if journal entry has 333+ characters. */
export function checkLongFeeling(journalText: string): BadgeType | null {
  if (hasBadge('long_feeling')) return null
  if (journalText.length >= 333) {
    awardBadge('long_feeling')
    return 'long_feeling'
  }
  return null
}

/** Award dawn_feeling badge if check-in is between 05:00 and 06:00 local. */
export function checkDawnFeeling(): BadgeType | null {
  if (hasBadge('dawn_feeling')) return null
  const h = new Date().getHours()
  if (h === 5) {
    awardBadge('dawn_feeling')
    return 'dawn_feeling'
  }
  return null
}

// ── Philosophy Terminal v41 — word turn patterns ──────────────────────────

export const PHILOSOPHY_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(logos|the logic|pure reason|the rational principle)\b/i,                       badge: 'logos_found' },
  { regex: /\b(socratic|socrates|question everything|the examined life)\b/i,                   badge: 'socratic_q' },
  { regex: /\b(nihilism|nihilist|nothing matters|meaninglessness)\b/i,                         badge: 'nihil_signal' },
  { regex: /\b(eternal return|eternal recurrence|amor fati|this again)\b/i,                    badge: 'eternal_return' },
  { regex: /\b(allegory of the cave|shadow on the wall|plato[''']s cave|prisoners of perception)\b/i, badge: 'cave_light' },
  { regex: /\b(cogito|i think therefore|descartes|methodical doubt)\b/i,                       badge: 'cogito_found' },
  { regex: /\b(thesis antithesis|dialectic|synthesis|hegel|dialectical)\b/i,                   badge: 'dialectic_move' },
  { regex: /\b(ubermensch|overman|will to power|zarathustra)\b/i,                             badge: 'overman_path' },
  { regex: /\b(aporia|the question remains|irreducible question|no answer)\b/i,                badge: 'aporia_signal' },
  { regex: /\b(eudaimonia|flourishing|virtue ethics|arete|the good life)\b/i,                  badge: 'virtue_found' },
  { regex: /\b(categorical imperative|act as if universal law|(?<!\w)kant(?!\w))\b/i,          badge: 'imperative_hit' },
  { regex: /\b(the unexamined life|philosophy terminal|love of wisdom|philia sophia)\b/i,      badge: 'philosophy_terminal' },
]

export const PHILOSOPHY_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(hemlock|unexamined life is not worth|socrates died)\b/i,                        badge: 'socrates_key' },
  { regex: /\b(god is dead|will to power|eternal recurrence|nietzsche writes)\b/i,             badge: 'nietzsche_vault' },
  { regex: /\b(categorical imperative|act only according to that maxim|kant believed|the moral law)\b/i, badge: 'kantian_law' },
]

const PHILOSOPHY_WORDS_V41 = PHILOSOPHY_WORD_MAP.map(e => e.regex)

/** Check all Philosophy Terminal (v41) word turns and secret boss words. */
export function checkPhilosophyEngine(journalText: string): BadgeType[] {
  const found: BadgeType[] = []
  for (const { regex, badge } of PHILOSOPHY_WORD_MAP) {
    if (regex.test(journalText)) found.push(badge)
  }
  for (const { regex, badge } of PHILOSOPHY_SECRET_WORDS) {
    if (regex.test(journalText)) found.push(badge)
  }
  return found
}

/** Award philosophy_session badge if 3+ Philosophy Terminal words appear in one entry. */
export function checkPhilosophySession(journalText: string): BadgeType | null {
  if (hasBadge('philosophy_session')) return null
  const hits = PHILOSOPHY_WORDS_V41.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('philosophy_session')
    return 'philosophy_session'
  }
  return null
}

/** Award long_inquiry badge if journal entry has 777+ characters. */
export function checkLongInquiry(journalText: string): BadgeType | null {
  if (hasBadge('long_inquiry')) return null
  if (journalText.length >= 777) {
    awardBadge('long_inquiry')
    return 'long_inquiry'
  }
  return null
}

/** Award midnight_question badge if check-in is between 23:00 and 23:59 local. */
export function checkMidnightQuestion(): BadgeType | null {
  if (hasBadge('midnight_question')) return null
  const h = new Date().getHours()
  if (h === 23) {
    awardBadge('midnight_question')
    return 'midnight_question'
  }
  return null
}

// ── Badge Engine v42 — THE QUANTUM TERMINAL ──────────────────────────────────

const QUANTUM_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(qubit|quantum bit|superposition|quantum register)\b/i,                           badge: 'qubit_found' },
  { regex: /\b(entanglement|quantum entanglement|spooky action at a distance)\b/i,              badge: 'entangle_signal' },
  { regex: /\b(schr[oö]dinger|the cat|both dead and alive)\b/i,                               badge: 'schrodinger_state' },
  { regex: /\b(wave function|wave collapse|measurement problem|act of observation)\b/i,         badge: 'wave_collapse' },
  { regex: /\b(heisenberg|uncertainty principle|position and momentum)\b/i,                     badge: 'heisenberg_bound' },
  { regex: /\b(quantum tunnel(ing)?|barrier penetration|impossible pass)\b/i,                   badge: 'tunnel_through' },
  { regex: /\b(planck constant|h-bar|planck scale|quantum of action)\b/i,                      badge: 'planck_found' },
  { regex: /\b(decoherence|quantum noise|coherence lost|entanglement lost)\b/i,                 badge: 'decohere_signal' },
  { regex: /\b(eigenstate|eigenvalue|state vector|basis state|eigenvector)\b/i,                 badge: 'eigenstate_lock' },
  { regex: /\b(many worlds|parallel universe|branching timeline|every possibility)\b/i,         badge: 'many_worlds' },
  { regex: /\b(zero point energy|quantum vacuum|vacuum fluctuation|ground state)\b/i,           badge: 'zero_point' },
  { regex: /\b(quantum leap|quantum jump|discontinuous|wave collapsed|state transition)\b/i,    badge: 'wavefunction_leap' },
]

const QUANTUM_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(observer changes|does observation collapse|measurement problem)\b/i,             badge: 'observer_key' },
  { regex: /\b(Hugh Everett|many worlds interpretation|branching reality)\b/i,                  badge: 'everett_vault' },
  { regex: /\b(God does not play dice|Einstein disbelieved|hidden variables|spooky action)\b/i, badge: 'quantum_god' },
]

const QUANTUM_WORDS_V42 = QUANTUM_WORD_MAP.map(e => e.regex)

/** Check all Quantum Terminal (v42) word turns and secret boss words. */
export function checkQuantumEngine(journalText: string): BadgeType[] {
  const found: BadgeType[] = []
  for (const { regex, badge } of QUANTUM_WORD_MAP) {
    if (regex.test(journalText)) found.push(badge)
  }
  for (const { regex, badge } of QUANTUM_SECRET_WORDS) {
    if (regex.test(journalText)) found.push(badge)
  }
  return found
}

/** Award phys_session badge if 3+ Quantum Terminal words appear in one entry. */
export function checkPhysSession(journalText: string): BadgeType | null {
  if (hasBadge('phys_session')) return null
  const hits = QUANTUM_WORDS_V42.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('phys_session')
    return 'phys_session'
  }
  return null
}

// ── Badge Engine v43 — THE CYBERPUNK NET ─────────────────────────────────────

const CYBER_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(jack in|jacking in|connect to the net|plug in|go online)\b/i,                   badge: 'jack_in' },
  { regex: /\b(chrome|cyberware|implant|neural interface|enhanced)\b/i,                         badge: 'chrome_nerve' },
  { regex: /\b(netrunner|decker|hacker|ice breaker|the matrix run)\b/i,                        badge: 'netrunner_path' },
  { regex: /\b(black ice|intrusion countermeasures|firewall|security grid)\b/i,                  badge: 'ice_wall' },
  { regex: /\b(meatspace|the meat|the flesh|real world|analog)\b/i,                             badge: 'meat_space' },
  { regex: /\b(construct|AI copy|digital ghost|consciousness upload|digital self)\b/i,           badge: 'construct_self' },
  { regex: /\b(megacorp|the zaibatsu|the system|getting out|corporate escape)\b/i,               badge: 'corp_escape' },
  { regex: /\b(the sprawl|endless city|night city|neon jungle)\b/i,                             badge: 'sprawl_night' },
  { regex: /\b(data stream|information rain|scrolling code|cascade of data|the net floods)\b/i, badge: 'data_rain' },
  { regex: /\b(residual self image|still dreaming|who is real|digital ghost)\b/i,               badge: 'ghost_line' },
  { regex: /\b(street samurai|edgerunner|mercenary|hired gun|living on the edge)\b/i,           badge: 'street_edge' },
  { regex: /\b(flatline|cortex bomb|the end of the line|near flatline|avoid the flat)\b/i,     badge: 'flatline_avoid' },
]

const CYBER_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(Wintermute|Neuromancer|the AI beyond the wall|no more ice)\b/i,                  badge: 'wintermute_key' },
  { regex: /\b(snow crash|metaverse|avatar|Hiro Protagonist|nam-shub)\b/i,                      badge: 'snow_crash_key' },
  { regex: /\b(ghost in the shell|Section 9|major Kusanagi|where does the ghost go)\b/i,       badge: 'ghost_in_shell' },
]

const CYBER_WORDS_V43 = CYBER_WORD_MAP.map(e => e.regex)

/** Check all Cyberpunk Net (v43) word turns and secret boss words. */
export function checkCyberEngine(journalText: string): BadgeType[] {
  const found: BadgeType[] = []
  for (const { regex, badge } of CYBER_WORD_MAP) {
    if (regex.test(journalText)) found.push(badge)
  }
  for (const { regex, badge } of CYBER_SECRET_WORDS) {
    if (regex.test(journalText)) found.push(badge)
  }
  return found
}

/** Award cyber_session badge if 3+ Cyberpunk Net words appear in one entry. */
export function checkCyberSession(journalText: string): BadgeType | null {
  if (hasBadge('cyber_session')) return null
  const hits = CYBER_WORDS_V43.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('cyber_session')
    return 'cyber_session'
  }
  return null
}

// ── Badge Engine v44 — THE TAROT ENGINE ──────────────────────────────────

const TAROT_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(the fool|fool's|leap of faith|beginner's mind|starting over|new beginning)\b/i,       badge: 'fool_path' },
  { regex: /\b(the hermit|solitude|going within|inner lamp|retreat into self|hermit mode)\b/i,        badge: 'hermit_light' },
  { regex: /\b(the tower|tower moment|tower card|everything fell apart|it all came down|breakdown)\b/i, badge: 'tower_break' },
  { regex: /\b(the star|hope returns|star card|renewal after dark|light after dark|hopeful)\b/i,      badge: 'star_signal' },
  { regex: /\b(strength card|inner strength|courage and compassion|lion and maiden|gentle power)\b/i, badge: 'strength_arc' },
  { regex: /\b(wheel of fortune|wheel turns|cycles of life|what goes around|change is coming)\b/i,    badge: 'wheel_turn' },
  { regex: /\b(judgment card|day of reckoning|final assessment|calling myself out|higher calling)\b/i, badge: 'judgment_call' },
  { regex: /\b(the world card|full circle|I am complete|world complete|completion)\b/i,               badge: 'world_complete' },
  { regex: /\b(the empress|empress energy|abundant|in bloom|nurtured by|full capacity)\b/i,           badge: 'empress_field' },
  { regex: /\b(the chariot|willpower|drive forward|conflicting forces|disciplined push|chariot energy)\b/i, badge: 'chariot_will' },
  { regex: /\b(the moon card|shadow work|fears rising|facing my shadow|unconscious|night crossing)\b/i, badge: 'moon_shadow' },
  { regex: /\b(high priestess|intuition guide|inner knowing|trust my gut|between worlds|priestess path)\b/i, badge: 'high_priest_path' },
]

const TAROT_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(the fool's journey|walking off the cliff|trust the fall|beginning the major arcana)\b/i, badge: 'fool_leap' },
  { regex: /\b(twenty.one|the final card|XXI|world is the final major arcana|the world upright)\b/i,    badge: 'world_key' },
  { regex: /\b(great arcana|all 22|the major arcana complete|walked the whole path|every card has turned)\b/i, badge: 'arcana_god' },
]

const TAROT_WORDS_V44 = TAROT_WORD_MAP.map(e => e.regex)

/** Check all Tarot Engine (v44) word turns. */
export function checkTarotEngine(journalText: string): BadgeType[] {
  const found: BadgeType[] = []
  for (const { regex, badge } of TAROT_WORD_MAP) {
    if (regex.test(journalText)) found.push(badge)
  }
  return found
}

/** Check Tarot Engine (v44) secret boss words. */
export function checkTarotSecrets(journalText: string): BadgeType[] {
  const found: BadgeType[] = []
  for (const { regex, badge } of TAROT_SECRET_WORDS) {
    if (regex.test(journalText)) found.push(badge)
  }
  return found
}

/** Award tarot_session badge if 3+ Tarot Engine words appear in one entry. */
export function checkTarotSession(journalText: string): BadgeType | null {
  if (hasBadge('tarot_session')) return null
  const hits = TAROT_WORDS_V44.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('tarot_session')
    return 'tarot_session'
  }
  return null
}

// ── Badge Engine v45 — THE LABORATORY ──────────────────────────────────

const LAB_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(lab notes?|lab notebook|field notes|write it down|log it|logged it)\b/i, badge: 'lab_note' },
  { regex: /\b(hypothesis|hypothes[iz]e|my theory|i predict|what if i|if i .{1,30} then)\b/i, badge: 'hypothesis_form' },
  { regex: /\b(variables?|one change|isolate[ds]?|tweak(ed|ing)?|adjusting)\b/i, badge: 'variable_set' },
  { regex: /\b(control group|baseline|normal day|default state|business as usual)\b/i, badge: 'control_group' },
  { regex: /\b(iterat(e|ed|ing|ion)|try again|version two|next attempt|second attempt)\b/i, badge: 'iterate_found' },
  { regex: /\b(results are in|the results|findings|the data says|outcome was)\b/i, badge: 'result_field' },
  { regex: /\b(observation|observed|i notice[d]?|watching myself|noticing)\b/i, badge: 'observation_log' },
  { regex: /\b(blind test|double.blind|no expectations|without bias|unbiased)\b/i, badge: 'blind_test' },
  { regex: /\b(data points?|sample size|measurement|tracked it|metrics)\b/i, badge: 'data_point' },
  { regex: /\b(eureka|breakthrough|aha moment|it clicked|finally understand)\b/i, badge: 'eureka_signal' },
  { regex: /\b(peer review|second opinion|asked a friend|got feedback|reality check)\b/i, badge: 'peer_reviewed' },
  { regex: /\b(null result|didn'?t work|failed experiment|negative result|back to the drawing board)\b/i, badge: 'null_result' },
]

const LAB_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(archimedes|displaced water|bathtub insight|give me a lever)\b/i, badge: 'eureka_bath' },
  { regex: /\b(schr[oö]dinger|superposition|both alive and dead|observer effect|wave function)\b/i, badge: 'schrodinger_box' },
  { regex: /\b(periodic table|element 118|oganesson|the table is complete|every element)\b/i, badge: 'periodic_key' },
]

const LAB_WORDS_V45 = LAB_WORD_MAP.map(e => e.regex)

/** Check all Laboratory (v45) word turns. */
export function checkLabEngine(journalText: string): BadgeType[] {
  return LAB_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Laboratory (v45) secret boss words. */
export function checkLabSecrets(journalText: string): BadgeType[] {
  return LAB_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award lab_session badge if 3+ Laboratory words appear in one entry. */
export function checkLabSession(journalText: string): BadgeType | null {
  if (hasBadge('lab_session')) return null
  const hits = LAB_WORDS_V45.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('lab_session')
    return 'lab_session'
  }
  return null
}

/** Award pi_minute badge on a 3:14 check-in (AM or PM). */
export function checkPiMinute(now: Date = new Date()): BadgeType | null {
  if (hasBadge('pi_minute')) return null
  const h = now.getHours() % 12, m = now.getMinutes()
  if (h === 3 && m === 14) {
    awardBadge('pi_minute')
    return 'pi_minute'
  }
  return null
}

// ── Engine wire-up (v39 → v45) ───────────────────────────────────────────────
// The engines below return matches (or award internally) but were never invoked
// from the journal/memory runners, so their badges could not be earned.

/** Run all v39–v45 word-turn engines + session checks; award any not yet owned. */
export function runEngineWordTurns(text: string): BadgeType[] {
  if (!text || text.length < 2) return []
  const awarded: BadgeType[] = []
  const award = (badges: BadgeType[]) => {
    for (const badge of badges) {
      if (!hasBadge(badge) && awardBadge(badge)) awarded.push(badge)
    }
  }
  award(checkDreamWordTurns(text))
  award(checkEmotionEngine(text))
  award(checkPhilosophyEngine(text))
  award(checkQuantumEngine(text))
  award(checkCyberEngine(text))
  award(checkTarotEngine(text))
  award(checkTarotSecrets(text))
  award(checkLabEngine(text))
  award(checkLabSecrets(text))
  award(checkObservatoryEngine(text))
  award(checkObservatorySecrets(text))
  award(checkSolsticeEngine(text))
  award(checkSolsticeSecrets(text))
  award(checkSolsticeProgress())
  award(checkLastSaveEngine(text))
  award(checkLastSaveSecrets(text))
  award(checkLastSaveProgress())
  award(checkArenaEngine(text))
  award(checkArenaSecrets(text))
  award(checkArenaProgress())
  award(checkDojoEngine(text))
  award(checkDojoSecrets(text))
  award(checkDojoProgress())
  award(checkGreenhouseEngine(text))
  award(checkGreenhouseSecrets(text))
  award(checkGreenhouseProgress())
  award(checkStarportEngine(text))
  award(checkStarportSecrets(text))
  award(checkStarportProgress())
  award(checkObservatoryProgress())
  for (const session of [checkDreamSession, checkEmotionSession, checkPhilosophySession,
    checkPhysSession, checkCyberSession, checkTarotSession, checkLabSession, checkObservatorySession, checkSolsticeSession, checkLastSaveSession, checkArenaSession, checkDojoSession, checkGreenhouseSession, checkStarportSession]) {
    const b = session(text)
    if (b) awarded.push(b)
  }
  return awarded
}

// ── Badge Engine v46 — THE OBSERVATORY ─────────────────────────────────

const OBS_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(star.?gaz(e|ed|ing)|look(ed|ing)? up at|night sky|stars tonight|under the stars)\b/i, badge: 'star_gaze' },
  { regex: /\b(telescopes?|zoom(ed|ing)? out|long view|big picture|aim high)\b/i, badge: 'telescope_aim' },
  { regex: /\b(orbit(s|ed|ing)?|my routine|circling|in orbit)\b/i, badge: 'orbit_locked' },
  { regex: /\b(eclipse|totality|shadow passed|dark moment|sun came back)\b/i, badge: 'eclipse_pass' },
  { regex: /\b(nebula|nursery of stars|brain fog|foggy|something is forming|something forming)\b/i, badge: 'nebula_cloud' },
  { regex: /\b(light.?years?|far away|long time ago|old light|ancient light)\b/i, badge: 'light_year' },
  { regex: /\b(waxing|waning|full moon|new moon|moon phase)\b/i, badge: 'moon_phase' },
  { regex: /\b(zenith|highest point|top of the arc|at my best|at my peak)\b/i, badge: 'zenith_reach' },
  { regex: /\b(comets?|once in a lifetime|rare visitor|shooting star|make a wish)\b/i, badge: 'comet_pass' },
  { regex: /\b(supernova|stardust|burned so bright|burned bright|collapsed and bloomed|born of fire)\b/i, badge: 'supernova_burst' },
  { regex: /\b(dark matter|invisible force|what holds me together|hidden mass)\b/i, badge: 'dark_matter' },
  { regex: /\b(radio telescope|anyone out there|listening for|\bseti\b|signal from)\b/i, badge: 'signal_received' },
]

const OBS_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(pale blue dot|mote of dust|suspended in a sunbeam|carl sagan|billions and billions)\b/i, badge: 'pale_blue_dot' },
  { regex: /\b(golden record|voyager|message to the stars|sounds of earth|interstellar)\b/i, badge: 'golden_record' },
  { regex: /\b(event horizon|black hole|singularity|point of no return|spaghettification)\b/i, badge: 'event_horizon' },
]

const OBS_WORDS_V46 = OBS_WORD_MAP.map(e => e.regex)


/** Check all Observatory (v46) word turns. */
export function checkObservatoryEngine(journalText: string): BadgeType[] {
  return OBS_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Observatory (v46) secret boss words. */
export function checkObservatorySecrets(journalText: string): BadgeType[] {
  return OBS_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award observatory_session if 3+ Observatory words appear in one entry. */
export function checkObservatorySession(journalText: string): BadgeType | null {
  if (hasBadge('observatory_session')) return null
  const hits = OBS_WORDS_V46.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('observatory_session')
    return 'observatory_session'
  }
  return null
}

/** Award eagle_landed on an 8:17 check-in (AM or PM). */
export function checkEagleLanded(now: Date = new Date()): BadgeType | null {
  if (hasBadge('eagle_landed')) return null
  if (now.getHours() % 12 === 8 && now.getMinutes() === 17) {
    awardBadge('eagle_landed')
    return 'eagle_landed'
  }
  return null
}

/** Calendar EE v44 — Galileo (Feb 15), Sagan (Nov 9), Hubble (Nov 20). */
export function checkObservatoryCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['galileo_day', 2, 15], ['sagan_day', 11, 9], ['hubble_day', 11, 20],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

// ── Observatory progress ledger (device-local; streak + age are per browser) ──
const OBS_DAYS_KEY = 'lot_obs_checkin_days'
const OBS_FIRST_KEY = 'lot_obs_first_seen'
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** Record today's check-in; returns { streak, ageDays } computed from the local ledger. */
export function recordObservatoryCheckIn(now: Date = new Date()): { streak: number; ageDays: number } {
  if (typeof window === 'undefined') return { streak: 0, ageDays: 0 }
  try {
    const days = new Set<string>(JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]'))
    days.add(dayKey(now))
    const trimmed = Array.from(days).sort().slice(-400)
    localStorage.setItem(OBS_DAYS_KEY, JSON.stringify(trimmed))
    let first = localStorage.getItem(OBS_FIRST_KEY)
    if (!first) { first = now.toISOString(); localStorage.setItem(OBS_FIRST_KEY, first) }
    let streak = 0
    const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    while (days.has(dayKey(cur))) { streak++; cur.setDate(cur.getDate() - 1) }
    const ageDays = Math.floor((now.getTime() - new Date(first).getTime()) / 86400000)
    return { streak, ageDays }
  } catch {
    return { streak: 0, ageDays: 0 }
  }
}

const OBS_WORD_IDS: BadgeType[] = [

  'star_gaze', 'telescope_aim', 'orbit_locked', 'eclipse_pass', 'nebula_cloud', 'light_year', 'moon_phase', 'zenith_reach', 'comet_pass', 'supernova_burst', 'dark_matter', 'signal_received'
]
const OBS_CAL_IDS: BadgeType[] = ['galileo_day', 'sagan_day', 'hubble_day']

/**
 * Award Observatory streak / age masteries and the v46 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkObservatoryProgress(
  progress: { streak?: number; ageDays?: number; journalEntries?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, ageDays = 0, journalEntries = 0 } = progress
  if (streak >= 30) give('lunar_month')
  if (streak >= 88) give('mercury_orbit')
  if (ageDays >= 225) give('venus_year')
  if (ageDays >= 1826) give('halley_return')
  const owned = OBS_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('observatory_entry')
  if (owned >= 10) give('observatory_class')
  if (owned >= 12) give('observatory_complete')
  if (hasBadge('observatory_complete') && OBS_CAL_IDS.every(b => hasBadge(b))) give('cosmic_survey_arc')
  if (hasBadge('observatory_complete') && hasBadge('observatory_session') && journalEntries >= 600) give('observatory_opus')
  return out
}

/** Check-in hook: calendar + eagle_landed + ledger-driven progress. */
export function runObservatoryCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkObservatoryCalendar()]
  const eagle = checkEagleLanded()
  if (eagle) out.push(eagle)
  const p = recordObservatoryCheckIn()
  out.push(...checkObservatoryProgress(p))
  const pi = checkPiMinute()
  if (pi) out.push(pi)
  return out
}

// ── Badge Engine v47 — THE SOLSTICE ─────────────────────────────────────

const SOL_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(longest night|winter solstice|shortest day|darkest day|midwinter)\b/i, badge: 'longest_night' },
  { regex: /\b(candles?|candle.?light|small flame|pilot light)\b/i, badge: 'candle_lit' },
  { regex: /\b(hearth|fireplace|by the fire|wood stove|warm room)\b/i, badge: 'hearth_warm' },
  { regex: /\b(hibernat(e|es|ed|ing|ion)|winter mode|going dormant)\b/i, badge: 'hibernate_mode' },
  { regex: /\b(frost(ed|y)?|ice crystals|frozen window)\b/i, badge: 'frost_bloom' },
  { regex: /\b(snow day|snowed in|snowfall|snow globe|white blanket)\b/i, badge: 'snow_day' },
  { regex: /\b(hot tea|steeping|cocoa|steaming mug|hot chocolate)\b/i, badge: 'cocoa_steam' },
  { regex: /\b(evergreens?|pine tree|still green|holds? through winter|fir tree)\b/i, badge: 'evergreen_hold' },
  { regex: /\b(\byule(tide)?\b|solstice feast|midwinter feast|wassail)\b/i, badge: 'yule_log' },
  { regex: /\b(lanterns?|lamp.?light|streetlight|porch light|string lights)\b/i, badge: 'lantern_walk' },
  { regex: /\b(sun returns|days (are )?getting longer|returning light|lengthening days|turning point)\b/i, badge: 'sun_return' },
  { regex: /\b(seeds? sleeping|under the snow|dormant seeds?|waiting for spring|underground)\b/i, badge: 'seed_sleep' },
]

const SOL_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(stonehenge|newgrange|megaliths?|standing stones|sunrise through the passage)\b/i, badge: 'stonehenge_align' },
  { regex: /\b(auroras?|northern lights|borealis|green sky|curtain of light)\b/i, badge: 'aurora_veil' },
  { regex: /\b(midnight sun|polar night|arctic circle|polar day|never sets)\b/i, badge: 'midnight_sun' },
]

const SOL_WORDS_V47 = SOL_WORD_MAP.map(e => e.regex)


/** Check all Solstice (v47) word turns. */
export function checkSolsticeEngine(journalText: string): BadgeType[] {
  return SOL_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Solstice (v47) secret boss words. */
export function checkSolsticeSecrets(journalText: string): BadgeType[] {
  return SOL_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award solstice_session if 3+ Solstice words appear in one entry. */
export function checkSolsticeSession(journalText: string): BadgeType | null {
  if (hasBadge('solstice_session')) return null
  const hits = SOL_WORDS_V47.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('solstice_session')
    return 'solstice_session'
  }
  return null
}

/** Award candle_hour on a 4:32 PM check-in (winter sunset). */
export function checkCandleHour(now: Date = new Date()): BadgeType | null {
  if (hasBadge('candle_hour')) return null
  if (now.getHours() === 16 && now.getMinutes() === 32) {
    awardBadge('candle_hour')
    return 'candle_hour'
  }
  return null
}

/** Calendar EE v45 — Winter Solstice (Dec 21), Summer Solstice (Jun 21), Kepler (Dec 27). */
export function checkSolsticeCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['winter_solstice', 12, 21], ['summer_solstice', 6, 21], ['kepler_day', 12, 27],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

const SOL_LAST_KEY = 'lot_sol_last_checkin'

/** Days since the previous check-in (0 on first run / same day). Device-local. */
export function recordSolsticeGap(now: Date = new Date()): number {
  if (typeof window === 'undefined') return 0
  try {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
    const prevRaw = localStorage.getItem(SOL_LAST_KEY)
    localStorage.setItem(SOL_LAST_KEY, String(today))
    if (!prevRaw) return 0
    const prev = Number(prevRaw)
    return Number.isFinite(prev) ? Math.max(0, Math.round((today - prev) / 86400000)) : 0
  } catch {
    return 0
  }
}

const SOL_WORD_IDS: BadgeType[] = [

  'longest_night', 'candle_lit', 'hearth_warm', 'hibernate_mode', 'frost_bloom', 'snow_day', 'cocoa_steam', 'evergreen_hold', 'yule_log', 'lantern_walk', 'sun_return', 'seed_sleep'
]
const SOL_CAL_IDS: BadgeType[] = ['winter_solstice', 'summer_solstice', 'kepler_day']

/**
 * Award Solstice streak / age masteries, the thaw return and the v47 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkSolsticeProgress(
  progress: { streak?: number; ageDays?: number; journalEntries?: number; gapDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, ageDays = 0, journalEntries = 0, gapDays = 0 } = progress
  if (streak >= 21) give('solstice_streak')
  if (streak >= 100) give('hundred_nights')
  if (ageDays >= 2191) give('solar_return')
  if (gapDays >= 14) give('thaw_return')
  const owned = SOL_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('solstice_entry')
  if (owned >= 10) give('solstice_class')
  if (owned >= 12) give('solstice_complete')
  if (hasBadge('solstice_complete') && SOL_CAL_IDS.every(b => hasBadge(b))) give('midwinter_arc')
  if (hasBadge('solstice_complete') && hasBadge('solstice_session') && journalEntries >= 650) give('solstice_opus')
  return out
}

/** Check-in hook: calendar + candle_hour + gap + ledger-driven progress. */
export function runSolsticeCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkSolsticeCalendar()]
  const candle = checkCandleHour()
  if (candle) out.push(candle)
  const gapDays = recordSolsticeGap()
  const p = recordObservatoryCheckIn()
  out.push(...checkSolsticeProgress({ ...p, gapDays }))
  return out
}

// ── Badge Engine v48 — THE LAST SAVE ────────────────────────────────────

const LS_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(year in review|year'?s end|year.?end|this year taught me|looking back at the year)\b/i, badge: 'year_in_review' },
  { regex: /\b(credits roll|end credits|closing credits|final scene|epilogue)\b/i, badge: 'credits_roll' },
  { regex: /\b(backpacks?|unpack(ed|ing)?|what i'?m carrying|pack light|carry.?on)\b/i, badge: 'backpack_audit' },
  { regex: /\b(gift to myself|present for myself|unwrap(ped|ping)?|gift.?wrapped|a gift)\b/i, badge: 'gift_to_self' },
  { regex: /\b(raise a glass|cheers|clink(ed|ing)?|toast(ed|ing)? to|sparkling)\b/i, badge: 'toast_raised' },
  { regex: /\b(fireworks|sparklers?|firecrackers?|countdown to midnight|ball drop)\b/i, badge: 'sparkler_trail' },
  { regex: /\b(resolutions?|new leaf|intentions? for next year|goals? for the year|i vow)\b/i, badge: 'resolution_draft' },
  { regex: /\b(time capsule|letter to future me|dear future me|note to future self|future self)\b/i, badge: 'time_capsule' },
  { regex: /\b(thankful|grateful for|gratitude list|counting blessings|appreciate)\b/i, badge: 'thanks_logged' },
  { regex: /\b(survived the year|made it through|got through it|hardest part of the year|still here)\b/i, badge: 'boss_survived' },
  { regex: /\b(blank page|clean slate|hit reset|start over|new chapter)\b/i, badge: 'blank_page' },
  { regex: /\b(limbo week|dead week|between chapters|buffering|loading screen)\b/i, badge: 'limbo_week' },
]

const LS_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /\b(the cake is a lie|still alive|aperture|companion cube|test subject)\b/i, badge: 'cake_lie' },
  { regex: /\b(xyzzy|plugh|maze of twisty little passages|colossal cave|you are in a maze)\b/i, badge: 'twisty_passages' },
  { regex: /\b(don'?t panic|towel day|answer to everything|hitchhiker)\b/i, badge: 'dont_panic_towel' },
]

const LS_WORDS_V48 = LS_WORD_MAP.map(e => e.regex)


/** Check all Last Save (v48) word turns. */
export function checkLastSaveEngine(journalText: string): BadgeType[] {
  return LS_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Last Save (v48) secret boss words. */
export function checkLastSaveSecrets(journalText: string): BadgeType[] {
  return LS_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award last_save_session if 3+ Last Save words appear in one entry. */
export function checkLastSaveSession(journalText: string): BadgeType | null {
  if (hasBadge('last_save_session')) return null
  const hits = LS_WORDS_V48.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('last_save_session')
    return 'last_save_session'
  }
  return null
}

/** Calendar EE v46 — Dec 24 (quiet night), Dec 26 (day-after rest), Dec 31 (final save). */
export function checkLastSaveCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['silent_night_save', 12, 24], ['day_after_rest', 12, 26], ['final_save', 12, 31],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** Award eleven_pm_save for a check-in between 23:00 and 23:59 on Dec 31. */
export function checkElevenPmSave(now: Date = new Date()): BadgeType | null {
  if (hasBadge('eleven_pm_save')) return null
  if (now.getMonth() === 11 && now.getDate() === 31 && now.getHours() === 23) {
    awardBadge('eleven_pm_save')
    return 'eleven_pm_save'
  }
  return null
}

/** Number of distinct check-in days stored in the device-local ledger. */
export function countCheckInDays(): number {
  if (typeof window === 'undefined') return 0
  try {
    return new Set<string>(JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]')).size
  } catch {
    return 0
  }
}

/** True when `now` is the month/day of the first check-in and 300+ days have passed. */
export function isFirstCheckInAnniversary(now: Date = new Date()): boolean {
  if (typeof window === 'undefined') return false
  try {
    const first = localStorage.getItem(OBS_FIRST_KEY)
    if (!first) return false
    const f = new Date(first)
    const sameDay = f.getMonth() === now.getMonth() && f.getDate() === now.getDate()
    return sameDay && now.getTime() - f.getTime() >= 300 * 86400000
  } catch {
    return false
  }
}

const LS_WORD_IDS: BadgeType[] = [

  'year_in_review', 'credits_roll', 'backpack_audit', 'gift_to_self', 'toast_raised', 'sparkler_trail', 'resolution_draft', 'time_capsule', 'thanks_logged', 'boss_survived', 'blank_page', 'limbo_week'
]
const LS_CAL_IDS: BadgeType[] = ['silent_night_save', 'day_after_rest', 'final_save']

/**
 * Award Last Save streak / age masteries, the anniversary return and the v48 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkLastSaveProgress(
  progress: { streak?: number; ageDays?: number; checkInDays?: number; anniversary?: boolean } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, ageDays = 0, checkInDays = 0, anniversary = false } = progress
  if (streak >= 7) give('week_checkpoint')
  if (ageDays >= 365) give('full_lap')
  if (ageDays >= 730) give('second_lap')
  if (checkInDays >= 200) give('two_hundred_saves')
  if (anniversary) give('player_one_return')
  const owned = LS_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('last_save_entry')
  if (owned >= 10) give('last_save_class')
  if (owned >= 12) give('last_save_complete')
  if (hasBadge('last_save_complete') && LS_CAL_IDS.every(b => hasBadge(b))) give('year_end_arc')
  if (hasBadge('last_save_class') && hasBadge('week_checkpoint')) give('save_week_arc')
  if (hasBadge('last_save_complete') && hasBadge('last_save_session') && checkInDays >= 200) give('last_save_opus')
  return out
}

/** Check-in hook: calendar + 11 PM save + anniversary + ledger-driven progress. */
export function runLastSaveCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkLastSaveCalendar()]
  const night = checkElevenPmSave()
  if (night) out.push(night)
  const p = recordObservatoryCheckIn()
  out.push(...checkLastSaveProgress({
    ...p, checkInDays: countCheckInDays(), anniversary: isFirstCheckInAnniversary(),
  }))
  return out
}

// ── Badge Engine v49 — THE ARENA ────────────────────────────────────────

const AR_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(arena|into the ring|step(ped)? up|walk.?in|fight night)(?![\w])/i, badge: 'arena_enter' },
  { regex: /(?<![\w])(training montage|drills?|reps|one more rep|practice)(?![\w])/i, badge: 'training_montage' },
  { regex: /(?<![\w])(sparring|spar|rematch|round one|practice fight)(?![\w])/i, badge: 'sparring_round' },
  { regex: /(?<![\w])(in my corner|corner ?man|my coach|trainer|my people)(?![\w])/i, badge: 'corner_crew' },
  { regex: /(?<![\w])(champions?|title fight|title belt|the belt|undefeated)(?![\w])/i, badge: 'champion_belt' },
  { regex: /(?<![\w])(glass jaw|took a hit|knocked down|knockout|got hit)(?![\w])/i, badge: 'glass_jaw' },
  { regex: /(?<![\w])(get back up|got back up|stand back up|rise again|fall seven)(?![\w])/i, badge: 'get_back_up' },
  { regex: /(?<![\w])(tap out|white towel|throw in the towel|rest day|not today)(?![\w])/i, badge: 'tap_out' },
  { regex: /(?<![\w])(cool.?down|stretching|foam roll(er|ing)?|recovery day)(?![\w])/i, badge: 'cooldown_lap' },
  { regex: /(?<![\w])(battle scars?|scars?|war wounds?|healed over|old wounds?)(?![\w])/i, badge: 'battle_scars' },
  { regex: /(?<![\w])(heavy bag|punching bag|shadow.?box(ing)?|hit something)(?![\w])/i, badge: 'heavy_bag' },
  { regex: /(?<![\w])(new game plus|new game\+|ng\+|second playthrough|carry over)(?![\w])/i, badge: 'ng_plus' },
]

const AR_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(finish him|flawless victory|fatality|mortal kombat|get over here)(?![\w])/i, badge: 'finish_him' },
  { regex: /(?<![\w])(hadouken|shoryuken|street fighter|sonic boom|sheng long)(?![\w])/i, badge: 'hadouken_shout' },
  { regex: /(?<![\w])(it'?s dangerous to go alone|dangerous to go alone|take this|old man in the cave|wooden sword)(?![\w])/i, badge: 'take_this_sword' },
]

const AR_WORDS_V49 = AR_WORD_MAP.map(e => e.regex)


/** Check all Arena (v49) word turns. */
export function checkArenaEngine(journalText: string): BadgeType[] {
  return AR_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Arena (v49) secret boss words. */
export function checkArenaSecrets(journalText: string): BadgeType[] {
  return AR_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award arena_session if 3+ Arena words appear in one entry. */
export function checkArenaSession(journalText: string): BadgeType | null {
  if (hasBadge('arena_session')) return null
  const hits = AR_WORDS_V49.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('arena_session')
    return 'arena_session'
  }
  return null
}

/** Calendar EE v47 — Jan 1 (NG+), Jan 17 (Ali), Nov 27 (Bruce Lee). */
export function checkArenaCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['ng_plus_dawn', 1, 1], ['ali_day', 1, 17], ['dragon_day', 11, 27],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** Longest run of check-ins inside any single Mon–Sun week, from the device-local ledger. */
export function maxCheckInsInWeek(): number {
  if (typeof window === 'undefined') return 0
  try {
    const days: string[] = JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]')
    const perWeek: Record<string, number> = {}
    for (const k of new Set(days)) {
      const d = new Date(k + 'T12:00:00')
      if (isNaN(d.getTime())) continue
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
      const wk = dayKey(d)
      perWeek[wk] = (perWeek[wk] || 0) + 1
    }
    return Math.max(0, ...Object.values(perWeek))
  } catch {
    return 0
  }
}

/** Days between today's check-in and the previous one in the ledger (0 if none). Call after recording today. */
export function daysAwayBeforeToday(now: Date = new Date()): number {
  if (typeof window === 'undefined') return 0
  try {
    const today = dayKey(now)
    const prev = (JSON.parse(localStorage.getItem(OBS_DAYS_KEY) || '[]') as string[])
      .filter(k => k < today).sort().pop()
    if (!prev) return 0
    const a = new Date(prev + 'T12:00:00'), b = new Date(today + 'T12:00:00')
    return Math.round((b.getTime() - a.getTime()) / 86400000)
  } catch {
    return 0
  }
}

const AR_WORD_IDS: BadgeType[] = [

  'arena_enter', 'training_montage', 'sparring_round', 'corner_crew', 'champion_belt', 'glass_jaw', 'get_back_up', 'tap_out', 'cooldown_lap', 'battle_scars', 'heavy_bag', 'ng_plus'
]
const AR_CAL_IDS: BadgeType[] = ['ng_plus_dawn', 'ali_day', 'dragon_day']

/**
 * Award Arena streak / ledger masteries, comeback, rematch and the v49 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkArenaProgress(
  progress: { streak?: number; checkInDays?: number; daysAway?: number; weekCount?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0, daysAway = 0, weekCount = 0 } = progress
  if (checkInDays >= 10) give('round_ten')
  if (checkInDays >= 100) give('century_club')
  if (streak >= 30) give('iron_streak')
  if (streak >= 100) give('titan_streak')
  if (daysAway >= 14) give('comeback_kid')
  if (weekCount >= 5) give('rematch_ready')
  const owned = AR_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('arena_entry')
  if (owned >= 10) give('arena_class')
  if (owned >= 12) give('arena_complete')
  if (hasBadge('arena_complete') && AR_CAL_IDS.every(b => hasBadge(b))) give('ng_plus_arc')
  if (hasBadge('arena_class') && hasBadge('iron_streak')) give('iron_will_arc')
  if (hasBadge('arena_complete') && hasBadge('arena_session') && hasBadge('comeback_kid')) give('arena_opus')
  return out
}

/** Check-in hook: calendar + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runArenaCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkArenaCalendar()]
  const p = recordObservatoryCheckIn()
  out.push(...checkArenaProgress({
    streak: p.streak, checkInDays: countCheckInDays(),
    daysAway: daysAwayBeforeToday(), weekCount: maxCheckInsInWeek(),
  }))
  return out
}

// ── Badge Engine v50 — THE DOJO ─────────────────────────────────────────

const DJ_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(dojo|bow(ed)? in|step(ped)? on(to)? the mat|shoshin|beginner'?s mind)(?![\w])/i, badge: 'dojo_enter' },
  { regex: /(?<![\w])(kata|the form|repetition|muscle memory|same drill)(?![\w])/i, badge: 'kata_flow' },
  { regex: /(?<![\w])(white belt|first day|newbie|total beginner|day one)(?![\w])/i, badge: 'white_belt' },
  { regex: /(?<![\w])(belt up|new belt|black belt|promotion|grading)(?![\w])/i, badge: 'belt_up' },
  { regex: /(?<![\w])(kiai|exhale|out breath|breathe out|hara)(?![\w])/i, badge: 'breath_kiai' },
  { regex: /(?<![\w])(sensei|my teacher|my mentor|the master|senpai)(?![\w])/i, badge: 'sensei_voice' },
  { regex: /(?<![\w])(ukemi|break.?fall|fall safely|roll out|learning to fall)(?![\w])/i, badge: 'mat_roll' },
  { regex: /(?<![\w])(mokuso|seiza|still the mind|close your eyes|sit quietly)(?![\w])/i, badge: 'mokuso' },
  { regex: /(?<![\w])(empty (your )?cup|unlearn|drop the ego|humble)(?![\w])/i, badge: 'empty_cup' },
  { regex: /(?<![\w])(wax on|wax off|paint the fence|sand the floor|karate kid)(?![\w])/i, badge: 'wax_on' },
  { regex: /(?<![\w])(ma.?ai|space between|the pause|breathing room)(?![\w])/i, badge: 'ma_ai' },
  { regex: /(?<![\w])(zanshin|remaining mind|stay aware|follow.?through|after the move)(?![\w])/i, badge: 'zanshin' },
]

const DJ_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(strike first|strike hard|no mercy|sweep the leg|cobra kai)(?![\w])/i, badge: 'no_mercy' },
  { regex: /(?<![\w])(no secret ingredient|there is no secret|skadoosh|dragon warrior|inner peace)(?![\w])/i, badge: 'secret_ingredient' },
  { regex: /(?<![\w])(i know kung fu|jump program|sparring program|free your mind|show me)(?![\w])/i, badge: 'know_kung_fu' },
]

const DJ_WORDS_V50 = DJ_WORD_MAP.map(e => e.regex)


/** Check all Dojo (v50) word turns. */
export function checkDojoEngine(journalText: string): BadgeType[] {
  return DJ_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Dojo (v50) secret boss words. */
export function checkDojoSecrets(journalText: string): BadgeType[] {
  return DJ_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award dojo_session if 3+ Dojo words appear in one entry. */
export function checkDojoSession(journalText: string): BadgeType | null {
  if (hasBadge('dojo_session')) return null
  const hits = DJ_WORDS_V50.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('dojo_session')
    return 'dojo_session'
  }
  return null
}

/** Calendar EE v48 — Jan 11 (Kagami Biraki), Oct 28 (Kano), Dec 14 (Ueshiba). */
export function checkDojoCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['kagami_biraki', 1, 11], ['kano_day', 10, 28], ['ueshiba_day', 12, 14],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** dawn_dojo: a check-in between 05:00 and 06:59 local time. */
export function checkDawnDojo(now: Date = new Date()): BadgeType | null {
  const h = now.getHours()
  if (h >= 5 && h < 7 && !hasBadge('dawn_dojo') && awardBadge('dawn_dojo')) return 'dawn_dojo'
  return null
}

const DJ_WORD_IDS: BadgeType[] = [

  'dojo_enter', 'kata_flow', 'white_belt', 'belt_up', 'breath_kiai', 'sensei_voice', 'mat_roll', 'mokuso', 'empty_cup', 'wax_on', 'ma_ai', 'zanshin'
]
const DJ_CAL_IDS: BadgeType[] = ['kagami_biraki', 'kano_day', 'ueshiba_day']

/**
 * Award Dojo belts (check-in days), kata streaks and the v48 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkDojoProgress(
  progress: { streak?: number; checkInDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0 } = progress
  if (checkInDays >= 21) give('yellow_belt')
  if (checkInDays >= 150) give('brown_belt')
  if (checkInDays >= 300) give('black_belt')
  if (streak >= 7) give('kata_week')
  if (streak >= 60) give('kata_master')
  const owned = DJ_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('dojo_entry')
  if (owned >= 10) give('dojo_class')
  if (owned >= 12) give('dojo_complete')
  if (hasBadge('dojo_complete') && DJ_CAL_IDS.every(b => hasBadge(b))) give('belt_arc')
  if (hasBadge('dojo_class') && hasBadge('kata_week') && hasBadge('yellow_belt')) give('kata_arc')
  if (hasBadge('dojo_complete') && hasBadge('dojo_session') && hasBadge('black_belt')) give('dojo_opus')
  return out
}

/** Check-in hook: calendar + dawn + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runDojoCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkDojoCalendar()]
  const dawn = checkDawnDojo()
  if (dawn) out.push(dawn)
  const p = recordObservatoryCheckIn()
  out.push(...checkDojoProgress({ streak: p.streak, checkInDays: countCheckInDays() }))
  return out
}

// ── Badge Engine v51 — THE GREENHOUSE ───────────────────────────────────

const GH_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(green ?house|glass ?house|conservatory|grow room|potting shed)(?![\w])/i, badge: 'greenhouse_enter' },
  { regex: /(?<![\w])(sow(s|ed|n|ing)?|seed tray|plant(ed)? a seed|germinat(e|ed|ing|ion))(?![\w])/i, badge: 'seed_tray' },
  { regex: /(?<![\w])(sprout(s|ed|ing)?|seedlings?|first leaves|cotyledons?)(?![\w])/i, badge: 'sprout_up' },
  { regex: /(?<![\w])(water(ed|ing)? the (plants?|garden|ferns?)|watering can|i watered|misting|mist the)(?![\w])/i, badge: 'watering_can' },
  { regex: /(?<![\w])(green thumb|house ?plants?|my plants?|ferns?|succulents?)(?![\w])/i, badge: 'green_thumb' },
  { regex: /(?<![\w])(sunlight|sun ?room|grow lights?|photosynthesis|south.?facing window)(?![\w])/i, badge: 'photosynth' },
  { regex: /(?<![\w])(compost(s|ed|ing)?|decompos(e|ed|ing)|worm bin|fertili[sz]er|rot(s|ted)? into (the )?soil)(?![\w])/i, badge: 'compost_turn' },
  { regex: /(?<![\w])(prun(e|ed|ing)|cut(ting)? back|deadhead(ing)?|trim(med|ming)? the)(?![\w])/i, badge: 'prune_back' },
  { regex: /(?<![\w])(repot(ted|ting)?|bigger pot|root.?bound|outgrew)(?![\w])/i, badge: 'repot_it' },
  { regex: /(?<![\w])(bloom(s|ed|ing)?|blossom(s|ed|ing)?|in flower|flowering|\bbuds?\b)(?![\w])/i, badge: 'slow_bloom' },
  { regex: /(?<![\w])(dormant|dormancy|winter rest|overwinter(ed|ing)?|fallow)(?![\w])/i, badge: 'dormancy' },
  { regex: /(?<![\w])(harvest(s|ed|ing)?|ripe(ned)?|first fruits?|bumper crop|reap(ed|ing)?)(?![\w])/i, badge: 'first_harvest' },
]

const GH_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(feed me|audrey (ii|two)|little shop of horrors|suddenly seymour)(?![\w])/i, badge: 'audrey_two' },
  { regex: /(?<![\w])(i am groot|we are groot|\bgroot\b)(?![\w])/i, badge: 'i_am_groot' },
  { regex: /(?<![\w])(greatest botanist|potatoes on mars|grow potatoes|science the|botanist)(?![\w])/i, badge: 'mars_botanist' },
]

const GH_WORDS_V51 = GH_WORD_MAP.map(e => e.regex)


/** Check all Greenhouse (v51) word turns. */
export function checkGreenhouseEngine(journalText: string): BadgeType[] {
  return GH_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Greenhouse (v51) secret boss words. */
export function checkGreenhouseSecrets(journalText: string): BadgeType[] {
  return GH_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award greenhouse_session if 3+ Greenhouse words appear in one entry. */
export function checkGreenhouseSession(journalText: string): BadgeType | null {
  if (hasBadge('greenhouse_session')) return null
  const hits = GH_WORDS_V51.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('greenhouse_session')
    return 'greenhouse_session'
  }
  return null
}

/** Calendar EE v49 — Mar 7 (Burbank), May 1 (May Day), Jun 5 (World Environment Day). */
export function checkGreenhouseCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['burbank_day', 3, 7], ['may_day_grow', 5, 1], ['world_env_day', 6, 5],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** golden_hour_grow: a check-in between 16:00 and 17:59 local time. */
export function checkGoldenHourGrow(now: Date = new Date()): BadgeType | null {
  const h = now.getHours()
  if (h >= 16 && h < 18 && !hasBadge('golden_hour_grow') && awardBadge('golden_hour_grow')) return 'golden_hour_grow'
  return null
}

const GH_WORD_IDS: BadgeType[] = [

  'greenhouse_enter', 'seed_tray', 'sprout_up', 'watering_can', 'green_thumb', 'photosynth', 'compost_turn', 'prune_back', 'repot_it', 'slow_bloom', 'dormancy', 'first_harvest'
]
const GH_CAL_IDS: BadgeType[] = ['burbank_day', 'may_day_grow', 'world_env_day']

/**
 * Award Greenhouse growth tiers (check-in days), watering streaks and the v49 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkGreenhouseProgress(
  progress: { streak?: number; checkInDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0 } = progress
  if (checkInDays >= 30) give('sapling_tier')
  if (checkInDays >= 120) give('young_tree')
  if (checkInDays >= 365) give('old_oak')
  if (streak >= 14) give('grow_fortnight')
  if (streak >= 90) give('evergreen_90')
  const owned = GH_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('greenhouse_entry')
  if (owned >= 10) give('greenhouse_class')
  if (owned >= 12) give('greenhouse_complete')
  if (hasBadge('greenhouse_complete') && GH_CAL_IDS.every(b => hasBadge(b))) give('seasons_arc')
  if (hasBadge('greenhouse_class') && hasBadge('grow_fortnight') && hasBadge('sapling_tier')) give('tended_arc')
  if (hasBadge('greenhouse_complete') && hasBadge('greenhouse_session') && hasBadge('old_oak')) give('greenhouse_opus')
  return out
}

/** Check-in hook: calendar + golden hour + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runGreenhouseCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkGreenhouseCalendar()]
  const golden = checkGoldenHourGrow()
  if (golden) out.push(golden)
  const p = recordObservatoryCheckIn()
  out.push(...checkGreenhouseProgress({ streak: p.streak, checkInDays: countCheckInDays() }))
  return out
}

// ── Badge Engine v52 — THE STARPORT ───────────────────────────────────

const SP_WORD_MAP: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(dock(s|ed|ing)?|landing pad|star ?port|space ?port|hangar)(?![\w])/i, badge: 'starport_dock' },
  { regex: /(?<![\w])(refuel(s|ed|ing)?|fuel(l?ed)? up|topped up|recharg(e|ed|ing)|fill(ed)? the tank)(?![\w])/i, badge: 'refuel_stop' },
  { regex: /(?<![\w])(cargo|manifest|payload|freight|baggage)(?![\w])/i, badge: 'cargo_check' },
  { regex: /(?<![\w])(air ?lock|decompress(ed|ing|ion)?|pressure equali[sz]e|cycle the lock)(?![\w])/i, badge: 'airlock_pause' },
  { regex: /(?<![\w])(layover|stop ?over|shore leave|down ?time|off duty)(?![\w])/i, badge: 'layover_rest' },
  { regex: /(?<![\w])(launch window|lift ?off|take ?off|t-minus|count ?down)(?![\w])/i, badge: 'launch_window' },
  { regex: /(?<![\w])(auto ?pilot|cruise control|coasting|drifting along|on rails)(?![\w])/i, badge: 'autopilot_on' },
  { regex: /(?<![\w])(beacon|transponder|may ?day|\bsos\b|ping me)(?![\w])/i, badge: 'beacon_lit' },
  { regex: /(?<![\w])(pilot'?s log|captain'?s log|ship'?s log|log entry|star ?date)(?![\w])/i, badge: 'pilots_log' },
  { regex: /(?<![\w])(jump drive|hyper ?space|warp speed|light ?speed|\bftl\b)(?![\w])/i, badge: 'jump_drive' },
  { regex: /(?<![\w])(hull breach|hull repair|patch(ed)? the hull|damage report|repairs?)(?![\w])/i, badge: 'hull_repair' },
  { regex: /(?<![\w])(star chart|plot(ted)? a course|course correction|new heading|navigation)(?![\w])/i, badge: 'star_chart' },
]

const SP_SECRET_WORDS: { regex: RegExp; badge: BadgeType }[] = [
  { regex: /(?<![\w])(don'?t panic|hitchhiker|babel fish|towel day|mostly harmless)(?![\w])/i, badge: 'dont_panic' },
  { regex: /(?<![\w])(make it so|\bengage\b|beam me up|set phasers|live long and prosper)(?![\w])/i, badge: 'make_it_so' },
  { regex: /(?<![\w])(kessel run|millennium falcon|never tell me the odds|it'?s a trap)(?![\w])/i, badge: 'kessel_run' },
]

const SP_WORDS_V52 = SP_WORD_MAP.map(e => e.regex)


/** Check all Starport (v52) word turns. */
export function checkStarportEngine(journalText: string): BadgeType[] {
  return SP_WORD_MAP.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Check Starport (v52) secret boss words. */
export function checkStarportSecrets(journalText: string): BadgeType[] {
  return SP_SECRET_WORDS.filter(({ regex }) => regex.test(journalText)).map(({ badge }) => badge)
}

/** Award starport_session if 3+ Starport words appear in one entry. */
export function checkStarportSession(journalText: string): BadgeType | null {
  if (hasBadge('starport_session')) return null
  const hits = SP_WORDS_V52.filter(rx => rx.test(journalText)).length
  if (hits >= 3) {
    awardBadge('starport_session')
    return 'starport_session'
  }
  return null
}

/** Calendar EE v50 — Sep 8 (Star Trek), Jun 30 (Asteroid Day), Jul 16 (Apollo 11 launch). */
export function checkStarportCalendar(now: Date = new Date()): BadgeType[] {
  const month = now.getMonth() + 1, day = now.getDate()
  const table: [BadgeType, number, number][] = [
    ['star_trek_day', 9, 8], ['asteroid_day', 6, 30], ['apollo_launch_day', 7, 16],
  ]
  const out: BadgeType[] = []
  for (const [badge, m, d] of table) {
    if (month === m && day === d && !hasBadge(badge) && awardBadge(badge)) out.push(badge)
  }
  return out
}

/** night_watch_log: a check-in between 03:00 and 04:59 local time. */
export function checkNightWatchLog(now: Date = new Date()): BadgeType | null {
  const h = now.getHours()
  if (h >= 3 && h < 5 && !hasBadge('night_watch_log') && awardBadge('night_watch_log')) return 'night_watch_log'
  return null
}

const SP_WORD_IDS: BadgeType[] = [

  'starport_dock', 'refuel_stop', 'cargo_check', 'airlock_pause', 'layover_rest', 'launch_window', 'autopilot_on', 'beacon_lit', 'pilots_log', 'jump_drive', 'hull_repair', 'star_chart'
]
const SP_CAL_IDS: BadgeType[] = ['star_trek_day', 'asteroid_day', 'apollo_launch_day']

/**
 * Award Starport rank tiers (check-in days), docking streaks and the v50 achievement arcs.
 * Safe to call repeatedly; each badge is awarded once.
 */
export function checkStarportProgress(
  progress: { streak?: number; checkInDays?: number } = {},
): BadgeType[] {
  const out: BadgeType[] = []
  const give = (b: BadgeType) => { if (!hasBadge(b) && awardBadge(b)) out.push(b) }
  const { streak = 0, checkInDays = 0 } = progress
  if (checkInDays >= 45) give('cadet_tier')
  if (checkInDays >= 180) give('pilot_tier')
  if (checkInDays >= 365) give('captain_tier')
  if (streak >= 7) give('docked_week')
  if (streak >= 60) give('long_haul_60')
  const owned = SP_WORD_IDS.filter(b => hasBadge(b)).length
  if (owned >= 1) give('starport_entry')
  if (owned >= 10) give('starport_class')
  if (owned >= 12) give('starport_complete')
  if (hasBadge('starport_complete') && SP_CAL_IDS.every(b => hasBadge(b))) give('flight_plan_arc')
  if (hasBadge('starport_class') && hasBadge('docked_week') && hasBadge('cadet_tier')) give('crew_arc')
  if (hasBadge('starport_complete') && hasBadge('starport_session') && hasBadge('captain_tier')) give('starport_opus')
  return out
}

/** Check-in hook: calendar + night watch + ledger-driven progress. Runs after the ledger is recorded for today. */
export function runStarportCheckIn(): BadgeType[] {
  const out: BadgeType[] = [...checkStarportCalendar()]
  const night = checkNightWatchLog()
  if (night) out.push(night)
  const p = recordObservatoryCheckIn()
  out.push(...checkStarportProgress({ streak: p.streak, checkInDays: countCheckInDays() }))
  return out
}

