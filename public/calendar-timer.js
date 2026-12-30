// Calendar alert timer. Browsers slow the timers of a tab left hidden to about one a minute;
// timers in a worker keep time. Started by src/client/stores/calendar.ts.
// Receives { id, at } (ms epoch) and answers { id } at that moment; { id } alone cancels.
const timers = new Map()

const arm = (id, at) => {
  // setTimeout overflows past 24.8 days; an hour at a time also corrects drift.
  const wait = Math.min(Math.max(0, at - Date.now()), 3600000)
  timers.set(
    id,
    setTimeout(() => {
      if (Date.now() < at) return arm(id, at)
      timers.delete(id)
      self.postMessage({ id })
    }, wait)
  )
}

self.onmessage = ({ data: { id, at } }) => {
  clearTimeout(timers.get(id))
  timers.delete(id)
  if (typeof at === 'number') arm(id, at)
}
