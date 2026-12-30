/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

export * as fp from './fp.js'
export * from './astrology.js'

// Pass an event map (name → payload) to have names and payloads checked
export class EventEmitter<Events extends Record<string, any> = Record<string, any>> {
  private listeners: { [key: string]: Function[] } = {}

  on(event: string, callback: Function) {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
  }

  emit(event: string, data?: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data, event))
    }
    // Also emit to wildcard listeners
    if (this.listeners['*']) {
      this.listeners['*'].forEach(callback => callback(data, event))
    }
  }

  listen<E extends keyof Events & string>(
    event: E,
    callback: (data: Events[E], event: string) => void
  ) {
    this.on(event, callback)
    return {
      dispose: () => {
        if (this.listeners[event]) {
          this.listeners[event] = this.listeners[event].filter(cb => cb !== callback)
        }
      }
    }
  }
}

export function toCelsius(kelvin: number): number {
  return kelvin - 273.15
}

export function toFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32
}