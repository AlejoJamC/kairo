import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { tokens } from '@kairo/tokens'
import { Chip, Citation, IntegrationCard, KairoMarkPlate, Kbd, NavItem, PriorityGlyph, PriorityNameProvider, PropRow, UiProvider } from '../src'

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

describe('PriorityNameProvider', () => {
  it('localizes a priority shown without its text', () => {
    renderUi(
      <PriorityNameProvider value={(level) => `Prioridad ${level}`}>
        <PriorityGlyph priority="P1" label={false} />
      </PriorityNameProvider>,
    )
    expect(screen.getByRole('img', { name: 'Prioridad P1' })).toBeTruthy()
  })
})

describe('Chip touch area', () => {
  it('is widened only for a chip that can be pressed', () => {
    const { container } = renderUi(
      <>
        <Chip onPress={() => {}}>press</Chip>
        <Chip>static</Chip>
      </>,
    )
    expect(container.querySelectorAll('.kairo-ui-touch').length).toBe(1)
  })
})

describe('Citation preview', () => {
  it('shows the source and opens it', () => {
    const onOpen = vi.fn()
    renderUi(<Citation source="KB" label="Source: KB, Refunds" preview={{ title: 'Refunds', state: 'Knowledge article', fragment: 'Five days.', openLabel: 'Open in Knowledge', onOpen }} />)
    fireEvent.click(screen.getByRole('link', { name: 'Source: KB, Refunds' }))
    expect(screen.getByRole('dialog').textContent).toContain('Five days.')
    fireEvent.click(screen.getByRole('button', { name: 'Open in Knowledge' }))
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('NavItem on the rail', () => {
  it.each([
    [false, tokens['text.onAccent']],
    [true, tokens['accent.default']],
  ])('draws the spark in the colour of the item (active: %s)', (active, colour) => {
    const { container } = renderUi(<NavItem icon="spark" label="AI classification" active={active} onPress={() => {}} />)
    expect(container.querySelector('svg')!.getAttribute('fill')).toBe(colour)
  })
})
