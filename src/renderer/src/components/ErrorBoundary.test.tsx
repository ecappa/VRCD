// @vitest-environment jsdom

import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

it('recovers a failed render on retry', () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
  let broken = true

  function View(): React.JSX.Element {
    if (broken) throw new Error('Fixture')
    return <p>Ready</p>
  }

  try {
    render(
      <ErrorBoundary>
        <View />
      </ErrorBoundary>
    )
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(consoleError).toHaveBeenCalledWith(
      '[SideDeck]',
      expect.objectContaining({ message: 'Fixture' }),
      expect.stringContaining('View')
    )
    broken = false
    fireEvent.click(screen.getByRole('button', { name: /try again|réessayer/i }))
    expect(screen.getByText('Ready')).toBeTruthy()
  } finally {
    consoleError.mockRestore()
  }
})
