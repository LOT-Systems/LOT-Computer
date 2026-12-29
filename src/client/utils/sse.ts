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
  let sse: EventSource | undefined
  let retryTime = 1000
  const maxRetryTime = 16000
  let retryTimer: ReturnType<typeof setTimeout> | undefined

  function connect() {
    // Only ever one stream: drop a pending retry and any previous connection
    clearTimeout(retryTimer)
    sse?.close()
    const source = new EventSource(url)
    sse = source

    source.onopen = () => {
      retryTime = 1000
      options?.onOpen?.()
    }

    source.onerror = () => {
      source.close()
      options?.onError?.()
      // exponential backoff
      retryTimer = setTimeout(connect, retryTime)
      retryTime = Math.min(maxRetryTime, retryTime * 2)
    }

    source.onmessage = (ev) => {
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
