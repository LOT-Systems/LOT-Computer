// The pairing code exactly as Settings → Devices draws it (same builder, same options, same QR library), photographed by a simulated
// LOT-01 camera and read by the firmware's own decoder. Run: node hardware/lot-01/tests/qr_camera.test.mjs   (about 20 s, needs gcc)
import * as esbuild from 'esbuild'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs'
import QRCode from 'qrcode'
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..')
const hw = path.join(root, 'hardware/lot-01')
const tmp = path.join(root, 'node_modules/.cache/lot01')
fs.mkdirSync(tmp, { recursive: true })
const out = path.join(tmp, 'devices-settings-qr.mjs')
await esbuild.build({
  entryPoints: [path.join(root, 'src/client/components/DevicesSettings.tsx')],
  bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error', jsx: 'automatic',
  plugins: [{ name: 'stub', setup(b) {
    b.onResolve({ filter: /^(#client\/|\.\/ProfileQRCode|react)/ }, (a) => ({ path: a.path, namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default {};export const memo=(f)=>f;export const Block=0,Button=0,Input=0,ProfileQRCode=0,jsx=0,jsxs=0,Fragment=0', loader: 'js' }))
  } }],
})
const { buildPairPayload, PAIR_QR } = await import(out)
const LAPTOP = 4.4, PHONE = 6.3 // CSS pixels per mm
const token = 'lot1_' + '0123456789abcdef'.repeat(3)
const grey = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.round(0.3 * r + 0.59 * g + 0.11 * b) }
const code = (name, text, page = '#ffffff', perMm = LAPTOP, o = PAIR_QR) => {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: o.errorCorrectionLevel })
  return `${name}\n${text}\n${modules.size} ${o.margin} ${o.size / perMm} ${grey(o.fgColor)} ${grey(o.bgColor)} ${grey(page)} ${[...modules.data].map((b) => (b ? 1 : 0)).join('')}\n`
}
const wifi = buildPairPayload(token, 'LOT Studio', 'coffee-time')
fs.writeFileSync(path.join(tmp, 'codes.txt'), [
  code('wifi', wifi),
  code('longest', buildPairPayload(token, 'n'.repeat(32), 'p'.repeat(63))),
  code('dark page', wifi, '#000000'),
  code('phone', wifi, '#ffffff', PHONE),
  code('token only', buildPairPayload(token)),
  code('profile', 'https://lot-systems.com/u/vadik'),
  code('old dark theme', wifi, '#000000', LAPTOP, { size: 160, margin: 1, errorCorrectionLevel: 'M', fgColor: '#ffffff', bgColor: '#000000' }),
].join(''))
const fw = path.join(hw, 'firmware'), lib = path.join(fw, 'lib/quirc')
const flags = ['-O2', '-DQUIRC_FLOAT_TYPE=float', '-DQUIRC_USE_TGMATH', '-I' + lib] // same as platformio.ini
const objs = ['quirc', 'identify', 'decode', 'version_db'].map((f) => {
  execFileSync('gcc', [...flags, '-c', path.join(lib, f + '.c'), '-o', path.join(tmp, f + '.o')], { stdio: 'inherit' })
  return path.join(tmp, f + '.o')
})
execFileSync('g++', ['-std=c++11', '-Wall', '-Wextra', '-Werror', '-ffast-math', ...flags, '-O3', '-I' + path.join(fw, 'src'), path.join(hw, 'tests/qr_camera_test.cpp'), ...objs, '-lm', '-o', path.join(tmp, 'qr')], { stdio: 'inherit' })
execFileSync(path.join(tmp, 'qr'), [path.join(tmp, 'codes.txt')], { stdio: 'inherit' })
