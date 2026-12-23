import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState, type ReactElement } from 'react'
import {
  Bold,
  Button,
  ActionCard,
  AssistantHeader,
  ContextSources,
  AskBox,
  AssistantTurn,
  Citation,
  DraftCard,
  NextStep,
  TicketBrief,
  NoteCard, NotesHeader,
  NotificationRow,
  ThreadMessage,
  TicketRow,
  Bullet,
  ConfidenceRing,
  FollowUps,
  InlineCode,
  MentionMark,
  PasswordStrength,
  ProgressBar,
  PromptStarters,
  SentimentFace,
  SlaIndicator,
  SlaScale,
  SourceList,
  StatusChip,
  Toast,
  UiProvider,
} from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(cleanup)

describe('SentimentFace', () => {
  it.each(['vector', 'emoji', 'text'] as const)('shares one accessible name in the %s variant', (variant) => {
    renderUi(<SentimentFace sentiment="frustrated" variant={variant} label="Sentiment: frustrated" word="frustrated" />)
    expect(screen.getByTitle('Sentiment: frustrated')).toBeTruthy()
  })

  it('draws brows only for aggressive and nothing without a value', () => {
    const { container, rerender } = renderUi(<SentimentFace sentiment="aggressive" label="Sentiment: aggressive" />)
    expect(container.querySelectorAll('path').length).toBe(2)
    rerender(
      <UiProvider>
        <SentimentFace sentiment="positive" label="Sentiment: positive" />
      </UiProvider>,
    )
    expect(container.querySelectorAll('path').length).toBe(1)
    rerender(
      <UiProvider>
        <SentimentFace sentiment={null} label="none" />
      </UiProvider>,
    )
    expect(container.querySelector('svg')).toBeNull()
  })

  it('shows the emoji and the word', () => {
    const { rerender } = renderUi(<SentimentFace sentiment="positive" variant="emoji" label="Sentiment: positive" />)
    expect(screen.getByText('🙂')).toBeTruthy()
    rerender(
      <UiProvider>
        <SentimentFace sentiment="neutral" variant="text" label="Sentiment: neutral" word="neutral" />
      </UiProvider>,
    )
    expect(screen.getByText('neutral')).toBeTruthy()
  })
})

