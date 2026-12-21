import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { AuthCard, HandoffShell, InvitationSummary, NewPasswordCard, ProgressSteps, StatusPanel, checkPassword, UiProvider, WorkspaceTile } from '../src'

const renderUi = (node: ReactElement) => render(<UiProvider>{node}</UiProvider>)
afterEach(cleanup)

describe('access pages', () => {
  it('asks a question before the underlined fallback link of the hand-off', () => {
    renderUi(<ProgressSteps title="Opening" doneLabel="ready" steps={[{ id: 'a', label: 'Verify', status: 'active' }]} fallback={{ question: 'Not moving?', label: 'Continue', href: '/app' }} />)
    expect(screen.getByRole('list').tagName).toBe('OL')
    expect(screen.getByText('Continue').getAttribute('href')).toBe('/app')
    expect(screen.getByText(/Not moving\?/)).toBeTruthy()
  })

  it('frames the hand-off with brand, footer links and copyright', () => {
    renderUi(
      <HandoffShell brand={<span>Acme</span>} links={[{ label: 'Terms', href: '/terms' }]} copyright="© Acme">
        content
      </HandoffShell>,
    )
    expect(screen.getByText('Terms').getAttribute('href')).toBe('/terms')
    expect(screen.getByText('© Acme')).toBeTruthy()
  })

  it('lists the facts of an invitation and offers the second provider', () => {
    const onPress = vi.fn()
    renderUi(
      <AuthCard sheet mark={<WorkspaceTile name="acme" />} title="Join Acme" submitLabel="Accept" onSubmit={vi.fn()} secondary={{ id: 'google', label: 'Accept with Google', onPress }}>
        <InvitationSummary rows={[{ label: 'Role', value: 'Agent', chip: true }]} />
      </AuthCard>,
    )
    expect(screen.getByText('AC')).toBeTruthy()
    expect(screen.getByText('Role').tagName).toBe('DT')
    fireEvent.click(screen.getByRole('button', { name: 'Accept with Google' }))
    expect(onPress).toHaveBeenCalled()
  })

  it('shows the note of a neutral status panel', () => {
    renderUi(<StatusPanel title="Expired" description="Ask again." note="client@outside.com" action={{ label: 'Sign in', onPress: vi.fn() }} />)
    expect(screen.getByText('client@outside.com')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('checkPassword', () => {
  it('needs eight characters, a letter, a number and a matching confirmation', () => {
    expect(checkPassword('abcdefgh', 'abcdefgh').ready).toBe(false);
    expect(checkPassword('abcdefg1', 'abcdefg2').ready).toBe(false);
    expect(checkPassword('abcdefg1', 'abcdefg1')).toMatchObject({ ready: true, score: 3 });
    expect(checkPassword('abcdefghij12', '').score).toBe(4);
    expect(checkPassword('', '').score).toBe(0);
  });
});

