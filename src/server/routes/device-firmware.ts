/**
 * LOT-01 firmware releases (FW-06). Spec: docs/hardware/05-LOT-API-CONNECTOR.md §8
 *
 * A release is two files in LOT_FW_DIR (default hardware/lot-01/release, inside the repo and the Docker image):
 *   release.json   {v, size, sha, sig, pct}   made by hardware/lot-01/tools/fw_release.py
 *   firmware.bin
 * No files = no update offered. This module only refuses a broken release (wrong size or hash). Trust comes from the
 * signature, which every device checks against the public key in its own firmware, so a break-in on the server cannot
 * install firmware.
 */

import crypto from 'crypto'
import fs from 'fs'
import path from 'path'

export interface FirmwareRelease {
  v: string
  size: number
  sha: string
  sig: string
  pct: number // share of devices that are offered this release, 0…100
  bin: Buffer
}

const VERSION_RE = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/

/** a > b, for x.y.z versions. False if either is not a plain version. */
export function newer(a: string | undefined, b: string | undefined): boolean {
  const x = VERSION_RE.exec(a || '')
  const y = VERSION_RE.exec(b || '')
  if (!x || !y) return false
  for (let i = 1; i <= 3; i++) if (+x[i] !== +y[i]) return +x[i] > +y[i]
  return false
}

/** 0…99, stable per device and different for each release, so the first units to update are not always the same ones. */
export function rolloutBucket(deviceId: string, version: string): number {
  return crypto.createHash('sha256').update(`${version}:${deviceId}`).digest().readUInt32BE(0) % 100
}

/** The version to offer to this device, or null. The device must have reported its own version. */
export function offeredVersion(rel: FirmwareRelease | null, dev: { id: string; fw?: string }): string | null {
  if (!rel || !newer(rel.v, dev.fw)) return null
  return rolloutBucket(dev.id, rel.v) < rel.pct ? rel.v : null
}

let cache: { key: string; rel: FirmwareRelease | null } | null = null

/** Reads the release again only when one of its two files changed. Never throws. */
export function loadRelease(): FirmwareRelease | null {
  const dir = path.resolve(process.env.LOT_FW_DIR || 'hardware/lot-01/release')
  const files = [path.join(dir, 'release.json'), path.join(dir, 'firmware.bin')]
  let key: string
  try {
    key = files.map((f) => { const s = fs.statSync(f); return `${f}:${s.mtimeMs}:${s.size}` }).join('|')
  } catch {
    return null // no release
  }
  if (cache?.key === key) return cache.rel
  let rel: FirmwareRelease | null = null
  try {
    const j = JSON.parse(fs.readFileSync(files[0], 'utf8'))
    const bin = fs.readFileSync(files[1])
    const sha = crypto.createHash('sha256').update(bin).digest('hex')
    if (!VERSION_RE.test(j.v)) throw new Error('bad version')
    if (j.size !== bin.length || j.sha !== sha) throw new Error('release.json does not match firmware.bin')
    if (!/^[0-9a-f]{16,160}$/.test(j.sig)) throw new Error('bad signature field')
    const pct = Number.isFinite(j.pct) ? Math.min(Math.max(j.pct, 0), 100) : 0
    rel = { v: j.v, size: j.size, sha, sig: j.sig, pct, bin }
  } catch (e: any) {
    console.warn(`LOT-01 firmware release ignored: ${e.message}`)
  }
  cache = { key, rel }
  return rel
}
