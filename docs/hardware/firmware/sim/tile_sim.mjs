// LOT Tile desktop simulator — speaks the /api/device/v1 protocol. Node 18+.
// Usage: LOT_BASE=http://localhost:4400/api/device/v1 LOT_TOKEN=xxx node tile_sim.mjs
// Keys: c = Copy, q = quit.
const BASE = process.env.LOT_BASE || 'https://lot-systems.com/api/device/v1'
const TOKEN = process.env.LOT_TOKEN
if (!TOKEN) { console.error('Set LOT_TOKEN (pair first via POST /pair).'); process.exit(1) }
const H = { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' }
let since = 0, current = null, poll = 10

const screen = (s) => console.log(`\n┌${'─'.repeat(18)}┐\n│ ${String(s).slice(0, 16).padEnd(16)} │\n└${'─'.repeat(18)}┘`)

async function inbox() {
  const r = await fetch(`${BASE}/inbox?since=${since}`, { headers: H })
  if (!r.ok) return screen(`Offline. ${r.status}`)
  const j = await r.json()
  poll = Math.min(j.p || 600, 30) // sim polls faster
  for (const m of j.m || []) { current = m; since = m.i; screen(m.x) }
}
async function copy() {
  if (!current) return screen('Nothing to copy.')
  const r = await fetch(`${BASE}/copy`, { method: 'POST', headers: H, body: JSON.stringify({ i: current.i }) })
  screen(r.ok ? 'Copied.' : `Error ${r.status}`)
}
process.stdin.setRawMode?.(true); process.stdin.resume()
process.stdin.on('data', (k) => { const c = k.toString(); if (c === 'c') copy(); if (c === 'q' || c === '\u0003') process.exit(0) })
screen('LOT Tile sim.')
const loop = async () => { await inbox().catch((e) => screen('Offline.')); setTimeout(loop, poll * 1000) }
loop()
