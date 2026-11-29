/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 *
 * Settings → Devices (LOT·01 hardware pager).
 * Talks to the session routes in src/server/routes/device-api.ts:
 *   GET /api/devices · POST /api/devices/claim · DELETE /api/devices/:id · POST /api/devices/test
 * Renders nothing when the server has LOT_DEVICES_ENABLED off (GET /api/devices → 404).
 */

import * as React from 'react'
import { Block, Button, Input } from '#client/components/ui'

type Device = {
  id: string
  serial: string
  hw: string | null
  fw: string | null
  name: string | null
  last_seen_at: string | null
  telemetry: { bat?: number; rssi?: number; c?: number; rh?: number; iaq?: number } | null
  created_at: string
}

function ago(iso: string | null): string {
  if (!iso) return 'never'
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (s < 90) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  return `${Math.round(s / 86400)} d ago`
}

function telemetryLine(t: Device['telemetry']): string {
  if (!t) return ''
  const parts: string[] = []
  if (typeof t.bat === 'number') parts.push(`battery ${Math.round(t.bat)}%`)
  if (typeof t.c === 'number') parts.push(`${t.c.toFixed(1)}°C`)
  if (typeof t.rh === 'number') parts.push(`${Math.round(t.rh)}% RH`)
  if (typeof t.iaq === 'number') parts.push(`IAQ ${Math.round(t.iaq)}`)
  if (typeof t.rssi === 'number') parts.push(`${Math.round(t.rssi)} dBm`)
  return parts.join(' · ')
}

export const DevicesSettings = React.memo(function DevicesSettingsInner() {
  const [enabled, setEnabled] = React.useState<boolean | null>(null)
  const [devices, setDevices] = React.useState<Device[]>([])
  const [code, setCode] = React.useState('')
  const [status, setStatus] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    try {
      const r = await fetch('/api/devices', { credentials: 'same-origin' })
      if (r.status === 404) return setEnabled(false)
      if (!r.ok) return setEnabled(false)
      const j = await r.json()
      setDevices(Array.isArray(j.devices) ? j.devices : [])
      setEnabled(true)
    } catch {
      setEnabled(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const call = React.useCallback(
    async (url: string, method: string, body?: unknown): Promise<any> => {
      setBusy(true)
      try {
        const r = await fetch(url, {
          method,
          credentials: 'same-origin',
          headers: body ? { 'Content-Type': 'application/json' } : undefined,
          body: body ? JSON.stringify(body) : undefined,
        })
        const j = await r.json().catch(() => ({}))
        if (!r.ok) throw new Error(j?.error || `HTTP ${r.status}`)
        return j
      } finally {
        setBusy(false)
      }
    },
    []
  )

  const onClaim = React.useCallback(async () => {
    if (!code.trim()) return
    try {
      const j = await call('/api/devices/claim', 'POST', { user_code: code })
      setStatus(`Paired ${j.serial}. The device connects within 5 s.`)
      setCode('')
      setTimeout(load, 6000)
    } catch (e: any) {
      setStatus(`Not paired: ${e.message}`)
    }
  }, [code, call, load])

  const onTest = React.useCallback(async () => {
    try {
      await call('/api/devices/test', 'POST', { t: 'Coffee time!' })
      setStatus('Sent "Coffee time!". It shows on the next poll.')
    } catch (e: any) {
      setStatus(`Not sent: ${e.message}`)
    }
  }, [call])

  const onRevoke = React.useCallback(
    async (d: Device) => {
      if (!window.confirm(`Unpair ${d.name || d.serial}? The device stops receiving messages.`)) return
      try {
        await call(`/api/devices/${encodeURIComponent(d.id)}`, 'DELETE')
        setStatus(`Unpaired ${d.serial}.`)
        load()
      } catch (e: any) {
        setStatus(`Not unpaired: ${e.message}`)
      }
    },
    [call, load]
  )

  if (!enabled) return null

  return (
    <div>
      <Block label="Devices:" blockView>
        <div className="mb-8">
          Pair a LOT·01. Its screen shows a code such as <span className="font-mono">LOT-7KQ2</span>.
        </div>
        <div className="flex gap-x-8 mb-8 items-center">
          <Input
            type="text"
            value={code}
            onChange={(v) => setCode(v.toUpperCase())}
            placeholder="LOT-XXXX"
            maxLength={12}
            autoComplete="off"
            spellCheck={false}
            className="max-w-[160px] font-mono uppercase"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                onClaim()
              }
            }}
          />
          <Button type="button" kind="secondary" onClick={onClaim} disabled={busy || !code.trim()}>
            Pair
          </Button>
        </div>

        {devices.length > 0 && (
          <div className="flex flex-col gap-y-8 mb-8">
            {devices.map((d) => (
              <div key={d.id} className="flex flex-wrap gap-x-16 items-baseline">
                <span className="font-mono">{d.name || d.serial}</span>
                <span className="opacity-60">
                  fw {d.fw || '?'} · seen {ago(d.last_seen_at)}
                  {telemetryLine(d.telemetry) ? ` · ${telemetryLine(d.telemetry)}` : ''}
                </span>
                <button
                  type="button"
                  className="opacity-30 hover:opacity-100 transition-opacity underline"
                  onClick={() => onRevoke(d)}
                  disabled={busy}
                >
                  Unpair
                </button>
              </div>
            ))}
            <div>
              <Button type="button" kind="secondary" onClick={onTest} disabled={busy}>
                Send test
              </Button>
            </div>
          </div>
        )}

        {status && <div className="opacity-60">{status}</div>}
      </Block>
    </div>
  )
})
