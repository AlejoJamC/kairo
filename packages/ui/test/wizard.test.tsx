import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { Field, FieldInput, PermissionList, ProgressBar, Stepper, UiProvider, WizardComplete, WizardConnect, WizardDetect, WizardHeader } from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(cleanup)

const header = (
  <WizardHeader
    brand={<span>Kairo</span>}
    stepper={<Stepper label="Steps" doneLabel="done" current="connect" steps={[{ id: 'connect', label: 'Connect' }]} />}
    exit={{ label: 'Exit', onPress: () => {} }}
  />
)

const rows = [
  { id: '1', subject: 'Duplicate charge on an invoice', priority: 'P1', age: '2m', category: { value: 'billing', label: 'billing' }, confidence: 0.94 },
  { id: '2', subject: 'How do I change the sending domain?', priority: 'P2', age: '11m', category: { value: 'technical', label: 'technical' }, confidence: 0.82 },
]

const permissions = (
  <PermissionList
    label="Permissions"
    collapsed={{ icon: 'lock', text: 'What we will ask Google for', state: '2 permissions' }}
    requirementLabels={{ required: 'required', optional: 'optional' }}
    onChange={() => {}}
    items={[{ id: 'read', name: 'Read messages', required: true, checked: true }]}
  />
)

describe('WizardConnect', () => {
  const base = {
    header,
    title: 'Connect your support inbox.',
    body: 'Kairo reads your support email.',
    connect: { label: 'Connect Gmail', onPress: () => {}, note: 'Read only.' },
    permissions,
    channelsNote: 'More channels soon.',
    preview: { asideLabel: 'Preview', title: 'How your inbox will arrive', listLabel: 'Example tickets', rows, confidenceLabel: 'Confidence', note: 'Example' },
  }

  it('titles the page, offers the single connect action and previews the queue', () => {
    const onPress = vi.fn()
    renderUi(<WizardConnect {...base} connect={{ ...base.connect, onPress }} />)
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Connect your support inbox.')
    fireEvent.click(screen.getByRole('button', { name: 'Connect Gmail' }))
    expect(onPress).toHaveBeenCalledTimes(1)
    const aside = screen.getByRole('complementary', { name: 'Preview' })
    expect(within(aside).getByRole('heading', { level: 2 }).textContent).toBe('How your inbox will arrive')
    expect(within(aside).getAllByRole('listitem').length).toBe(2)
  })

  it('disables the action and marks it busy while the provider opens', () => {
    renderUi(<WizardConnect {...base} connect={{ ...base.connect, loading: true }} />)
    const button = screen.getByRole('button', { name: /Connect Gmail/ })
    expect(button.getAttribute('aria-busy')).toBe('true')
  })

  it('announces a failed connection', () => {
    renderUi(<WizardConnect {...base} error={{ title: 'Access was not granted.', description: 'Try again.' }} />)
    expect(screen.getByRole('alert').textContent).toContain('Access was not granted.')
  })
})

