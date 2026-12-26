import { flushSync } from 'react-dom'

export function motionDuration(): number {
  if (
    document.documentElement.dataset.sdMotion === 'reduced' ||
    window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  )
    return 0
  return document.documentElement.dataset.sdMotion === 'rich' ? 200 : 150
}

export function transitionView(update: () => void): void {
  if (!motionDuration() || !document.startViewTransition) {
    update()
    return
  }
  document.startViewTransition(() => flushSync(update))
}
