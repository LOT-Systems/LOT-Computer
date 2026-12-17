// Checks the browser QR builder (DevicesSettings.tsx buildPairPayload) against the shared vectors
// that firmware/src/pair_payload.h is also tested with (pair_payload_test.cpp).
// Run: node hardware/lot-01/tests/pair_payload.test.mjs
import * as esbuild from 'esbuild'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..')
const out = path.join(root, 'node_modules/.cache/lot01/devices-settings.mjs')
await esbuild.build({
  entryPoints: [path.join(root, 'src/client/components/DevicesSettings.tsx')],
  bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error', jsx: 'automatic',
  plugins: [{ name: 'stub', setup(b) {
    b.onResolve({ filter: /^(#client\/|\.\/ProfileQRCode|react|@nanostores\/react)/ }, (a) => ({ path: a.path, namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export default {};export const memo=(f)=>f;export const useStore=()=>"";export const baseColor=0,accentColor=0,Block=0,Button=0,Input=0,ProfileQRCode=0,jsx=0,jsxs=0,Fragment=0', loader: 'js' }))
  } }],
})
const { buildPairPayload } = await import(out)
const vectors = JSON.parse(fs.readFileSync(path.join(root, 'hardware/lot-01/tests/vectors/pair_payload.json'), 'utf8'))
for (const v of vectors) {
  assert.equal(buildPairPayload(v.token, v.ssid, v.pass), v.payload, v.name)
  console.log('ok', v.name)
}
console.log(`${vectors.length} tests passed`)
