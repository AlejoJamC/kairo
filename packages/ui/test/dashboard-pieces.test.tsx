import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import {
  AnswerActions,
  AttachmentChip,
  Button,
  CaseCard,
  CaseCardSkeleton,
  CaseDetail,
  ConversationList,
  EscalationStatus,
  GettingStarted,
  MobileBar,
  Moment,
  QueueNotice,
  RelatedDrawer,
  SourceList,
  SuggestedReplyNotice,
  UiProvider,
} from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('AttachmentChip', () => {
  it('names remove and announces why a file was refused', () => {
    const onRemove = vi.fn()
    renderUi(<AttachmentChip name="invoice.pdf" detail="31 MB" error="over 25 MB" removeLabel="Remove invoice.pdf" onRemove={onRemove} />)
    expect(screen.getByRole('alert').textContent).toBe('over 25 MB')
    expect(screen.queryByText('31 MB')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Remove invoice.pdf' }))
    expect(onRemove).toHaveBeenCalled()
  })

  it('has no remove while sending', () => {
    renderUi(<AttachmentChip name="invoice.pdf" disabled removeLabel="Remove invoice.pdf" onRemove={() => {}} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('QueueNotice', () => {
  it('is a status with its action and a dismiss', () => {
    const onAction = vi.fn()
    const onDismiss = vi.fn()
    renderUi(
      <QueueNotice actionLabel="Group" onAction={onAction} dismissLabel="Dismiss" onDismiss={onDismiss}>
        One ticket seems to be about the same issue.
      </QueueNotice>,
    )
    expect(screen.getByRole('status')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Group' }))
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(onAction).toHaveBeenCalled()
    expect(onDismiss).toHaveBeenCalled()
  })

  it('is an alert that cannot be dismissed when something broke', () => {
    renderUi(<QueueNotice tone="bad">support@acme.com was disconnected.</QueueNotice>)
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('SuggestedReplyNotice', () => {
  it('inserts and dismisses', () => {
    const onInsert = vi.fn()
    const onDismiss = vi.fn()
    renderUi(<SuggestedReplyNotice title="Kairo has a reply ready." source="Based on KB-014" insertLabel="Insert" onInsert={onInsert} dismissLabel="Dismiss" onDismiss={onDismiss} />)
    fireEvent.click(screen.getByRole('button', { name: 'Insert' }))
    fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }))
    expect(onInsert).toHaveBeenCalled()
    expect(onDismiss).toHaveBeenCalled()
  })
})

const ANSWER_LABELS = { copy: 'Copy', helpful: 'Helpful', notHelpful: 'Not helpful', regenerate: 'Regenerate', whatWentWrong: 'What went wrong?' }

describe('AnswerActions', () => {
  it('draws only the actions it can perform', () => {
    renderUi(<AnswerActions onCopy={() => {}} sources="2 sources" labels={ANSWER_LABELS} />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getByText('2 sources')).toBeTruthy()
  })

  it('toggles the rating and asks what went wrong', () => {
    const onRate = vi.fn()
    renderUi(<AnswerActions rating="down" onRate={onRate} reasons={[{ id: 'tone', label: 'Not our tone' }]} onReason={() => {}} labels={ANSWER_LABELS} />)
    const down = screen.getByRole('button', { name: 'Not helpful' })
    expect(down.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(down)
    expect(onRate).toHaveBeenCalledWith(null)
    expect(screen.getByRole('group', { name: 'What went wrong?' })).toBeTruthy()
  })
})

describe('Moment', () => {
  it('keeps the whole title and offers one action', () => {
    const onAction = vi.fn()
    renderUi(<Moment title="Your inbox is clear." highlight="clear" text="Kairo keeps reading." actionLabel="See the 4 awaiting" onAction={onAction} />)
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe('Your inbox is clear.')
    fireEvent.click(screen.getByRole('button', { name: 'See the 4 awaiting' }))
    expect(onAction).toHaveBeenCalled()
  })

  it('shows the first ticket on the first entry', () => {
    renderUi(<Moment variant="first" title="Your inbox is now in order." text="30 emails read." actionLabel="Open the first ticket" onAction={() => {}} ticket={{ code: 'KAI-101', subject: 'Duplicate charge', priority: 'P1', confidence: 0.92, confidenceLabel: 'Confidence' }} />)
    expect(screen.getByText('KAI-101')).toBeTruthy()
  })
})

describe('GettingStarted', () => {
  it('is an ordered list that marks the next task', () => {
    const onHide = vi.fn()
    renderUi(
      <GettingStarted
        title="Getting started"
        progress="1/2"
        tasks={[
          { id: 'connect', title: 'Connect support@acme.com', state: 'done' },
          { id: 'order', title: 'Let Kairo order the inbox', state: 'next', onPress: () => {} },
        ]}
        hideLabel="Hide this guide"
        onHide={onHide}
      />,
    )
    const steps = screen.getAllByRole('listitem')
    expect(steps[0]!.getAttribute('aria-current')).toBeNull()
    expect(steps[1]!.getAttribute('aria-current')).toBe('step')
    fireEvent.click(screen.getByRole('button', { name: 'Hide this guide' }))
    expect(onHide).toHaveBeenCalled()
  })
})

describe('EscalationStatus', () => {
  it('says whether it was seen in text and offers both actions', () => {
    renderUi(<EscalationStatus holder={{ label: 'Held by', name: 'Dana Lee', seen: 'Not seen yet' }} reason="Refund above the limit." addContextLabel="Add context" onAddContext={() => {}} removeLabel="Remove escalation" onRemove={() => {}} />)
    expect(screen.getByText('Not seen yet')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Add context' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Remove escalation' })).toBeTruthy()
  })

  it('has no actions on a resolved ticket', () => {
    renderUi(<EscalationStatus readOnlyNotice="This ticket is resolved. Reopen it to escalate it." removeLabel="Remove escalation" onRemove={() => {}} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('RelatedDrawer', () => {
  const groups = [
    { id: 'grouped', title: 'Grouped in this ticket', items: [{ id: 't1', kind: 'similar' as const, code: 'KAI-102', title: 'Same charge', action: { label: 'Separate', onPress: () => {} } }] },
    { id: 'client', title: 'From the same client', items: [], emptyText: 'Nothing else from this client.' },
  ]

  it('is a dialog that says when a group is empty and closes with esc', () => {
    const onClose = vi.fn()
    renderUi(<RelatedDrawer open onClose={onClose} title="Related history" code="KAI-101" closeLabel="Close" groups={groups} />)
    const dialog = screen.getByRole('dialog', { name: 'Related history' })
    expect(within(dialog).getByText('Nothing else from this client.')).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Separate' })).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
  })

  it('draws nothing while closed', () => {
    renderUi(<RelatedDrawer open={false} onClose={() => {}} title="Related history" code="KAI-101" closeLabel="Close" groups={groups} />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('SourceList', () => {
  it('draws nothing when empty unless it is told what to say', () => {
    renderUi(<SourceList title="Sources" items={[]} />)
    expect(screen.queryByText('Sources')).toBeNull()
  })

  it('retries a group that failed', () => {
    const onRetry = vi.fn()
    renderUi(<SourceList title="Sources" items={[]} error={{ message: 'The history could not be loaded.', retryLabel: 'Retry', onRetry }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('ConversationList', () => {
  it('opens from its trigger, picks a conversation and closes', () => {
    const onSelect = vi.fn()
    renderUi(<ConversationList trigger={<Button>History</Button>} title="Previous conversations" items={[{ id: 'c1', question: 'What did we promise?', meta: 'You · today 09:20' }]} onSelect={onSelect} emptyText="There are no conversations on this ticket yet." />)
    fireEvent.click(screen.getByRole('button', { name: 'History' }))
    fireEvent.click(screen.getByText('What did we promise?'))
    expect(onSelect).toHaveBeenCalledWith('c1')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('CaseCard', () => {
  it('reads Added for two seconds after filling the composer', () => {
    vi.useFakeTimers()
    const onPress = vi.fn()
    renderUi(<CaseCard code="KAI-77" title="Duplicate charge" datum={{ kind: 'similarity', value: 0.9, label: 'Similarity' }} use={{ label: 'Use in reply', addedLabel: 'Added', onPress }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Use in reply' }))
    expect(onPress).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Added' })).toBeTruthy()
    act(() => vi.advanceTimersByTime(2000))
    expect(screen.getByRole('button', { name: 'Use in reply' })).toBeTruthy()
  })

  it('never uses a draft article in a reply', () => {
    renderUi(<CaseCard title="Refunds" datum={{ kind: 'draft', label: 'draft' }} read={{ label: 'Read', onPress: () => {} }} use={{ label: 'Use in reply', addedLabel: 'Added', onPress: () => {} }} />)
    expect(screen.queryByRole('button', { name: 'Use in reply' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Read' })).toBeTruthy()
  })
})

describe('MobileBar', () => {
  const entry = (id: string, label: string, active = false) => ({ id, icon: 'triage' as const, label, active, onSelect: vi.fn() })

  it('marks More when the current view is in the sheet, and opens it', () => {
    const clients = entry('clients', 'Clients', true)
    renderUi(<MobileBar label="Main" items={[entry('triage', 'Triage')]} more={{ label: 'More', items: [clients] }} />)
    const more = screen.getByRole('button', { name: 'More' })
    expect(more.getAttribute('aria-current')).toBe('page')
    fireEvent.click(more)
    fireEvent.click(within(screen.getByRole('dialog', { name: 'More' })).getByRole('button', { name: 'Clients' }))
    expect(clients.onSelect).toHaveBeenCalled()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('CaseCardSkeleton', () => {
  it('marks the card as busy while cases are searched', () => {
    const { container } = renderUi(<CaseCardSkeleton />)
    expect(container.querySelector('[aria-busy]')).toBeTruthy()
  })
})

describe('CaseDetail', () => {
  const base = { backLabel: 'All cases', title: 'Duplicate charge' }

  it('shows how it was resolved and goes back', () => {
    const onBack = vi.fn()
    renderUi(
      <CaseDetail
        {...base}
        onBack={onBack}
        steps={{ label: 'How it was resolved', items: ['Checked the charge'] }}
        reply={{ label: 'Reply that was sent', text: 'The charge was reversed.' }}
      />,
    )
    expect(screen.getByRole('heading', { level: 3, name: 'Duplicate charge' })).toBeTruthy()
    expect(screen.getByText('Checked the charge')).toBeTruthy()
    expect(screen.getByText('The charge was reversed.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'All cases' }))
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('does not offer a draft article for the reply', () => {
    renderUi(
      <CaseDetail
        {...base}
        onBack={vi.fn()}
        datum={{ kind: 'draft', label: 'draft' }}
        content="Refunds take five days."
        highlight="five days"
        use={{ label: 'Use in reply', onPress: vi.fn() }}
      />,
    )
    expect(screen.getByText('five days')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Use in reply' })).toBeNull()
  })
})
