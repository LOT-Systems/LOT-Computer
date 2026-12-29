/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { Op } from 'sequelize'
import dayjs from '#server/utils/dayjs'
import { LogContext, User } from '#shared/types'
import { DATE_TIME_FORMAT, WEATHER_STALE_TIME_MINUTES } from '#shared/constants'
import { getAmbientReading, getLunarCountdown } from '#shared/utils/astrology'
import { getEffectiveTimeZone, parseTimeZone } from '#server/utils/time-zone'
import { models } from '../models/index.js'

/**
 * Astrology v12 (2026-12-29): the zone on the user's latest own entry, for jobs
 * that run without a browser. Snapshots are skipped, so a zone this found
 * earlier is never read back as if the user had been there.
 */
export async function getLastEntryTimeZone(userId: string): Promise<string | null> {
  const log = await models.Log.findOne({
    attributes: ['context'],
    where: {
      userId,
      event: { [Op.ne]: 'system_snapshot' },
      context: { timeZone: { [Op.ne]: null } },
    } as any,
    order: [['createdAt', 'DESC']],
  })
  return parseTimeZone(log?.context?.timeZone)
}

export async function getLogContext(user: User): Promise<LogContext> {
  // Same canonical reading the dashboard Astrology block renders (shared
  // getAmbientReading), in the user's saved timeZone (v11: else the
  // browser's, which is what the widget falls back to) — so a log entry and
  // the widget the user was looking at when they wrote it always agree.
  const now = new Date()
  const timeZone = getEffectiveTimeZone(user)
  const astro = getAmbientReading(now, timeZone)
  const lunar = getLunarCountdown(now)

  const context: LogContext = {
    temperature: null,
    humidity: null,
    weatherDescription: null,
    country: user.country,
    city: user.city,
    timeZone,
    date: timeZone
      ? dayjs(now).tz(timeZone).format(DATE_TIME_FORMAT)
      : null,
    astroRokuyo: astro.rokuyo,
    astroRokuyoWindow: astro.rokuyoWindow,
    astroMoonPhase: astro.moonPhase,
    astroMoonIllumination: astro.moonIllumination,
    astroHourlyZodiac: astro.hourlyZodiac,
    astroWesternZodiac: astro.westernZodiac,
    astroDayKey: astro.dayKey,
    astroMoonAge: lunar.moonAgeDays,
    // v5 (2026-12-21): lunisolar date the rokuyo derives from, and the
    // rokuyo model, so readers can tell v5 stamps from the flat v2–v4 cycle.
    astroLunarDate: astro.lunarDate,
    astroRokuyoModel: 'lunisolar',
  }
  if (user.country && user.city) {
    const cachedWeather = await models.WeatherResponse.findOne({
      where: {
        city: user.city,
        country: user.country,
        createdAt: {
          [Op.gte]: dayjs()
            .subtract(WEATHER_STALE_TIME_MINUTES, 'minute')
            .toDate(),
        },
      },
      order: [['createdAt', 'DESC']],
    })
    if (cachedWeather) {
      context.temperature = cachedWeather.weather?.tempKelvin || null
      context.humidity = cachedWeather.weather?.humidity || null
      context.weatherDescription = cachedWeather.weather?.description || null
    }
  }
  return context
}
