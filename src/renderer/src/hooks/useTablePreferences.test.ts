import { expect, it } from 'vitest'
import { restoreCatalogSorting } from './useTablePreferences'

const preferences = {
  viewMode: 'table',
  cardSortKey: 'size',
  cardSortDir: 'desc',
  tableSortKey: 'name',
  tableSortDir: 'asc'
} as const

it('restores the stored sort for each layout', () => {
  expect(restoreCatalogSorting(preferences)).toEqual([{ id: 'name', desc: false }])
  expect(restoreCatalogSorting({ ...preferences, viewMode: 'cards' })).toEqual([
    { id: 'size', desc: true }
  ])
})

it('ignores an obsolete stored column', () => {
  expect(restoreCatalogSorting({ ...preferences, tableSortKey: 'old-column' })).toEqual([])
})