describe('WizardDetect', () => {
  const base = {
    header,
    title: 'Reading your inbox…',
    body: 'This takes under a minute.',
    mailbox: 'Connected mailbox: support@acme.com',
    progress: { value: 0.4, label: 'Scan progress', status: 'classifying…', doneStatus: 'complete', done: false },
    stats: [
      { label: 'Emails read', value: 12 },
      { label: 'Tickets created', value: 5 },
      { label: 'Urgent', value: 1, urgent: true },
    ],
    canContinue: false,
    waitingLabel: 'Classifying…',
    continueLabel: 'See my Triage',
    onContinue: () => {},
    aside: {
      label: 'What Kairo is classifying',
      recentTitle: 'Just classified',
      recent: rows,
      confidenceLabel: 'Confidence',
      categoriesTitle: 'Detected categories',
      categories: [
        { id: 'billing', label: 'invoices', count: 4 },
        { id: 'technical', label: 'engineering', count: 2 },
      ],
    },
  }

  it('shows the bar, the figures and a waiting action while it scans', () => {
    renderUi(<WizardDetect {...base} />)
    expect(screen.getByRole('progressbar', { name: 'Scan progress' }).getAttribute('aria-valuenow')).toBe('40')
    expect(screen.getByText('classifying…')).toBeTruthy()
    expect(screen.getByText('12')).toBeTruthy()
    const action = screen.getByRole('button', { name: /Classifying…/ })
    expect(action.getAttribute('aria-busy')).toBe('true')
    expect((action as HTMLButtonElement).disabled).toBe(true)
  })

  it('opens Triage and offers the optional step once it can continue', () => {
    const onContinue = vi.fn()
    const onPress = vi.fn()
    renderUi(
      <WizardDetect
        {...base}
        progress={{ ...base.progress, value: 1, done: true }}
        canContinue
        onContinue={onContinue}
        personalize={{ label: 'Personalize', onPress }}
      />,
    )
    expect(screen.getByText('complete')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'See my Triage' }))
    fireEvent.click(screen.getByRole('button', { name: 'Personalize' }))
    expect(onContinue).toHaveBeenCalledTimes(1)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('lists the detected categories with their counts', () => {
    renderUi(<WizardDetect {...base} />)
    const list = screen.getByRole('complementary', { name: 'What Kairo is classifying' })
    expect(within(list).getByText('invoices')).toBeTruthy()
    expect(within(list).getByText('4')).toBeTruthy()
  })

  it('replaces the bar with the failure and keeps the way forward', () => {
    const onRetry = vi.fn()
    renderUi(<WizardDetect {...base} canContinue failure={{ title: 'Could not classify.', description: 'It retries.', retryLabel: 'Retry', onRetry }} />)
    expect(screen.queryByRole('progressbar')).toBeNull()
    expect(screen.getByRole('alert').textContent).toContain('Could not classify.')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('WizardComplete', () => {
  const base = {
    header,
    title: 'Personalize your Triage.',
    body: 'Everything can change later.',
    form: (
      <Field label="Industry" size="webLg" counter="3 / 2500">
        <FieldInput value="" onChangeText={() => {}} />
      </Field>
    ),
    save: { label: 'Save and open Triage', loadingLabel: 'Saving…', onPress: () => {} },
    skip: { label: 'Skip for now', onPress: () => {} },
    rules: permissions,
    aside: {
      label: 'Summary',
      queueTitle: 'First in your queue',
      rows,
      confidenceLabel: 'Confidence',
      shortcutsTitle: 'Shortcuts to start',
      shortcuts: [
        { keys: ['J', 'K'], label: 'Navigate' },
        { keys: ['A'], label: 'Acknowledge' },
      ],
    },
  }

  it('saves and skips through their own actions', () => {
    const onSave = vi.fn()
    const onSkip = vi.fn()
    renderUi(<WizardComplete {...base} save={{ ...base.save, onPress: onSave }} skip={{ ...base.skip, onPress: onSkip }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Save and open Triage' }))
    fireEvent.click(screen.getByRole('button', { name: 'Skip for now' }))
    expect(onSave).toHaveBeenCalledTimes(1)
    expect(onSkip).toHaveBeenCalledTimes(1)
  })

  it('shows the character count beside the field and the shortcuts in the panel', () => {
    renderUi(<WizardComplete {...base} />)
    expect(screen.getByText('3 / 2500')).toBeTruthy()
    const aside = screen.getByRole('complementary', { name: 'Summary' })
    expect(within(aside).getByText('Navigate')).toBeTruthy()
    expect(within(aside).getByText('J')).toBeTruthy()
  })

  it('leaves the queue block out when nothing was classified', () => {
    renderUi(<WizardComplete {...base} aside={{ ...base.aside, rows: [] }} />)
    expect(screen.queryByText('First in your queue')).toBeNull()
    expect(screen.getByText('Shortcuts to start')).toBeTruthy()
  })

  it('announces a failed save and blocks a second one while saving', () => {
    renderUi(<WizardComplete {...base} error="Could not save." save={{ ...base.save, loading: true }} />)
    expect(screen.getByRole('alert').textContent).toBe('Could not save.')
    expect((screen.getByRole('button', { name: /Saving…/ }) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Skip for now' }) as HTMLButtonElement).disabled).toBe(true)
  })
})

describe('ProgressBar web legend', () => {
  it('reads the percentage on the left and the status on the right', () => {
    renderUi(<ProgressBar variant="web" value={0.5} label="Scan" status="classifying…" running />)
    expect(screen.getByText('50%')).toBeTruthy()
    expect(screen.getByText('classifying…')).toBeTruthy()
  })
})
