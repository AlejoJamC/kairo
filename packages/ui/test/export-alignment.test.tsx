import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { IntegrationCard, KairoMarkPlate, Kbd, PropRow, UiProvider } from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('KairoMarkPlate', () => {
  it('names the brand mark', () => {
    renderUi(<KairoMarkPlate label="Kairo" />)
    expect(screen.getByRole('img', { name: 'Kairo' })).toBeTruthy()
  })
})

describe('Kbd', () => {
  it('is decorative and names the command key for the system', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Windows NT 10.0)')
    const { container } = renderUi(<Kbd>⌘K</Kbd>)
    const key = container.querySelector('kbd')!
    expect(key.getAttribute('aria-hidden')).toBe('true')
    expect(key.textContent).toBe('Ctrl+K')
  })
})

describe('PropRow', () => {
  it('pairs the key and the value as a description', () => {
    const { container } = renderUi(<PropRow label="Plan">Pro</PropRow>)
    expect(container.querySelector('dt')?.textContent).toBe('Plan')
    expect(container.querySelector('dd')?.textContent).toBe('Pro')
  })
})

describe('IntegrationCard', () => {
  const labels = { beta: 'BETA', soon: 'Coming soon', connect: 'Connect', connecting: 'Connecting', configure: 'Configure', requestAccess: 'Request access', requested: 'Requested' }

  it('is an article headed by the service, with the dot text only when connected', () => {
    renderUi(<IntegrationCard name="Gmail" initial="G" tileColor="transparent" status="error" errorMessage="It could not connect." labels={labels} />)
    expect(screen.getByRole('article')).toBeTruthy()
    expect(screen.getByRole('heading', { level: 3, name: 'Gmail' })).toBeTruthy()
    expect(screen.queryByText('connected')).toBeNull()
  })
})
