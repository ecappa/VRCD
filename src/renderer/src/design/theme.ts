import { transitionView } from './motion'
import { useCallback, useSyncExternalStore } from 'react'

export const appName = 'SideDeck'
const key = 'sidedeck:appearance:v1'
const defaults = {
  mode: 'system' as 'system' | 'light' | 'dark',
  accent: '#2563eb',
  density: 'comfortable' as 'compact' | 'comfortable',
  radius: 8,
  scale: 100,
  motion: 'standard' as 'reduced' | 'standard' | 'rich',
  transparency: 40,
  language: 'fr' as 'fr' | 'en'
}

export type Appearance = typeof defaults
const subscribers = new Set<() => void>()
const darkScheme = window.matchMedia?.('(prefers-color-scheme: dark)')
const systemReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')

function bounded(value: unknown, fallback: number, min: number, max: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback
}

function validated(value: Partial<Appearance>): Appearance {
  return {
    mode: value.mode === 'dark' || value.mode === 'light' ? value.mode : 'system',
    accent:
      typeof value.accent === 'string' && /^#[\da-f]{6}$/i.test(value.accent)
        ? value.accent
        : defaults.accent,
    density: value.density === 'compact' ? 'compact' : 'comfortable',
    radius: bounded(value.radius, defaults.radius, 0, 24),
    scale: bounded(value.scale, defaults.scale, 90, 150),
    motion: value.motion === 'reduced' || value.motion === 'rich' ? value.motion : 'standard',
    transparency: bounded(value.transparency, defaults.transparency, 0, 70),
    language: value.language === 'en' ? 'en' : 'fr'
  }
}

function load(): Appearance {
  try {
    return validated(JSON.parse(localStorage.getItem(key) ?? '{}') ?? {})
  } catch {
    return defaults
  }
}

let preferences = load()
let snapshot = { ...preferences, dark: false }

function apply(): void {
  const dark =
    preferences.mode === 'system' ? Boolean(darkScheme?.matches) : preferences.mode === 'dark'
  const effectiveMotion = systemReducedMotion?.matches ? 'reduced' : preferences.motion
  snapshot = { ...preferences, dark }
  const root = document.documentElement
  root.dataset.sdTheme = dark ? 'dark' : 'light'
  root.dataset.sdDensity = preferences.density
  root.dataset.sdMotion = effectiveMotion
  root.lang = preferences.language === 'fr' ? 'fr-CA' : 'en-CA'
  root.style.setProperty('--sd-accent-setting', preferences.accent)
  root.style.setProperty('--sd-radius', `${preferences.radius}px`)
  root.style.setProperty('--sd-font-scale', `${preferences.scale}%`)
  root.style.setProperty('--sd-overlay-opacity', String(preferences.transparency / 100))
  subscribers.forEach((listener) => listener())
}

apply()
darkScheme?.addEventListener('change', apply)
systemReducedMotion?.addEventListener('change', apply)

export function setAppearance(patch: Partial<Appearance>): void {
  if (patch.mode && patch.mode !== preferences.mode) {
    transitionView(() => saveAppearance(patch))
    return
  }
  saveAppearance(patch)
}

function saveAppearance(patch: Partial<Appearance>): void {
  preferences = validated({ ...preferences, ...patch })
  try {
    localStorage.setItem(key, JSON.stringify(preferences))
  } catch {
    // Apply changes for the current window when storage is unavailable.
  }
  apply()
}

function subscribe(listener: () => void): () => void {
  subscribers.add(listener)
  return () => {
    subscribers.delete(listener)
  }
}

export function useAppearance(): typeof snapshot {
  return useSyncExternalStore(subscribe, () => snapshot)
}

export function useLabels(): (fr: string, en: string) => string {
  const { language } = useAppearance()
  return useCallback((fr, en) => (language === 'fr' ? fr : en), [language])
}
