// One AudioContext for every short UI sound (keyboard clicks, game blips,
// chimes, planner clicks). Browsers cap the number of live contexts, and each
// context must be resumed after a user gesture on its own. When all sounds
// share one context, a single gesture unlocks them all, and later sounds start
// with less delay.
// The ambient engine in utils/sound.ts keeps its own context, because it
// closes that context during teardown.

let ctx: AudioContext | null = null

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  try {
    if (!ctx || ctx.state === 'closed') {
      const Ctor = window.AudioContext || (window as any).webkitAudioContext
      if (!Ctor) return null
      ctx = new Ctor()
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null
  }
}
