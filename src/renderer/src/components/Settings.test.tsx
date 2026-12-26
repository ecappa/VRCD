// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { setAppearance } from '../design/theme'
import Settings from './Settings'

vi.mock('../hooks/useSettings', () => ({
  useSettings: () => ({
    downloadPath: '',
    extractionPath: '',
    downloadSpeedLimit: 0,
    uploadSpeedLimit: 0
  })
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([
  { language: 'fr', diagnostics: 'Diagnostic', instructions: /mettre SideDeck à jour/ },
  { language: 'en', diagnostics: 'Diagnostics', instructions: /update SideDeck/ }
] as const)(
  'shows SideDeck update instructions in $language',
  ({ language, diagnostics, instructions }) => {
    const updates = {
      onUpdateAvailable: vi.fn(() => vi.fn()),
      startDownload: vi.fn(),
      installUpdate: vi.fn()
    }
    vi.stubGlobal('api', {
      app: {},
      games: { onTrailerScanProgress: vi.fn(() => vi.fn()) },
      updates
    })

    setAppearance({ language })
    render(<Settings />)
    fireEvent.click(screen.getByRole('button', { name: diagnostics }))

    expect(screen.getByText(instructions)).toBeTruthy()
    expect(
      screen.queryByRole('button', { name: /update status|état des mises à jour/i })
    ).toBeNull()
    for (const updateCall of Object.values(updates)) {
      expect(updateCall).not.toHaveBeenCalled()
    }
  }
)
