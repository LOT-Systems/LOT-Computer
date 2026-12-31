/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 *
 * Settings → Devices (LOT-01 hardware computer), LOT device API v1.
 * Session routes in src/server/routes/device-api.ts (deviceOwnerRoutes):
 *   GET /api/devices · POST /api/devices/pair · DELETE /api/devices/:id · POST /api/devices/notify
 *
 * Pairing: the server returns the device token once. The page shows it as text and as a QR code
 * the LOT-01 camera reads (firmware 0.1.8, FW-07). Wi-Fi details typed here go into the QR code only;
 * they are never sent to the server. QR payload format: see buildPairPayload().
 */

import * as React from 'react'
import { Block, Button, Input } from '#client/components/ui'
import { ProfileQRCode } from './ProfileQRCode'

type DeviceRow = {
  id: string
  name: string
  createdAt: string
  lastSeenAt?: string
  fw?: string
  last?: { t?: number; h?: number; p?: number; iaq?: number; b?: number; at: number }
  queued: number
  update?: string // newer firmware on the site; the device installs it on the dock
}

/** `LOT1;T:<token>;S:<ssid>;P:<pass>;` with `\ ; :` escaped (Wi-Fi QR convention). */
export function buildPairPayload(token: string, ssid = '', pass = ''): string {
  const esc = (s: string) => s.replace(/([\\;:])/g, '\\$1')
  let out = `LOT1;T:${token};`
  if (ssid) out += `S:${esc(ssid)};P:${esc(pass)};`
  return out
}

/**
 * How the pairing code is drawn. The LOT-01 camera has a very wide lens and 324 pixels, so this is not decoration:
 * black on white in every theme (inverted or pale codes are never read), 280 px, the full 4-module border.
 * Measured with a simulated camera: hardware/lot-01/tests/qr_camera.test.mjs.
 */
export const PAIR_QR = {
  size: 280,
  margin: 4,
  errorCorrectionLevel: 'L',
  fgColor: '#000000',
  bgColor: '#ffffff',
} as const

function ago(iso?: string): string {
  if (!iso) return 'never'
  const s = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000))
  if (s < 90) return 'just now'
  if (s < 3600) return `${Math.round(s / 60)} min ago`
  if (s < 86400) return `${Math.round(s / 3600)} h ago`
  return `${Math.round(s / 86400)} d ago`
}

function telemetryLine(t: DeviceRow['last']): string {
  if (!t) return ''
  const parts: string[] = []
  if (typeof t.b === 'number') parts.push(`battery ${Math.round(t.b)}%`)
  if (typeof t.t === 'number') parts.push(`${t.t.toFixed(1)}°C`)
  if (typeof t.h === 'number') parts.push(`${Math.round(t.h)}% RH`)
  if (typeof t.p === 'number') parts.push(`${Math.round(t.p)} hPa`)
  if (typeof t.iaq === 'number') parts.push(`IAQ ${Math.round(t.iaq)}`)
  return parts.join(' · ')
}

export const DevicesSettings = React.memo(function DevicesSettingsInner() {
  const [enabled, setEnabled] = React.useState<boolean | null>(null)
  const [devices, setDevices] = React.useState<DeviceRow[]>([])
  const [name, setName] = React.useState('')
  const [ssid, setSsid] = React.useState('')
  const [pass, setPass] = React.useState('')
  const [token, setToken] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState('')
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    try {
      const r = await fetch('/api/devices', { credentials: 'same-origin' })
      if (!r.ok) return setEnabled(false)
      const j = await r.json()
      setDevices(Array.isArray(j) ? j : [])
      setEnabled(true)
    } catch {
      setEnabled(false)
    }
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const call = React.useCallback(async (url: string, method: string, body?: unknown): Promise<any> => {
    setBusy(true)
    try {
      const r = await fetch(url, {
        method,
        credentials: 'same-origin',
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j?.message || j?.error || `HTTP ${r.status}`)
      return j
    } finally {
      setBusy(false)
    }
  }, [])

  const onPair = React.useCallback(async () => {
    try {
      const j = await call('/api/devices/pair', 'POST', { name: name.trim() || undefined })
      setToken(j.token)
      setName('')
      setStatus('Paired. The token is shown once: provision it now, then press Done.')
      load()
    } catch (e: any) {
      setStatus(`Not paired: ${e.message}`)
    }
  }, [name, call, load])

  const onTest = React.useCallback(async () => {
    try {
      const j = await call('/api/devices/notify', 'POST', { t: 'Coffee time!', ttl: 3600 })
      setStatus(`Sent "Coffee time!" to ${j.queued} device(s). It shows on the next poll.`)
      load()
    } catch (e: any) {
      setStatus(`Not sent: ${e.message}`)
    }
  }, [call, load])

  const onUnpair = React.useCallback(
    async (d: DeviceRow) => {
      if (!window.confirm(`Unpair ${d.name}? It stops receiving notes.`)) return
      try {
        await call(`/api/devices/${encodeURIComponent(d.id)}`, 'DELETE')
        setStatus(`Unpaired ${d.name}.`)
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
        {token ? (
          <div className="mb-8">
            <div className="mb-8">Type your Wi-Fi first. Then hold the LOT-01 camera about 8 cm (3 in) from this code, or use lotctl:</div>
            <div className="flex flex-wrap gap-8 mb-8">
              <Input type="text" value={ssid} onChange={setSsid} placeholder="Wi-Fi name (2.4 GHz)" autoComplete="off" />
              <Input type="password" value={pass} onChange={setPass} placeholder="Wi-Fi password" autoComplete="off" />
            </div>
            {/* On a phone the code moves under the label column: it must stay whole and must not shrink. */}
            <div className="mb-8" style={{ marginLeft: 'min(0px, calc(100vw - 440px))' }}>
              <ProfileQRCode url={buildPairPayload(token, ssid, pass)} {...PAIR_QR} />
            </div>
            <div className="mb-8 font-mono break-all opacity-60">
              lotctl provision --port &lt;port&gt; --token {token}
            </div>
            <Button type="button" kind="secondary" onClick={() => { setToken(null); setSsid(''); setPass(''); setStatus('') }}>
              Done
            </Button>
          </div>
        ) : (
          <div className="flex gap-x-8 mb-8 items-center">
            <Input
              type="text"
              value={name}
              onChange={setName}
              placeholder="LOT-01"
              maxLength={32}
              autoComplete="off"
              className="max-w-[160px]"
            />
            <Button type="button" kind="secondary" onClick={onPair} disabled={busy}>
              Pair a device
            </Button>
          </div>
        )}

        {devices.length > 0 && (
          <div className="flex flex-col gap-y-8 mb-8">
            {devices.map((d) => (
              <div key={d.id} className="flex flex-wrap gap-x-16 items-baseline">
                <span>{d.name}</span>
                <span className="opacity-60">
                  fw {d.fw || '?'}{d.update ? ` (${d.update} installs on the dock)` : ''} · seen {ago(d.lastSeenAt)}
                  {d.queued ? ` · ${d.queued} queued` : ''}
                  {telemetryLine(d.last) ? ` · ${telemetryLine(d.last)}` : ''}
                </span>
                <button
                  type="button"
                  className="opacity-30 hover:opacity-100 transition-opacity underline"
                  onClick={() => onUnpair(d)}
                  disabled={busy}
                >
                  Unpair
                </button>
              </div>
            ))}
            <div>
              <Button type="button" kind="secondary" onClick={onTest} disabled={busy}>
                Send "Coffee time!"
              </Button>
            </div>
          </div>
        )}

        {status && <div className="opacity-60">{status}</div>}
      </Block>
    </div>
  )
})
