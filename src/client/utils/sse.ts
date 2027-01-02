/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

export interface SSEOptions<T> {
  onMessage: (data: T) => void
  onOpen?: () => void
  onError?: () => void
}

export async function listenSSE<T>(
  url: string,
  onMessage: (data: T) => void,
  options?: { onOpen?: () => void; onError?: () => void }
) {
  let sse: EventSource
  let retryTime = 1000
  const maxRetryTime = 16000
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  function connect() {
    // One connection at a time: a pending retry and a tab-visible reconnect
    // used to both fire, leaking an EventSource and doubling every event.
    clearTimeout(retryTimer)
    sse?.close()
    sse = new EventSource(url)

    sse.onopen = () => {
      retryTime = 1000
      options?.onOpen?.()
    }

    sse.onerror = () => {
      sse.close()
      options?.onError?.()
      // exponential backoff
      clearTimeout(retryTimer)
      retryTimer = setTimeout(connect, retryTime)
      retryTime = Math.min(maxRetryTime, retryTime * 2)
    }

    sse.onmessage = (ev) => {
      try {
        onMessage(JSON.parse(ev.data))
      } catch (err) {
        console.error('Error parsing message:', err)
      }
    }
  }

  connect()

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      if (!sse || sse.readyState === EventSource.CLOSED) {
        connect()
      }
    } else {
      clearTimeout(retryTimer)
      if (sse) {
        sse.close()
      }
    }
  })
}
