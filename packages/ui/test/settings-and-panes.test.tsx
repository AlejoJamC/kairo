import * as React from 'react'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppShell, ClientPanel, DataTable, NavItem, Pane, SettingsCard, SettingsNav, UiProvider } from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

/** Makes every `min-width` query answer as a window of this width. */
function setWidth(width: number) {
  window.matchMedia = ((query: string) => ({
    matches: width >= Number(/min-width:\s*(\d+)/.exec(query)?.[1] ?? Number.POSITIVE_INFINITY),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
}

const original = window.matchMedia
afterEach(() => {
  cleanup()
  window.matchMedia = original
})

describe('SettingsCard and SettingsNav', () => {
  it('names the card and keeps the sections navigable as a column or as pills', () => {
    for (const width of [1440, 800]) {
      setWidth(width)
      const onPress = vi.fn()
      renderUi(
        <>
          <SettingsNav title="Settings">
            <NavItem variant="settings" icon="panel" label="Workspace" active onPress={onPress} />
          </SettingsNav>
          <SettingsCard aria-label="Password">
            <span>Row</span>
          </SettingsCard>
        </>,
      )
      expect(screen.getByRole('navigation', { name: 'Settings' })).toBeTruthy()
      fireEvent.click(screen.getByRole('button', { name: 'Workspace' }))
      expect(onPress).toHaveBeenCalled()
      // The column has a visible header; the row of pills does not.
      expect(screen.queryByText('Settings') !== null).toBe(width >= 980)
      cleanup()
    }
  })
})

describe('Pane', () => {
  const panes = (open: boolean) => (
    <AppShell sidebar={null}>
      <Pane kind="page" label="List">List</Pane>
      <Pane kind="editor" label="Edit draft" open={open}>Editor</Pane>
    </AppShell>
  )

  it('gives the editor its own column on a wide window', () => {
    setWidth(1440)
    renderUi(panes(false))
    expect(screen.getByRole('complementary', { name: 'Edit draft' })).toBeTruthy()
  })

  it('opens the editor on demand as a drawer and on a phone', () => {
    for (const width of [1100, 390]) {
      setWidth(width)
      const { rerender } = renderUi(panes(false))
      expect(screen.queryByRole('complementary', { name: 'Edit draft' })).toBeNull()
      rerender(<UiProvider>{panes(true)}</UiProvider>)
      expect(screen.getByRole('complementary', { name: 'Edit draft' })).toBeTruthy()
      cleanup()
    }
  })
})

describe('DataTable selection and ClientPanel actions', () => {
  it('marks the selected row', () => {
    renderUi(<DataTable label="Clients" columns={[{ id: 'name', header: 'Name', render: (row: { id: string }) => row.id }]} rows={[{ id: 'Acme' }]} rowKey={(row) => row.id} selectedKey="Acme" onRowClick={() => {}} emptyLabel="None" />)
    expect(screen.getByRole('row', { name: /Acme/ }).getAttribute('aria-selected')).toBe('true')
  })

  it('runs the actions of the record and closes it', () => {
    const onEdit = vi.fn()
    const onClose = vi.fn()
    renderUi(
      <ClientPanel
        labels={{ region: 'Client', close: 'Close' } as React.ComponentProps<typeof ClientPanel>['labels']}
        name="Acme"
        actions={[{ id: 'edit', label: 'Edit', onPress: onEdit }]}
        onClose={onClose}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Edit' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onEdit).toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })
})
