/**
 * LOT-FM-001 line 023 / CARD, MANIFEST, PRINTED — send cards to paper, one per page.
 * Print rules live in index.css (#ration-print). textContent only: member text is never markup.
 */
const cleanUp = () => {
  document.getElementById('ration-print')?.remove()
  document.documentElement.classList.remove('printing-ration')
}

export const printCards = async (cards: string[]): Promise<void> => {
  cleanUp()
  if (!cards.length) return
  const sheet = document.createElement('div')
  sheet.id = 'ration-print'
  for (const card of cards) {
    const pre = document.createElement('pre')
    pre.textContent = card
    sheet.appendChild(pre)
  }
  // The column grid depends on the face: wait for it, but a font failure must not stop the print.
  await document.fonts?.load("700 12px 'LOT Ration'").catch(() => undefined)
  document.body.appendChild(sheet)
  document.documentElement.classList.add('printing-ration')
  // afterprint, not the return of print(): mobile browsers return before the page is captured.
  window.addEventListener('afterprint', cleanUp, { once: true })
  window.print()
}
