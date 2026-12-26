// @vitest-environment jsdom

import { act, render, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { DownloadItem } from '@shared/types'
import { useCatalogDownloads, useDownload } from '../hooks/useDownload'
import { DownloadProvider } from './DownloadProvider'

const transfer = {
  releaseName: 'test-release',
  gameName: 'Test',
  status: 'Downloading',
  progress: 10
} as DownloadItem

afterEach(() => vi.unstubAllGlobals())

it('keeps high-frequency transfer updates out of catalog consumers', async () => {
  const received: { update: (queue: DownloadItem[]) => void } = { update: () => {} }
  vi.stubGlobal('api', {
    downloads: {
      getQueue: async () => [transfer],
      getStorageStatus: async () => ({ path: '', state: 'available', error: null, code: null }),
      onQueueUpdated: (callback: typeof received.update) => {
        received.update = callback
        return () => {}
      },
      onStorageStatusChanged: () => () => {}
    },
    app: { showNotification: vi.fn() }
  })

  const renderCatalog = vi.fn()
  const renderProgress = vi.fn()

  function Catalog(): null {
    renderCatalog(useCatalogDownloads().queue[0]?.status)
    return null
  }

  function Progress(): null {
    renderProgress(useDownload().queue[0]?.progress)
    return null
  }

  render(<DownloadProvider><Catalog /><Progress /></DownloadProvider>)

  await waitFor(() => expect(renderProgress).toHaveBeenLastCalledWith(10))
  renderCatalog.mockClear()
  act(() => received.update([{ ...transfer, progress: 11 }]))
  expect(renderProgress).toHaveBeenLastCalledWith(11)
  expect(renderCatalog).not.toHaveBeenCalled()

  act(() => received.update([{ ...transfer, status: 'Completed', progress: 100 }]))
  expect(renderCatalog).toHaveBeenLastCalledWith('Completed')
})
