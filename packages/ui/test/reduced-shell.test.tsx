import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { AccountMenu, Composer, Kbd, KeyboardCommandsContext, MobileBar, Sidebar, StatusBar, Tooltip, UiProvider } from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)
const withoutKeyboard = (ui: ReactElement) => renderUi(<KeyboardCommandsContext.Provider value={false}>{ui}</KeyboardCommandsContext.Provider>)

afterEach(cleanup)

describe('the shell while the sidebar is off', () => {
  it('keeps only collapsing and the account on the rail', () => {
    renderUi(<Sidebar collapsed={false} onToggleCollapsed={vi.fn()} groups={[]} account={<button type="button">Acme</button>} labels={{ nav: 'Sidebar', collapse: 'Collapse', expand: 'Expand', language: 'Language' }} />)
    expect(screen.getByText('Kairo')).toBeTruthy()
    expect(screen.getAllByRole('button').map((button) => button.getAttribute('aria-label') ?? button.textContent)).toEqual(['Collapse', 'Acme'])
  })

  it('offers only signing out in the account menu', () => {
    const onSignOut = vi.fn()
    renderUi(<AccountMenu name="Acme" onSignOut={onSignOut} open onOpenChange={vi.fn()} labels={{ account: 'Account', signOut: 'Sign out' }} />)
    expect(screen.queryByRole('radio')).toBeNull()
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Sign out'])
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalledOnce()
  })

  it('keeps the name of the app and the way out on the phone', () => {
    const onSignOut = vi.fn()
    renderUi(<MobileBar label="Main" reduced={{ accountName: 'Acme', signOutLabel: 'Sign out', onSignOut }} />)
    expect(screen.getByText('Kairo')).toBeTruthy()
    expect(screen.getByText('Acme')).toBeTruthy()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalledOnce()
  })
})

describe('keyboard commands off', () => {
  it('draws no key hints', () => {
    const { container } = withoutKeyboard(
      <>
        <Kbd>K</Kbd>
        <Tooltip label="Hide" shortcut="⌘J"><button type="button">Hide</button></Tooltip>
        <StatusBar label="Status" shortcuts={[{ keys: 'J K', label: 'Navigate' }]} pinned={[{ keys: '⌘ K', label: 'Commands' }]} />
      </>,
    )
    expect(container.querySelector('kbd')).toBeNull()
    expect(screen.queryByText('Navigate')).toBeNull()
    expect(screen.queryByText('Commands')).toBeNull()
  })

  it('ignores the send combination of the composer and keeps it with commands on', () => {
    const labels = { reply: 'Reply', note: 'Note', field: 'Message', send: 'Send', sendNote: 'Add note', retry: 'Retry', options: 'More send options' }
    for (const [keyboard, calls] of [[false, 0], [true, 1]] as const) {
      const onSend = vi.fn()
      renderUi(
        <KeyboardCommandsContext.Provider value={keyboard}>
          <Composer mode="reply" onModeChange={vi.fn()} value="hello" onChange={vi.fn()} onSend={onSend} labels={labels as never} />
        </KeyboardCommandsContext.Provider>,
      )
      fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', metaKey: true })
      expect(onSend).toHaveBeenCalledTimes(calls)
      cleanup()
    }
  })
})
