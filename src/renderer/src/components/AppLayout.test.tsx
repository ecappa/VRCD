// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { StatusBar } from './AppLayout'

vi.mock('../hooks/useAdb', () => ({ useAdb: () => ({}) }))
vi.mock('../hooks/useGames', () => ({ useGames: () => ({}) }))
vi.mock('../hooks/useDownload', () => ({
  useDownload: () => ({ queue: [{ status: 'Downloading' }] })
}))
vi.mock('../hooks/useUpload', () => ({ useUpload: () => ({ queue: [] }) }))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('opens the close confirmation while busy, ignores a detached dialog and unsubscribes', () => {
  const unsubscribe = vi.fn()
  const confirmClose = vi.fn()
  const onCloseRequested = vi.fn<(listener: () => void) => () => void>(() => unsubscribe)
  vi.stubGlobal('api', { app: { confirmClose, onCloseRequested } })

  const { unmount } = render(<StatusBar />)
  const dialog = screen.getByRole<HTMLDialogElement>('dialog', { hidden: true })
  const showModal = vi.fn(() => {
    dialog.open = true
  })
  dialog.showModal = showModal

  const requestClose = onCloseRequested.mock.calls[0][0]
  const parent = dialog.parentElement!
  dialog.remove()
  try {
    requestClose()
    expect(showModal).not.toHaveBeenCalled()
  } finally {
    parent.append(dialog)
  }

  requestClose()
  requestClose()
  expect(showModal).toHaveBeenCalledTimes(1)
  expect(confirmClose).not.toHaveBeenCalled()
  unmount()
  expect(unsubscribe).toHaveBeenCalledTimes(1)
})