describe('ConfidenceRing', () => {
  it('names the graphic with its value and colors the arc by band', () => {
    const colors = (value: number) => {
      const { container, unmount } = renderUi(<ConfidenceRing value={value} label="Confidence" />)
      const arc = container.querySelectorAll('circle')[1]!.getAttribute('stroke')
      unmount()
      return arc
    }
    const high = colors(0.95)
    const mid = colors(0.8)
    const low = colors(0.4)
    expect(new Set([high, mid, low]).size).toBe(3)
    renderUi(<ConfidenceRing value={0.73} label="Confidence" />)
    expect(screen.getByRole('img', { name: 'Confidence 0.73' })).toBeTruthy()
  })

  it('shows the dotted no-data ring and the numeric dash', () => {
    const { container, rerender } = renderUi(<ConfidenceRing value={null} label="Confidence" noDataLabel="no data" />)
    expect(screen.getByRole('img', { name: 'Confidence no data' })).toBeTruthy()
    expect(container.querySelector('circle')?.getAttribute('stroke-dasharray')).toBeTruthy()
    rerender(
      <UiProvider>
        <ConfidenceRing value={undefined} variant="numeric" label="Confidence" />
      </UiProvider>,
    )
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('shows the number with two decimals in the numeric and graphic-with-value variants', () => {
    const { rerender } = renderUi(<ConfidenceRing value={0.5} variant="numeric" label="Confidence" />)
    expect(screen.getByText('0.50')).toBeTruthy()
    rerender(
      <UiProvider>
        <ConfidenceRing value={0.9} showValue label="Confidence" />
      </UiProvider>,
    )
    expect(screen.getByText('0.90')).toBeTruthy()
  })
})

describe('ProgressBar', () => {
  it('exposes its progress and shows the legend', () => {
    renderUi(<ProgressBar value={0.4} label="Scan" status="classifying…" running />)
    const bar = screen.getByRole('progressbar', { name: 'Scan' })
    expect(bar.getAttribute('aria-valuenow')).toBe('40')
    expect(bar.getAttribute('aria-valuemax')).toBe('100')
    expect(screen.getByRole('status').textContent).toContain('40%')
  })

  it('clamps out-of-range values and shows the failure', () => {
    const { rerender } = renderUi(<ProgressBar value={2} label="Scan" />)
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100')
    rerender(
      <UiProvider>
        <ProgressBar value={0.3} label="Scan" error="Scan failed" />
      </UiProvider>,
    )
    expect(screen.getByRole('status').textContent).toBe('Scan failed')
  })
})

describe('PasswordStrength', () => {
  const requirements = [
    { label: 'At least 8 characters', met: true },
    { label: 'A number', met: false },
    { label: 'Passwords match', met: false, failed: true },
  ]

  it('lists every requirement and the strength word', () => {
    renderUi(<PasswordStrength score={2} scoreLabel="fair" requirements={requirements} />)
    expect(screen.getByText('fair')).toBeTruthy()
    expect(screen.getAllByRole('listitem').length).toBe(3)
  })

  it('hides the bars from assistive technology and marks a failed requirement with an x', () => {
    const { container } = renderUi(<PasswordStrength score={4} scoreLabel="strong" requirements={requirements} id="rules" />)
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
    expect(container.querySelector('#rules')).toBeTruthy()
    expect(screen.getByText('Passwords match').closest('li')?.querySelector('svg')).toBeTruthy()
  })
})

describe('Toast', () => {
  it('is a status with a close button and an optional action', () => {
    const onClose = vi.fn()
    const onAction = vi.fn()
    renderUi(
      <Toast closeLabel="Close" onClose={onClose} actionLabel="Undo" onAction={onAction}>
        Ticket resolved
      </Toast>,
    )
    expect(screen.getByRole('status').textContent).toContain('Ticket resolved')
    fireEvent.click(screen.getByRole('button', { name: 'Undo' }))
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(onAction).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('has an error tone with a retry', () => {
    renderUi(
      <Toast tone="error" closeLabel="Close" onClose={() => {}} actionLabel="Retry" onAction={() => {}}>
        Could not save
      </Toast>,
    )
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
  })
})

describe('SourceList', () => {
  it('renders nothing without rows', () => {
    const { container } = renderUi(<SourceList title="Sources" items={[]} />)
    expect(container.textContent).toBe('')
  })

  it('makes rows that open into buttons and leaves the others static', () => {
    const onOpen = vi.fn()
    renderUi(
      <SourceList
        title="Sources"
        items={[
          { id: 't', kind: 'ticket', code: 'KAI-101', title: 'Export fails', meta: 'open', onOpen },
          { id: 'c', kind: 'client', title: 'Acme' },
        ]}
      />,
    )
    expect(screen.getByText('Sources')).toBeTruthy()
    expect(screen.getAllByRole('button').length).toBe(1)
    fireEvent.click(screen.getByRole('button', { name: /Export fails/ }))
    expect(onOpen).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Acme')).toBeTruthy()
  })
})

describe('PromptStarters and FollowUps', () => {
  const starters = [
    { id: 'summary', icon: 'summary' as const, text: 'Summarize this ticket' },
    { id: 'draft', icon: 'draft' as const, text: 'Draft a first response' },
  ]

  it('sends the chosen starter and shows a spinner on the pending one', () => {
    const onPick = vi.fn()
    const { container } = renderUi(<PromptStarters title="Suggestions" items={starters} onPick={onPick} pendingId="draft" />)
    fireEvent.click(screen.getByRole('button', { name: /Summarize/ }))
    expect(onPick).toHaveBeenCalledWith('summary')
    expect(container.querySelectorAll('.kairo-ui-spin').length).toBe(1)
  })

  it('disables follow-ups while the AI answers', () => {
    const onPick = vi.fn()
    renderUi(<FollowUps items={[{ id: 'short', text: 'Make it shorter' }]} onPick={onPick} disabled />)
    const pill = screen.getByRole('button', { name: /shorter/ }) as HTMLButtonElement
    expect(pill.disabled).toBe(true)
    fireEvent.click(pill)
    expect(onPick).not.toHaveBeenCalled()
  })
})

describe('StatusChip', () => {
  const options = [
    { status: 'open' as const, label: 'Open' },
    { status: 'resolved' as const, label: 'Resolved' },
  ]

  it('opens a menu with the current status marked and reports a change', () => {
    const onChange = vi.fn()
    renderUi(<StatusChip status="open" options={options} onChange={onChange} menuLabel="Change status" />)
    fireEvent.click(screen.getByRole('button', { name: /Open/ }))
    expect(screen.getByRole('menuitemradio', { name: 'Open' }).getAttribute('aria-checked')).toBe('true')
    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Resolved' }))
    expect(onChange).toHaveBeenCalledWith('resolved')
  })

  it('is read-only with a lock for a final status', () => {
    renderUi(<StatusChip status="resolved" options={options} onChange={() => {}} menuLabel="m" readOnly readOnlyLabel="Read only" />)
    expect(screen.getByText('Read only')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('keeps showing the chosen status, disabled, while it is saved', () => {
    renderUi(<StatusChip status="resolved" options={options} onChange={() => {}} menuLabel="Status" updating />)
    const chip = screen.getByRole('button', { name: 'Status: Resolved' })
    expect((chip as HTMLButtonElement).disabled).toBe(true)
    expect(chip.getAttribute('aria-busy')).toBe('true')
  })

  it('shows the message time as a time element with the exact date', () => {
    const { container } = renderUi(
      <ThreadMessage variant="initial" avatar={null} name="Acme" time={{ label: '2h', iso: '2026-01-02T10:00:00Z', exact: '2 January 10:00' }}>
        Hello
      </ThreadMessage>,
    )
    const time = container.querySelector('time')
    expect(time?.getAttribute('datetime')).toBe('2026-01-02T10:00:00Z')
    expect(time?.getAttribute('title')).toBe('2 January 10:00')
  })
})

describe('SlaIndicator', () => {
  it('shows the compact time with a title', () => {
    renderUi(<SlaIndicator variant="compact" time="48m" title="SLA" />)
    expect(screen.getByTitle('SLA').textContent).toContain('48m')
  })

  it('shows the full label and the elapsed bar', () => {
    const { container } = renderUi(<SlaIndicator variant="full" label="SLA overdue by 30m" progress={0.5} />)
    expect(screen.getByText('SLA overdue by 30m')).toBeTruthy()
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })
})

describe('rich text marks', () => {
  it('keeps semantic tags', () => {
    renderUi(
      <p>
        <Bold>bold</Bold> <InlineCode>KAI-1</InlineCode> <MentionMark self>@Ana</MentionMark>
      </p>,
    )
    expect(screen.getByText('bold').tagName).toBe('STRONG')
    expect(screen.getByText('KAI-1').tagName).toBe('CODE')
    expect(screen.getByText('@Ana')).toBeTruthy()
  })

  it('draws a bullet with a decorative dot', () => {
    const { container } = renderUi(<Bullet>point</Bullet>)
    expect(screen.getByText('point')).toBeTruthy()
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })
})

describe('TicketRow compact', () => {
  const row = { variant: 'compact' as const, subject: 'Duplicate charge on invoice', priority: 'P1', age: '2m', category: { value: 'billing', label: 'billing' }, confidence: 0.94, confidenceLabel: 'Confidence' }

  it('is a list item, not a control, and reads priority, subject, age, category and confidence', () => {
    renderUi(
      <ul aria-label="Recently classified">
        <TicketRow {...row} />
      </ul>,
    )
    expect(screen.queryByRole('button')).toBeNull()
    const item = screen.getByRole('listitem')
    expect(item.textContent).toContain('P1, ')
    expect(item.textContent).toContain('Duplicate charge on invoice')
    expect(item.textContent).toContain('2m')
    expect(item.textContent).toContain('billing')
    expect(item.textContent).toContain('0.94')
  })

  it('has no id and no sender', () => {
    renderUi(
      <ul>
        <TicketRow {...row} />
      </ul>,
    )
    expect(screen.queryByText(/KAI-/)).toBeNull()
  })

  it('shows a dash when the confidence has no value', () => {
    renderUi(
      <ul>
        <TicketRow {...row} confidence={null} />
      </ul>,
    )
    expect(screen.getByRole('listitem').textContent).toContain('—')
  })
})

describe('TicketRow', () => {
  const base = { code: 'KAI-101', subject: 'Export fails', age: '12m', sender: 'Dana', onPress: () => {} }

  it('is a button named by id and subject that reports selection and presses', () => {
    const onPress = vi.fn()
    renderUi(<TicketRow {...base} selected onPress={onPress} priority="P1" />)
    const row = screen.getByRole('button', { name: 'KAI-101 Export fails' })
    expect(row.getAttribute('aria-selected')).toBe('true')
    fireEvent.click(row)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('shows the signals of line two with titles', () => {
    renderUi(
      <TicketRow
        {...base}
        sentiment="frustrated"
        sentimentLabel="Sentiment: frustrated"
        mention={{ label: 'Mentions you' }}
        notes={{ count: 2, label: '2 notes' }}
        messageCount={{ count: 4, label: '4 messages' }}
        confidence={0.8}
        confidenceLabel="Confidence"
      />,
    )
    expect(screen.getByTitle('Sentiment: frustrated')).toBeTruthy()
    expect(screen.getByLabelText('Mentions you')).toBeTruthy()
    expect(screen.getByTitle('2 notes').textContent).toContain('2')
    expect(screen.getByTitle('4 messages')).toBeTruthy()
    expect(screen.getByTitle('Confidence 0.80')).toBeTruthy()
  })

  it('replaces the confidence with an alert icon when classification failed', () => {
    renderUi(<TicketRow {...base} confidence={0.9} failedLabel="Classification failed" />)
    expect(screen.getByRole('img', { name: 'Classification failed' })).toBeTruthy()
    expect(screen.queryByRole('img', { name: /Confidence/ })).toBeNull()
  })

  it('renders the optional third line and the leading control', () => {
    renderUi(<TicketRow {...base} leading={<input type="checkbox" aria-label="Select" />} footer={<span>Last reply</span>} />)
    expect(screen.getByLabelText('Select')).toBeTruthy()
    expect(screen.getByText('Last reply')).toBeTruthy()
  })
})

describe('NoteCard', () => {
  it('shows the author, time and body', () => {
    renderUi(<NoteCard author="Sam" authorName="Sam Agent" time="10:02" hint="See in the thread" label="Note by Sam" onPress={() => {}}>Check the invoice</NoteCard>)
    expect(screen.getByText('Sam')).toBeTruthy()
    expect(screen.getByText('10:02')).toBeTruthy()
    expect(screen.getByText('Check the invoice')).toBeTruthy()
  })

  it('is a named button that says the unread mention in text and jumps to the thread', () => {
    const onPress = vi.fn()
    renderUi(
      <NoteCard author="Sam" time="10:42" unread mentionedYouLabel="Mentioned you" label="Note by Sam, 10:42: body. See in the thread" hint="See in the thread" onPress={onPress}>
        body
      </NoteCard>,
    )
    expect(screen.getByText('Mentioned you')).toBeTruthy()
    const card = screen.getByRole('button', { name: 'Note by Sam, 10:42: body. See in the thread' })
    // A native button, so Enter and Space press it without handlers of its own.
    expect(card.tagName).toBe('BUTTON')
    fireEvent.click(card)
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('NotesHeader', () => {
  it('offers a new note only when there is an action', () => {
    const onPress = vi.fn()
    renderUi(<NotesHeader title="2 notes on this ticket" action={{ label: 'New note', shortcut: 'N', onPress }} />)
    fireEvent.click(screen.getByRole('button', { name: 'New note' }))
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})

describe('ThreadMessage', () => {
  it('is an article with author, tag, meta and body', () => {
    const { container } = renderUi(
      <ThreadMessage variant="reply" avatar={<span>A</span>} name="Support" tag={<span>reply · sent</span>} meta="10:00">
        Hello
      </ThreadMessage>,
    )
    expect(container.querySelector('article')).toBeTruthy()
    expect(screen.getByText('Support')).toBeTruthy()
    expect(screen.getByText('reply · sent')).toBeTruthy()
    expect(screen.getByText('Hello')).toBeTruthy()
  })

  it('explains a missing body', () => {
    renderUi(
      <ThreadMessage variant="initial" avatar={<span>D</span>} name="Dana" missingBody="The message has no body" />,
    )
    expect(screen.getByText('The message has no body')).toBeTruthy()
  })
})

describe('NotificationRow', () => {
  it('is a button with who, what, target and time', () => {
    const onPress = vi.fn()
    renderUi(<NotificationRow variant="activity" who="SLA" what="is at risk" target="KAI-106" time="5m" unread onPress={onPress} />)
    const row = screen.getByRole('button')
    expect(row.textContent).toContain('KAI-106')
    expect(row.textContent).toContain('5m')
    fireEvent.click(row)
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('shows a mention with its excerpt', () => {
    renderUi(<NotificationRow variant="mention" avatar={<span>S</span>} text="Sam mentioned you in KAI-101" excerpt="Please check" time="1h" onPress={() => {}} />)
    expect(screen.getByText('Please check')).toBeTruthy()
  })
})

describe('DraftCard', () => {
  const tone = (onChange: (value: string) => void) => ({
    label: 'Tone', groupLabel: 'Draft tone', value: 'friendly', onChange,
    options: [{ value: 'friendly', label: 'Friendly' }, { value: 'brief', label: 'Brief' }, { value: 'formal', label: 'Formal' }],
  })

  it('offers the tone as one choice among three, and reports a change', () => {
    const onChange = vi.fn()
    renderUi(<DraftCard badge="DRAFT" body="Hi Dana" tone={tone(onChange)} actions={<button>Copy</button>} />)
    expect(screen.getByRole('radiogroup', { name: 'Draft tone' })).toBeTruthy()
    expect(screen.getByRole('radio', { name: 'Friendly' }).getAttribute('aria-checked')).toBe('true')
    fireEvent.click(screen.getByRole('radio', { name: 'Formal' }))
    expect(onChange).toHaveBeenCalledWith('formal')
  })

  it('shows only shimmer bars while the answer is being written, with no tone and no actions', () => {
    const { container } = renderUi(<DraftCard badge="DRAFT" heading="Re: Export fails" body="not yet" writing tone={tone(() => {})} actions={<button>Copy</button>} />)
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
    expect(container.querySelectorAll('.kairo-ui-shim').length).toBe(6)
    expect(screen.queryByText('not yet')).toBeNull()
    expect(screen.queryByText('Re: Export fails')).toBeNull()
    expect(screen.queryByRole('radiogroup')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull()
  })

  it('shows the badge, heading, body and actions', () => {
    renderUi(<DraftCard badge="DRAFT AI" heading="Re: Export fails" body="Hi Dana" actions={<button>Copy</button>} />)
    expect(screen.getByText('DRAFT AI')).toBeTruthy()
    expect(screen.getByText('Re: Export fails')).toBeTruthy()
    expect(screen.getByText('Hi Dana')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copy' })).toBeTruthy()
  })

  it('shows skeleton bars while regenerating', () => {
    const { container } = renderUi(<DraftCard badge="DRAFT AI" body="old" loading actions={<button>Copy</button>} />)
    expect(container.querySelectorAll('.kairo-ui-shim').length).toBe(3)
    expect(screen.queryByText('old')).toBeNull()
  })

  it('replaces the body with a callout and hides the actions on error', () => {
    const onRetry = vi.fn()
    renderUi(<DraftCard badge="DRAFT AI" body="x" error={{ message: 'Draft failed', retryLabel: 'Retry', onRetry }} actions={<button>Copy</button>} />)
    expect(screen.getByRole('alert').textContent).toContain('Draft failed')
    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
})

describe('Citation', () => {
  it('is a real link named by its label, with the detail as its title', () => {
    renderUi(<Citation source="KB-014" title="Duplicate charge and reversal policy" label="Source: KB-014, Duplicate charge and reversal policy" />)
    const link = screen.getByRole('link', { name: 'Source: KB-014, Duplicate charge and reversal policy' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('#')
    expect(link.getAttribute('title')).toBe('Duplicate charge and reversal policy')
    expect(link.textContent).toBe('KB-014')
  })

  it('opens the source the caller names, without following the link', () => {
    const onPress = vi.fn()
    renderUi(<Citation source="KAI-892" label="Source: KAI-892" href="/tickets/892" onPress={onPress} />)
    const link = screen.getByRole('link', { name: 'Source: KAI-892' })
    const notPrevented = fireEvent.click(link)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(notPrevented).toBe(false)
  })

  it('keeps the link behaviour when the caller gives no handler', () => {
    renderUi(<Citation source="thread" label="Source: thread" href="/tickets/1" />)
    expect(fireEvent.click(screen.getByRole('link', { name: 'Source: thread' }))).toBe(true)
  })
})

describe('TicketBrief', () => {
  const brief = { title: 'Ticket summary', madeAt: 'on open · 09:42', regenerateLabel: 'Regenerate summary' }

  it('shows the summary in full, and regenerates it', () => {
    const onRegenerate = vi.fn()
    renderUi(<TicketBrief {...brief} onRegenerate={onRegenerate}>The summary body</TicketBrief>)
    expect(screen.getByText('Ticket summary')).toBeTruthy()
    expect(screen.getByText('on open · 09:42')).toBeTruthy()
    expect(screen.getByText('The summary body')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Regenerate summary' }))
    expect(onRegenerate).toHaveBeenCalledTimes(1)
  })

  it('collapses to one row and opens in place', () => {
    renderUi(
      <TicketBrief {...brief} collapsed summaryLabel="Summary" essentials="Duplicate $199 charge" showLabel="Show the full summary">
        The summary body
      </TicketBrief>,
    )
    const row = screen.getByRole('button', { name: /Summary/ })
    expect(row.getAttribute('aria-expanded')).toBe('false')
    expect(row.getAttribute('title')).toBe('Show the full summary')
    expect(screen.queryByText('The summary body')).toBeNull()
    fireEvent.click(row)
    expect(row.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('The summary body')).toBeTruthy()
  })
})

describe('NextStep', () => {
  const base = { label: 'Next step', regionLabel: 'Recommended next step' }

  it('names its region and shows the recommendation, its source and its confidence', () => {
    renderUi(
      <NextStep {...base} title="Refund to the original method" source="Based on KB-014" confidence={0.96} confidenceTitle="Recommendation confidence">
        <Button variant="white">Draft reply</Button>
        <Button variant="clear">Prepare refund</Button>
      </NextStep>,
    )
    expect(screen.getByRole('region', { name: 'Recommended next step' })).toBeTruthy()
    expect(screen.getByText('Refund to the original method')).toBeTruthy()
    expect(screen.getByText('Based on KB-014')).toBeTruthy()
    expect(screen.getByTitle('Recommendation confidence').textContent).toBe('0.96')
    expect(screen.getByRole('button', { name: 'Draft reply' })).toBeTruthy()
  })

  it('shows no confidence and no actions while it is being worked out', () => {
    renderUi(
      <NextStep {...base} state="loading" confidence={0.96} confidenceTitle="Recommendation confidence">
        <Button>Draft reply</Button>
      </NextStep>,
    )
    expect(screen.queryByTitle('Recommendation confidence')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })
})

describe('ActionCard', () => {
  it('names its region, lists the data as key and value pairs and leaves both decisions to the agent', () => {
    const onDiscard = vi.fn()
    const onConfirm = vi.fn()
    const { container } = renderUi(
      <ActionCard
        name="Stripe refund" status="pending" note="Kairo records it in the Acme account note."
        rows={[
          { id: 'amount', key: 'Amount', value: '$199.00 USD', mono: true },
          { id: 'policy', key: 'Policy', value: 'Meets KB-014', policy: { condition: 'under $500' } },
        ]}
        discardLabel="Discard" onDiscard={onDiscard} confirmLabel="Confirm refund" onConfirm={onConfirm}
      />,
    )
    expect(screen.getByRole('region', { name: 'Stripe refund' })).toBeTruthy()
    expect(container.querySelectorAll('dl dt')).toHaveLength(2)
    expect(screen.getByText('Meets KB-014')).toBeTruthy()
    expect(screen.getByText('under $500')).toBeTruthy()
    expect(onConfirm).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirm refund' }))
    expect(onDiscard).toHaveBeenCalledTimes(1)
    expect(onConfirm).toHaveBeenCalledTimes(1)
  })
})

describe('AskBox with slash commands', () => {
  const items = [
    { id: 'summarize', command: '/summarize', description: 'Summarizes the ticket', icon: 'summary' as const },
    { id: 'draft', command: '/draft', description: 'Draft in brand tone', icon: 'draft' as const },
  ]
  const labels = {
    placeholder: 'Ask about this ticket',
    answeringPlaceholder: 'Type the next question…',
    textarea: 'Question',
    send: 'Ask',
    stop: 'Stop',
    retry: 'Retry',
    error: 'Not sent',
    add: 'Add context, commands or model',
    addMenu: 'Add',
    mention: 'Mention ticket or article',
    commands: 'Commands',
    attach: 'Attach file',
    model: 'Model',
  }
  const menuLabels = { list: 'Assistant commands', title: 'Commands', navigate: 'navigate', choose: 'choose', close: 'close' }

  function Harness({ onChoose, onSend }: { onChoose: (id: string) => void; onSend: () => void }) {
    const [value, setValue] = useState('')
    return <AskBox value={value} onChange={setValue} onSend={onSend} commands={{ items, onChoose, labels: menuLabels }} labels={labels} />
  }
  const field = () => screen.getByRole('textbox', { name: 'Question' })

  it('opens on "/", moves with the arrows, chooses with Enter and clears the text, without sending', () => {
    const onChoose = vi.fn()
    const onSend = vi.fn()
    renderUi(<Harness onChoose={onChoose} onSend={onSend} />)
    expect(screen.queryByRole('listbox')).toBeNull()
    fireEvent.change(field(), { target: { value: '/' } })
    expect(screen.getByRole('listbox', { name: 'Assistant commands' })).toBeTruthy()
    expect(screen.getAllByRole('option')).toHaveLength(2)
    expect(field().getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[0]!.id)
    fireEvent.keyDown(field(), { key: 'ArrowDown' })
    expect(screen.getAllByRole('option')[1]!.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(field(), { key: 'Enter' })
    expect(onChoose).toHaveBeenCalledWith('draft')
    expect(onSend).not.toHaveBeenCalled()
    expect((field() as HTMLTextAreaElement).value).toBe('')
  })

  it('narrows to what is typed, closes with Escape and stays out of ordinary questions', () => {
    renderUi(<Harness onChoose={() => {}} onSend={() => {}} />)
    fireEvent.change(field(), { target: { value: '/dr' } })
    expect(screen.getAllByRole('option')).toHaveLength(1)
    fireEvent.keyDown(field(), { key: 'Escape' })
    expect(screen.queryByRole('listbox')).toBeNull()
    fireEvent.change(field(), { target: { value: 'what about 1/2 of it' } })
    expect(screen.queryByRole('listbox')).toBeNull()
  })

  it('has no help text in the command header', () => {
    renderUi(<Harness onChoose={() => {}} onSend={() => {}} />)
    fireEvent.change(field(), { target: { value: '/' } })
    expect(screen.getByText('Commands')).toBeTruthy()
    expect(screen.queryByText('@ adds context')).toBeNull()
  })
})

describe('AssistantHeader', () => {
  it('says the context, opens it and offers a new conversation', () => {
    const onOpenChange = vi.fn()
    const onNew = vi.fn()
    renderUi(<AssistantHeader contextLabel="Context" summary="ACM-12 · 4 sources" open={false} onOpenChange={onOpenChange} controlsId="ctx" historyLabel="Previous conversations" newLabel="New conversation" onNew={onNew} />)
    const context = screen.getByRole('button', { name: /Context/ })
    expect(context.getAttribute('aria-expanded')).toBe('false')
    expect(context.getAttribute('aria-controls')).toBe('ctx')
    expect(screen.getByText('ACM-12 · 4 sources')).toBeTruthy()
    fireEvent.click(context)
    expect(onOpenChange).toHaveBeenCalledWith(true)
    fireEvent.click(screen.getByRole('button', { name: 'New conversation' }))
    expect(onNew).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Previous conversations' })).toBeNull()
  })
})

describe('ContextSources', () => {
  const sources = (notes: boolean) => [
    { id: 'thread', name: 'Ticket thread', detail: 'ACM-12 · 3 messages', on: true },
    { id: 'notes', name: 'Internal notes', detail: 'TEAM ONLY · 2 notes', on: notes, internal: true },
  ]

  it('gives each source its own switch and reports a change', () => {
    const onToggle = vi.fn()
    renderUi(<ContextSources id="ctx" help="What Kairo reads" sources={sources(false)} onToggle={onToggle} internalNotice="Never copied into a draft" />)
    expect(screen.getByRole('switch', { name: 'Ticket thread' }).getAttribute('aria-checked')).toBe('true')
    const notes = screen.getByRole('switch', { name: 'Internal notes' })
    expect(notes.getAttribute('aria-checked')).toBe('false')
    expect(screen.queryByText('Never copied into a draft')).toBeNull()
    fireEvent.click(notes)
    expect(onToggle).toHaveBeenCalledWith('notes', true)
  })

  it('explains the internal notes while they are on, as plain text and not an alert', () => {
    renderUi(<ContextSources id="ctx" help="What Kairo reads" sources={sources(true)} onToggle={() => {}} internalNotice="Never copied into a draft" />)
    expect(screen.getByText('Never copied into a draft')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('pieces used before their destination exists', () => {
  const stepsLabels = { thinking: 'Thinking', writing: 'Writing', done: 'Reasoned' }

  it('AssistantHeader only names the context when there is nothing to open', () => {
    renderUi(<AssistantHeader contextLabel="Context" summary="ACM-12" historyLabel="Previous conversations" newLabel="New conversation" />)
    expect(screen.getByText('ACM-12')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('AssistantTurn shows no reasoning for a finished answer without steps', () => {
    renderUi(<AssistantTurn steps={[]} phase="done" stepsLabels={stepsLabels}>Answer</AssistantTurn>)
    expect(screen.queryByText('Reasoned')).toBeNull()
  })

  it('Citation without a destination does not follow its placeholder link', () => {
    renderUi(<Citation source="thread" label="Source: thread" />)
    expect(fireEvent.click(screen.getByRole('link', { name: 'Source: thread' }))).toBe(false)
  })
})
