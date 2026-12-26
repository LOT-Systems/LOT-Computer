import * as React from 'react'
import type { BasicRecord } from '#shared/basics/engine'

type Result = { ok: boolean; error?: string; errors?: string[]; basic?: BasicRecord; card?: string | null }

const call = async (path: string, body?: unknown): Promise<Result> => {
  try {
    const res = await fetch(`/api/basics${path}`, {
      method: body === undefined && path === '' ? 'GET' : 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const data = await res.json().catch(() => ({}))
    if (path === '' && res.ok) return { ok: true, basic: data.basic, card: data.card }
    return { ...data, ok: res.ok && data.ok !== false }
  } catch {
    return { ok: false, error: 'LINK DOWN' }
  }
}

export const useBasic = (enabled: boolean) => {
  const [basic, setBasic] = React.useState<BasicRecord | null>(null)
  const [card, setCard] = React.useState<string | null>(null)
  /** The record could not be read. State is unknown, not 'NOT ON STRENGTH'. */
  const [failed, setFailed] = React.useState(false)
  const [busy, setBusy] = React.useState(false)
  const [errors, setErrors] = React.useState<string[]>([])
  // Bumped after every accepted state change, so sibling views (S-2 queue)
  // can re-read without a page reload.
  const [version, setVersion] = React.useState(0)

  const refresh = React.useCallback(async () => {
    const r = await call('')
    setFailed(!r.basic)
    if (!r.basic) return // keep the last good record on screen
    setBasic(r.basic)
    setCard(r.card ?? null)
  }, [])

  React.useEffect(() => {
    if (enabled) refresh()
  }, [enabled, refresh])

  const act = React.useCallback(async (path: string, body?: unknown) => {
    setBusy(true)
    setErrors([])
    const r = await call(path, body ?? {})
    if (r.basic) setBasic(r.basic)
    if (r.basic) setCard(r.card ?? null)
    if (r.basic) setFailed(false)
    if (!r.ok) setErrors(r.errors ?? [r.error ?? 'REJECTED'])
    if (r.ok) setVersion((v) => v + 1)
    setBusy(false)
    return r.ok
  }, [])

  return { basic, card, busy, errors, act, refresh, version, failed }
}
