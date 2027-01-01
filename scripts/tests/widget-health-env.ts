/** Minimal browser surface for loading client stores in Node. */

export const memory = new Map<string, string>()
export const env = globalThis as any

env.window = env
env.localStorage = {
  getItem: (k: string) => memory.get(k) ?? null,
  setItem: (k: string, v: string) => void memory.set(k, String(v)),
  removeItem: (k: string) => void memory.delete(k),
  clear: () => memory.clear(),
}

// What older builds left behind: newest first, with ambient noise
const HOUR = 60 * 60 * 1000
const now = Date.now()
memory.set('intention-signals', JSON.stringify([
  { timestamp: now - 1 * HOUR, source: 'mood', signal: 'calm' },
  { timestamp: now - 2 * HOUR, source: 'calculator', signal: 'quantum_random' },
  { timestamp: now - 3 * HOUR, source: 'planner', signal: 'plan_set' },
]))
