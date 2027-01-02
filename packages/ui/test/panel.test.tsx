import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { CellGrid, MutedNote, PanelCard, PanelColumns, PanelHeading, UiProvider } from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(cleanup)

describe('panels', () => {
  it('titles a section with its note and controls', () => {
    renderUi(
      <PanelHeading title="Accounts" note="Last 7 days">
        <button type="button">Export</button>
      </PanelHeading>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Accounts' })).toBeTruthy()
    expect(screen.getByText('Last 7 days')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Export' })).toBeTruthy()
  })

  it('names the card by its title and keeps every column', () => {
    renderUi(
      <PanelColumns>
        {[
          <PanelCard key="a" title="Runs">
            <MutedNote>No runs yet.</MutedNote>
          </PanelCard>,
          <PanelCard key="b" title="Errors">
            <MutedNote>No errors.</MutedNote>
          </PanelCard>,
        ]}
      </PanelColumns>,
    )
    expect(screen.getByLabelText('Runs')).toBeTruthy()
    expect(screen.getByLabelText('Errors')).toBeTruthy()
    expect(screen.getByText('No runs yet.')).toBeTruthy()
  })
})

describe('CellGrid', () => {
  it('draws one cell per item under a single name', () => {
    renderUi(<CellGrid label="2 of 3 processed" colors={['green', 'red', 'gray']} />)
    expect(screen.getByRole('img', { name: '2 of 3 processed' }).children).toHaveLength(3)
  })
})
