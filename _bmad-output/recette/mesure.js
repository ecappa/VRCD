;(async () => {
  const frames = () =>
    new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const waitFor = (check) =>
    new Promise((resolve, reject) => {
      const start = performance.now()
      const poll = () => {
        if (check()) resolve()
        else if (performance.now() - start > 3000) reject(Error('Délai de rendu dépassé'))
        else requestAnimationFrame(poll)
      }
      poll()
    })
  const changedCount = (check) =>
    new Promise((resolve, reject) => {
      const observer = new MutationObserver(() => {
        if (!check()) return
        clearTimeout(timeout)
        observer.disconnect()
        resolve()
      })
      const timeout = setTimeout(() => {
        observer.disconnect()
        reject(Error('Le compteur ne reflète pas la recherche'))
      }, 3000)
      observer.observe(document.querySelector('.game-count'), {
        childList: true,
        characterData: true,
        subtree: true
      })
    })
  const count = () => Number(document.querySelector('.game-count').textContent.replace(/\D/g, ''))
  const search = document.querySelector('[aria-label="Rechercher un jeu"]')
  const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set

  await waitFor(() => count() === 3085)
  const tableRows = document.querySelectorAll('.games-table tbody tr').length
  const samples = []
  for (const [query, expected] of [
    ['Alpes', 1],
    ['expedition', 3065],
    ['atelier', 1],
    ['', 3085],
    ['game3084', 1],
    ['expedition', 3065],
    ['quartz', 1],
    ['', 3085],
    ['alpes', 1],
    ['expedition', 3065],
    ['dunes', 1],
    ['', 3085]
  ]) {
    const result = changedCount(() => count() === expected)
    const start = performance.now()
    setValue.call(search, query)
    search.dispatchEvent(new Event('input', { bubbles: true }))
    await result
    await frames()
    samples.push(Number((performance.now() - start).toFixed(1)))
  }

  const switchStart = performance.now()
  document.querySelector('[aria-label="Vue Cartes"]').click()
  await waitFor(() => document.querySelectorAll('.game-card').length > 0)
  await frames()
  const switchMs = Number((performance.now() - switchStart).toFixed(1))
  const ordered = [...samples].sort((a, b) => a - b)
  const p95Ms = ordered[Math.ceil(ordered.length * 0.95) - 1]
  return {
    fixture: 3085,
    viewport: [innerWidth, innerHeight],
    tableRows,
    cards: document.querySelectorAll('.game-card').length,
    domNodes: document.querySelectorAll('*').length,
    searchSamplesMs: samples,
    p95Ms,
    switchMs,
    catalogReadyMs: performance.getEntriesByName('sidedeck:catalog-ready')[0]?.startTime,
    firstContentfulPaintMs: performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    infiniteAnimations: document
      .getAnimations()
      .filter((animation) => !Number.isFinite(animation.effect.getTiming().iterations)).length
  }
})()
