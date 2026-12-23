import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import {
  AiProposal,
  AskBox,
  AssistantEmpty,
  AnswerFooter,
  AssistantTurn,
  AuthCard,
  AuthFooter,
  AuthHeader,
  ChoiceCard,
  ChoiceGroup,
  CommandPalette,
  Composer,
  DataTable,
  EvidencePanel,
  Faq,
  IntegrationCard,
  MentionChip,
  MentionMenu,
  PermissionList,
  LegalItem,
  LegalList,
  LegalNotice,
  LegalPage,
  LegalSection,
  LegalSummary,
  PlanCard,
  PricingTable,
  ProductFrame,
  ProgressSteps,
  ReasoningSteps,
  ClosingButton,
  ColorField,
  Highlight,
  MascotNote,
  PersonaCard,
  Section,
  SectionBenefits,
  SectionDots,
  SectionFeatures,
  SectionResult,
  SectionTiles,
  SectionHeader,
  SectionSteps,
  SiteFooter,
  StatusBar,
  StatusPanel,
  Stepper,
  TopNav,
  UiProvider,
  UserTurn,
  WizardHeader,
} from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(cleanup)

describe('Stepper', () => {
  const steps = [
    { id: 'connect', label: 'Connect' },
    { id: 'detect', label: 'Detect' },
    { id: 'done', label: 'Done' },
  ]

  it('marks only the current step and names the list', () => {
    renderUi(<Stepper steps={steps} current="detect" label="Setup progress" doneLabel="done" />)
    expect(screen.getByRole('list', { name: 'Setup progress' })).toBeTruthy()
    const items = screen.getAllByRole('listitem')
    expect(items.map((item) => item.getAttribute('aria-current'))).toEqual([null, 'step', null])
  })

  it('names the completed steps and only those', () => {
    const { container } = renderUi(<Stepper steps={steps} current="done" label="Setup progress" doneLabel="done" />)
    const items = screen.getAllByRole('listitem')
    expect(items[0].textContent).toContain('Connect (done)')
    expect(items[1].textContent).toContain('Detect (done)')
    expect(items[2].textContent).not.toContain('(done)')
    expect(container.querySelectorAll('svg').length).toBe(2)
  })

  it('keeps the earlier steps completed when going back', () => {
    renderUi(<Stepper steps={steps} current="detect" label="Setup progress" doneLabel="done" />)
    const items = screen.getAllByRole('listitem')
    expect(items[0].textContent).toContain('(done)')
    expect(items[2].textContent).not.toContain('(done)')
  })

  it('keeps the names available to screen readers when compact', () => {
    renderUi(<Stepper steps={steps} current="detect" label="Setup progress" doneLabel="done" compact />)
    expect(screen.getByText('Connect (done)')).toBeTruthy()
    expect(screen.getByText('Detect')).toBeTruthy()
  })
})

describe('ChoiceCard', () => {
  it('toggles an available choice and reports the press', () => {
    const onSelect = vi.fn()
    renderUi(
      <ChoiceGroup legend="Channel">
        <ChoiceCard icon={<span />} name="Gmail" availability="available" selected onSelect={onSelect} />
      </ChoiceGroup>,
    )
    const button = screen.getByRole('button', { name: /Gmail/ })
    expect(button.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(button)
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Channel')).toBeTruthy()
  })

  it('keeps a coming-soon choice inert', () => {
    const onSelect = vi.fn()
    renderUi(<ChoiceCard icon={<span />} name="Slack" availability="coming soon" soon onSelect={onSelect} />)
    const button = screen.getByRole('button', { name: /Slack/ }) as HTMLButtonElement
    expect(button.disabled).toBe(true)
    expect(button.getAttribute('aria-pressed')).toBeNull()
    fireEvent.click(button)
    expect(onSelect).not.toHaveBeenCalled()
  })
})

describe('ProgressSteps', () => {
  const base = { title: 'Setting up', doneLabel: 'ready' }

  it('shows the call to action only when every step is done', () => {
    const onPress = vi.fn()
    const steps = [
      { id: 'a', label: 'Read inbox', status: 'done' as const },
      { id: 'b', label: 'Classify', status: 'active' as const },
    ]
    const { rerender } = renderUi(<ProgressSteps {...base} steps={steps} cta={{ label: 'Open app', onPress }} />)
    expect(screen.queryByText('Open app')).toBeNull()
    expect(screen.getByText('ready')).toBeTruthy()
    rerender(
      <UiProvider>
        <ProgressSteps {...base} steps={steps.map((step) => ({ ...step, status: 'done' as const }))} cta={{ label: 'Open app', onPress }} fallback={{ label: 'Continue manually', href: '/app' }} />
      </UiProvider>,
    )
    fireEvent.click(screen.getByText('Open app'))
    expect(onPress).toHaveBeenCalled()
    expect(screen.getByText('Continue manually').getAttribute('href')).toBe('/app')
  })

  it('offers a retry when a step fails and keeps later steps pending', () => {
    const onRetry = vi.fn()
    renderUi(
      <ProgressSteps
        {...base}
        steps={[
          { id: 'a', label: 'Read inbox', status: 'failed' },
          { id: 'b', label: 'Classify', status: 'pending' },
        ]}
        cta={{ label: 'Open app', onPress: vi.fn() }}
        retryLabel="Try again"
        onRetry={onRetry}
      />,
    )
    expect(screen.queryByText('Open app')).toBeNull()
    fireEvent.click(screen.getByText('Try again'))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('ReasoningSteps', () => {
  const labels = { thinking: 'Thinking…', writing: 'Writing…', done: 'Reasoned · 2 steps' }
  const steps = [
    { id: 'a', label: 'Reading the thread', status: 'done' as const, detail: '3 messages' },
    { id: 'b', label: 'Writing in brand tone', status: 'active' as const },
  ]

  it('stays open while running regardless of the toggle', () => {
    renderUi(<ReasoningSteps steps={steps} phase="thinking" open={false} onOpenChange={vi.fn()} labels={labels} />)
    expect(screen.getByRole('button', { name: /Thinking/ }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Reading the thread')).toBeTruthy()
  })

  it('opens and closes itself when uncontrolled', () => {
    renderUi(<ReasoningSteps steps={steps} phase="done" labels={labels} />)
    const trigger = screen.getByRole('button', { name: /Reasoned/ })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Reading the thread')).toBeTruthy()
  })

  it('collapses to a summary when done and toggles on press', () => {
    const onOpenChange = vi.fn()
    renderUi(<ReasoningSteps steps={steps} phase="done" open={false} onOpenChange={onOpenChange} labels={labels} />)
    const trigger = screen.getByRole('button', { name: /Reasoned/ })
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByText('Reading the thread')).toBeNull()
    fireEvent.click(trigger)
    expect(onOpenChange).toHaveBeenCalledWith(true)
  })
})

describe('AiProposal', () => {
  const props = {
    title: 'AI proposal',
    fields: [
      { label: 'Type', value: 'Support' },
      { label: 'Category', value: null },
    ],
    confidence: 0.92,
    confidenceLabel: 'Confidence',
    onConfirm: vi.fn(),
    onReject: vi.fn(),
    onRetry: vi.fn(),
    labels: { confirm: 'Confirm', reject: 'Reject', retry: 'Retry', error: 'Proposal failed' },
    shortcuts: { confirm: '⌘↵', reject: 'R' },
  }

  it('shows missing fields as a dash and carries shortcuts in the titles', () => {
    renderUi(<AiProposal {...props} />)
    expect(screen.getByText('—')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Confirm' }).getAttribute('title')).toBe('Confirm (⌘↵)')
    expect(screen.getByRole('button', { name: 'Reject' }).getAttribute('title')).toBe('Reject (R)')
  })

  it('disables both actions while the proposal is computed', () => {
    renderUi(<AiProposal {...props} state="loading" />)
    expect((screen.getByRole('button', { name: 'Confirm' }) as HTMLButtonElement).disabled).toBe(true)
    expect((screen.getByRole('button', { name: 'Reject' }) as HTMLButtonElement).disabled).toBe(true)
  })

  it('replaces the chips with an alert and hides Confirm on failure', () => {
    renderUi(<AiProposal {...props} state="error" />)
    expect(screen.getByRole('alert').textContent).toContain('Proposal failed')
    expect(screen.queryByRole('button', { name: 'Confirm' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeTruthy()
    expect((screen.getByRole('button', { name: 'Reject' }) as HTMLButtonElement).disabled).toBe(false)
  })

  it('marks Confirm busy while the change is saved and renders the compact card', () => {
    renderUi(<AiProposal {...props} state="confirming" variant="compact" />)
    expect(screen.getByRole('button', { name: /Confirm/ }).getAttribute('aria-busy')).toBe('true')
    expect(screen.getByText('Support')).toBeTruthy()
  })
})

describe('AskBox', () => {
  const labels = {
    placeholder: 'Ask about this ticket',
    answeringPlaceholder: 'Type the next question…',
    textarea: 'Question',
    send: 'Send',
    stop: 'Stop',
    retry: 'Retry',
    error: 'Not sent',
    add: 'Add context, commands or model',
    addMenu: 'Add',
    mention: 'Mention ticket or article',
    commands: 'Commands',
    attach: 'Attach file',
  }
  const base = { value: '', onChange: vi.fn(), onSend: vi.fn(), labels }

  it('lets the agent set the height of the textarea and go back to growing with the text', () => {
    renderUi(<AskBox {...base} labels={{ ...labels, resize: 'Resize the question box' }} />)
    const handle = screen.getByRole('separator', { name: 'Resize the question box' })
    const field = screen.getByLabelText('Question')
    expect(handle.getAttribute('aria-valuemin')).toBe('30')
    expect(handle.getAttribute('aria-valuemax')).toBe('366')
    fireEvent.pointerDown(handle, { clientY: 600 })
    fireEvent.pointerMove(handle, { clientY: 500 })
    fireEvent.pointerUp(handle)
    expect(handle.getAttribute('aria-valuenow')).toBe('130')
    expect(getComputedStyle(field).height).toBe('130px')
    fireEvent.keyDown(handle, { key: 'End' })
    expect(getComputedStyle(field).height).toBe('366px')
    fireEvent.keyDown(handle, { key: 'ArrowDown', shiftKey: true })
    expect(getComputedStyle(field).height).toBe('302px')
    fireEvent.doubleClick(handle)
    expect(getComputedStyle(field).height).not.toBe('302px')
    expect(handle.getAttribute('aria-valuenow')).toBe('30')
  })

  it('has no height handle without its label', () => {
    renderUi(<AskBox {...base} />)
    expect(screen.queryByRole('separator')).toBeNull()
  })

  it('disables send while empty and sends on Enter but not Shift+Enter', () => {
    const onSend = vi.fn()
    const { rerender } = renderUi(<AskBox {...base} onSend={onSend} />)
    expect((screen.getByRole('button', { name: 'Send' }) as HTMLButtonElement).disabled).toBe(true)
    rerender(
      <UiProvider>
        <AskBox {...base} value="What happened?" onSend={onSend} />
      </UiProvider>,
    )
    const textarea = screen.getByLabelText('Question')
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: true })
    expect(onSend).not.toHaveBeenCalled()
    fireEvent.keyDown(textarea, { key: 'Enter' })
    expect(onSend).toHaveBeenCalledTimes(1)
  })

  it('keeps the field editable while answering, turns send into Stop and stops with Escape', () => {
    const onSend = vi.fn()
    const onStop = vi.fn()
    renderUi(<AskBox {...base} value="again" onSend={onSend} onStop={onStop} answering />)
    const field = screen.getByLabelText('Question') as HTMLTextAreaElement
    expect(field.disabled).toBe(false)
    expect(field.getAttribute('placeholder')).toBe('Type the next question…')
    fireEvent.keyDown(field, { key: 'Enter' })
    expect(onSend).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Stop' }).getAttribute('title')).toBe('Stop · esc')
    fireEvent.click(screen.getByRole('button', { name: 'Stop' }))
    expect(onStop).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(field, { key: 'Escape' })
    expect(onStop).toHaveBeenCalledTimes(2)
  })

  it('opens the Add menu from + with its three rows', () => {
    renderUi(<AskBox {...base} onMention={vi.fn()} onAttach={vi.fn()} commands={{ items: [{ id: 'a', command: '/a', description: 'A', icon: 'summary' }], onChoose: vi.fn(), labels: { list: 'Commands list', title: 'COMMANDS', navigate: 'navigate', choose: 'choose', close: 'close' } }} />)
    const plus = screen.getByRole('button', { name: 'Add context, commands or model' })
    expect(plus.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(plus)
    expect(plus.getAttribute('aria-expanded')).toBe('true')
    const menu = screen.getByRole('menu', { name: 'Add' })
    expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Mention ticket or article@', 'Commands/', 'Attach file'])
  })

  it('opens the commands from the Add menu and chooses one', () => {
    const onChoose = vi.fn()
    const commandLabels = { list: 'Commands list', title: 'COMMANDS', navigate: 'navigate', choose: 'choose', close: 'close' }
    renderUi(<AskBox {...base} commands={{ items: [{ id: 'a', command: '/a', description: 'A', icon: 'summary' }, { id: 'b', command: '/b', description: 'B', icon: 'draft' }], onChoose, labels: commandLabels }} />)
    expect(screen.queryByRole('listbox')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Add context, commands or model' }))
    fireEvent.click(screen.getByRole('menuitem', { name: /Commands/ }))
    expect(screen.getByRole('listbox', { name: 'Commands list' })).toBeTruthy()
    fireEvent.keyDown(screen.getByLabelText('Question'), { key: 'ArrowDown' })
    fireEvent.keyDown(screen.getByLabelText('Question'), { key: 'Enter' })
    expect(onChoose).toHaveBeenCalledWith('b')
  })

  it('disables the rows that have no action', () => {
    renderUi(<AskBox {...base} />)
    fireEvent.click(screen.getByRole('button', { name: 'Add context, commands or model' }))
    for (const name of [/Mention/, /Commands/, /Attach/]) {
      expect(screen.getByRole('menuitem', { name }).getAttribute('aria-disabled')).toBe('true')
    }
  })

  it('announces a failed send with Retry and keeps the text', () => {
    const onRetry = vi.fn()
    renderUi(<AskBox {...base} value="kept" error onRetry={onRetry} />)
    expect(screen.getByRole('alert').textContent).toContain('Not sent')
    expect((screen.getByLabelText('Question') as HTMLTextAreaElement).value).toBe('kept')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('Assistant conversation', () => {
  const stepsLabels = { thinking: 'Thinking…', writing: 'Writing…', done: 'Reasoned · 1 step' }
  const steps = [{ id: 'a', label: 'Reading the thread', status: 'done' as const }]

  it('renders the empty state and the user bubble', () => {
    renderUi(
      <>
        <AssistantEmpty name="Kairo Assistant" tagline="Agent copilot" intro="Ask me about this ticket.">
          <span>starters</span>
        </AssistantEmpty>
        <UserTurn>Summarize it</UserTurn>
      </>,
    )
    expect(screen.getByText('Kairo Assistant')).toBeTruthy()
    expect(screen.getByText('starters')).toBeTruthy()
    expect(screen.getByText('Summarize it')).toBeTruthy()
  })

  it('shows draft, sources and follow-ups only when the answer is done', () => {
    const base = { steps, stepsLabels, draft: <span>draft</span>, sources: <span>sources</span>, followUps: <span>follow-ups</span> }
    const { rerender } = renderUi(<AssistantTurn {...base} phase="writing">Here is the summary</AssistantTurn>)
    expect(screen.getByText('Here is the summary')).toBeTruthy()
    expect(screen.queryByText('sources')).toBeNull()
    expect(screen.queryByText('follow-ups')).toBeNull()
    expect(screen.queryByText('draft')).toBeNull()
    rerender(
      <UiProvider>
        <AssistantTurn {...base} phase="done">
          Here is the summary
        </AssistantTurn>
      </UiProvider>,
    )
    expect(screen.getByText('sources')).toBeTruthy()
    expect(screen.getByText('follow-ups')).toBeTruthy()
    expect(screen.getByText('draft')).toBeTruthy()
  })

  it('replaces the answer with an alert and Retry when it fails', () => {
    const onRetry = vi.fn()
    renderUi(
      <AssistantTurn
        steps={[{ id: 'a', label: 'Reading the thread', status: 'failed' }]}
        phase="done"
        stepsLabels={stepsLabels}
        error={{ message: 'The answer failed', retryLabel: 'Retry', onRetry }}
      >
        never shown
      </AssistantTurn>,
    )
    expect(screen.getByRole('alert').textContent).toContain('The answer failed')
    expect(screen.queryByText('never shown')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('Composer', () => {
  const labels = {
    modeGroup: 'Composer mode',
    reply: 'Reply',
    note: 'Internal note',
    textarea: 'Message',
    placeholder: 'Write…',
    send: 'Send',
    sending: 'Sending…',
    retry: 'Retry',
    sendOptions: 'More send options',
    resize: 'Resize composer',
  }
  const base = { mode: 'reply' as const, value: '', onChange: vi.fn(), onSend: vi.fn(), labels }

  it('disables Send while empty and sends with ⌘↵', () => {
    const onSend = vi.fn()
    const { rerender } = renderUi(<Composer {...base} onSend={onSend} />)
    expect((screen.getByRole('button', { name: /Send/ }) as HTMLButtonElement).disabled).toBe(true)
    rerender(
      <UiProvider>
        <Composer {...base} value="Hello" onSend={onSend} />
      </UiProvider>,
    )
    fireEvent.keyDown(screen.getByLabelText('Message'), { key: 'Enter', metaKey: true })
    expect(onSend).toHaveBeenCalledTimes(1)
  })

  it('lets the caller handle a key first and skips the shortcut then', () => {
    const onSend = vi.fn()
    renderUi(<Composer {...base} value="Hello" onSend={onSend} onFieldKeyDown={(event) => event.preventDefault()} />)
    fireEvent.keyDown(screen.getByLabelText('Message'), { key: 'Enter', metaKey: true })
    expect(onSend).not.toHaveBeenCalled()
  })

  it('reports the value and caret on change', () => {
    const onChange = vi.fn()
    renderUi(<Composer {...base} onChange={onChange} />)
    fireEvent.change(screen.getByLabelText('Message'), { target: { value: 'Hi @a' } })
    expect(onChange).toHaveBeenCalledWith('Hi @a', expect.any(Number))
  })

  it('makes the textarea read-only, busy and the mode switch inert while sending', () => {
    const onModeChange = vi.fn()
    renderUi(<Composer {...base} value="Hello" sending onModeChange={onModeChange} />)
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).readOnly).toBe(true)
    expect(screen.getByText('Sending…')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: 'Internal note' }))
    expect(onModeChange).not.toHaveBeenCalled()
  })

  it('has no mode switch without a mode handler', () => {
    renderUi(<Composer {...base} />)
    expect(screen.queryByRole('tablist')).toBeNull()
  })

  it('renders the tool row in note mode and has no split send', () => {
    renderUi(<Composer {...base} mode="note" tools={<span>TEAM ONLY</span>} sendOptions={[{ id: 'a', label: 'Send & resolve', onSelect: vi.fn() }]} value="x" />)
    expect(screen.getByText('TEAM ONLY')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'More send options' })).toBeNull()
  })

  it('announces a failed send and offers Retry', () => {
    const onRetry = vi.fn()
    renderUi(<Composer {...base} value="kept" error="Could not send" onRetry={onRetry} />)
    expect(screen.getByRole('alert').textContent).toContain('Could not send')
    expect((screen.getByLabelText('Message') as HTMLTextAreaElement).value).toBe('kept')
    fireEvent.click(screen.getByText('Retry'))
    expect(onRetry).toHaveBeenCalled()
  })

  it('opens the split-send menu and runs an option', () => {
    const onSelect = vi.fn()
    renderUi(<Composer {...base} value="Hello" sendOptions={[{ id: 'resolve', label: 'Send & resolve', onSelect }]} />)
    fireEvent.click(screen.getByRole('button', { name: 'More send options' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Send & resolve' }))
    expect(onSelect).toHaveBeenCalled()
  })

  it('shows the counter and the status line', () => {
    renderUi(<Composer {...base} mode="note" counter={{ text: '1900 / 2000' }} status={{ tone: 'success', text: 'Note added.' }} value="x" />)
    expect(screen.getByText('1900 / 2000')).toBeTruthy()
    expect(screen.getByText('Note added.')).toBeTruthy()
  })

  it('replaces the textarea with a banner', () => {
    renderUi(<Composer {...base} banner={<span>AI draft</span>} />)
    expect(screen.getByText('AI draft')).toBeTruthy()
    expect(screen.queryByLabelText('Message')).toBeNull()
  })

  it('lets the agent change the height of the textarea with the handle', () => {
    renderUi(<Composer {...base} />)
    const handle = screen.getByRole('separator', { name: 'Resize composer' })
    const field = screen.getByLabelText('Message') as HTMLTextAreaElement
    expect(handle.getAttribute('aria-valuenow')).toBe('87')
    expect(getComputedStyle(field).height).toBe('87px')
    fireEvent.pointerDown(handle, { clientY: 600 })
    fireEvent.pointerMove(handle, { clientY: 500 })
    fireEvent.pointerUp(handle)
    expect(handle.getAttribute('aria-valuenow')).toBe('187')
    expect(getComputedStyle(field).height).toBe('187px')
    fireEvent.keyDown(handle, { key: 'End' })
    expect(getComputedStyle(field).height).toBe('300px')
    fireEvent.keyDown(handle, { key: 'Home' })
    expect(getComputedStyle(field).height).toBe('60px')
    fireEvent.doubleClick(handle)
    expect(getComputedStyle(field).height).toBe('87px')
  })

  it('has no height handle without its label or when a banner replaces the textarea', () => {
    const { resize: _resize, ...withoutResize } = labels
    const { unmount } = renderUi(<Composer {...base} labels={withoutResize} />)
    expect(screen.queryByRole('separator')).toBeNull()
    unmount()
    renderUi(<Composer {...base} banner={<span>AI draft</span>} />)
    expect(screen.queryByRole('separator')).toBeNull()
  })

  const mentionLabels = { counter: '1 of 3', empty: 'No teammates match', searching: 'Searching…', keyInsert: 'insert', keyClose: 'close' }

  it('lists mentions, highlights the match and picks on mouse down', () => {
    const onPick = vi.fn()
    renderUi(<MentionMenu title="Mention" query="an" options={[{ id: 'u1', name: 'Ana Pérez', role: 'admin' }]} activeIndex={0} onPick={onPick} labels={mentionLabels} />)
    expect(screen.getByText('1 of 3')).toBeTruthy()
    expect(screen.getByText('@an')).toBeTruthy()
    expect(screen.getByRole('option', { name: /Ana Pérez/ }).getAttribute('aria-selected')).toBe('true')
    fireEvent.mouseDown(screen.getByRole('option', { name: /Ana Pérez/ }))
    expect(onPick).toHaveBeenCalledWith('u1')
  })

  it('shows the empty text, the searching row and the load error', () => {
    const { rerender } = renderUi(<MentionMenu title="Mention" query="zz" options={[]} activeIndex={0} onPick={vi.fn()} labels={mentionLabels} />)
    expect(screen.getByText('No teammates match')).toBeTruthy()
    rerender(
      <UiProvider>
        <MentionMenu title="Mention" query="" options={[]} activeIndex={0} loading onPick={vi.fn()} labels={mentionLabels} />
      </UiProvider>,
    )
    expect(screen.getByText('Searching…')).toBeTruthy()
    rerender(
      <UiProvider>
        <MentionMenu title="Mention" query="" options={[]} activeIndex={0} error="The team could not be loaded." onPick={vi.fn()} labels={mentionLabels} />
      </UiProvider>,
    )
    expect(screen.getByText('The team could not be loaded.')).toBeTruthy()
  })

  it('removes a mention chip by its named button', () => {
    const onRemove = vi.fn()
    renderUi(<MentionChip name="Ana Pérez" onRemove={onRemove} removeLabel="Remove Ana" />)
    expect(screen.getByText('@Ana')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Remove Ana' }))
    expect(onRemove).toHaveBeenCalled()
  })
})

describe('DataTable', () => {
  type Row = { id: string; name: string; tickets: number }
  const columns = [
    { id: 'name', header: 'Client', width: '2fr', render: (row: Row) => row.name },
    { id: 'tickets', header: 'Tickets', width: '1fr', render: (row: Row) => String(row.tickets) },
  ]
  const base = { columns, rowKey: (row: Row) => row.id, label: 'Clients', emptyLabel: 'No clients match these filters.' }

  it('renders rows and opens the record on click and Enter', () => {
    const onRowClick = vi.fn()
    renderUi(<DataTable {...base} rows={[{ id: '1', name: 'Acme', tickets: 4 }]} onRowClick={onRowClick} />)
    expect(screen.getByRole('table', { name: 'Clients' })).toBeTruthy()
    const row = screen.getAllByRole('row')[1]!
    fireEvent.click(row)
    fireEvent.keyDown(row, { key: 'Enter' })
    expect(onRowClick).toHaveBeenCalledTimes(2)
  })

  it('shows the empty message, six skeleton rows while loading and a retry on error', () => {
    const onRetry = vi.fn()
    const { rerender } = renderUi(<DataTable {...base} rows={[]} />)
    expect(screen.getByText('No clients match these filters.')).toBeTruthy()
    rerender(
      <UiProvider>
        <DataTable {...base} rows={[]} loading />
      </UiProvider>,
    )
    expect(screen.getAllByRole('row').length).toBe(7)
    rerender(
      <UiProvider>
        <DataTable {...base} rows={[]} error={{ message: 'Could not load', retryLabel: 'Retry', onRetry }} />
      </UiProvider>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
    expect(screen.getByText('Client')).toBeTruthy()
  })
})

describe('EvidencePanel', () => {
  const base = {
    title: 'Decisions and evidence',
    confidence: 0.94,
    confidenceLabel: 'Confidence',
    summary: 'To review',
    rows: [
      { id: 'type', key: 'Type', value: 'Support', sub: 'billing question' },
      { id: 'route', key: 'Decision', value: 'Route to billing', routing: true },
    ],
    expanded: true,
    onToggle: vi.fn(),
  }

  it('toggles through the header button and lists typed rows', () => {
    const onToggle = vi.fn()
    renderUi(<EvidencePanel {...base} onToggle={onToggle} />)
    expect(screen.getByRole('button', { name: /Decisions and evidence/ }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByText('Route to billing')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Decisions and evidence/ }))
    expect(onToggle).toHaveBeenCalled()
  })

  it('hides the rows when collapsed and keeps the decision in the header', () => {
    renderUi(<EvidencePanel {...base} expanded={false} />)
    expect(screen.queryByText('Route to billing')).toBeNull()
    expect(screen.getByText('To review')).toBeTruthy()
  })

  it('replaces the value with its options and saves the chosen one at once', () => {
    const onOpenChange = vi.fn()
    const onChoose = vi.fn()
    const correct = { label: 'Correct', cancelLabel: 'Cancel', ariaLabel: 'Correct classification', options: [{ value: 'lead', label: 'Prospect' }], onOpenChange, onChoose }
    const { rerender } = renderUi(<EvidencePanel {...base} rows={[{ id: 'type', key: 'Type', value: 'Support', correct: { ...correct, open: false } }]} />)
    fireEvent.click(screen.getByRole('button', { name: 'Correct classification' }))
    expect(onOpenChange).toHaveBeenCalledWith(true)
    rerender(
      <UiProvider>
        <EvidencePanel {...base} rows={[{ id: 'type', key: 'Type', value: 'Support', correct: { ...correct, open: true } }]} />
      </UiProvider>,
    )
    expect(screen.queryByText('Support')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Prospect' }))
    expect(onChoose).toHaveBeenCalledWith('lead')
  })

  it('replaces the rows with an alert and Retry when the trace is unavailable', () => {
    const onRetry = vi.fn()
    renderUi(<EvidencePanel {...base} error={{ message: 'Trace unavailable', retryLabel: 'Retry', onRetry }} />)
    expect(screen.getByRole('alert').textContent).toContain('Trace unavailable')
    expect(screen.queryByText('Route to billing')).toBeNull()
    fireEvent.click(screen.getByText('Retry'))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('CommandPalette', () => {
  const labels = { dialog: 'Command palette', input: 'Search', placeholder: 'Type a command', open: 'open' }
  const sections = [
    { id: 'tickets', title: 'Tickets', items: [{ id: 't1', label: 'Refund request', meta: 'KAI-1' }] },
    { id: 'actions', title: 'Actions', items: [{ id: 'resolve', label: 'Resolve', shortcut: ['R'] as const }] },
  ]
  const base = { open: true, onClose: vi.fn(), query: '', onQueryChange: vi.fn(), sections, onSelect: vi.fn(), labels }

  it('renders nothing when closed', () => {
    renderUi(<CommandPalette {...base} open={false} />)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('closes on Esc and selects an item', () => {
    const onClose = vi.fn()
    const onSelect = vi.fn()
    renderUi(<CommandPalette {...base} onClose={onClose} onSelect={onSelect} />)
    expect(screen.getByRole('dialog', { name: 'Command palette' })).toBeTruthy()
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
    fireEvent.click(screen.getByText('Resolve'))
    expect(onSelect).toHaveBeenCalledWith('resolve')
  })

  it('keeps Actions available when the tickets search fails', () => {
    const onRetry = vi.fn()
    renderUi(
      <CommandPalette
        {...base}
        sections={[{ id: 'tickets', title: 'Tickets', items: [], error: { message: 'Search failed', retryLabel: 'Retry', onRetry } }, sections[1]!]}
      />,
    )
    fireEvent.click(screen.getByText('Retry'))
    expect(onRetry).toHaveBeenCalled()
    expect(screen.getByText('Resolve')).toBeTruthy()
  })
})

describe('IntegrationCard', () => {
  const labels = { beta: 'BETA', soon: 'Coming soon', connect: 'Connect', connecting: 'Connecting…', reconnect: 'Reconnect', configure: 'Configure', requestAccess: 'Request access', requested: 'Requested' }
  const base = { name: 'Gmail', initial: 'G', tileColor: '#000000', labels }

  it('offers Connect when available and Reconnect on error with the error text', () => {
    const onConnect = vi.fn()
    const onReconnect = vi.fn()
    const { rerender } = renderUi(<IntegrationCard {...base} status="available" description="Inbox" onConnect={onConnect} />)
    fireEvent.click(screen.getByRole('button', { name: 'Connect Gmail' }))
    expect(onConnect).toHaveBeenCalled()
    rerender(
      <UiProvider>
        <IntegrationCard {...base} status="error" description="Inbox" errorMessage="Connection lost" onReconnect={onReconnect} />
      </UiProvider>,
    )
    expect(screen.getByText('Connection lost')).toBeTruthy()
    expect(screen.queryByText('Inbox')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Reconnect Gmail' }))
    expect(onReconnect).toHaveBeenCalled()
  })

  it('disables the action while connecting and has none when coming soon', () => {
    const { rerender } = renderUi(<IntegrationCard {...base} status="connecting" />)
    expect((screen.getByRole('button', { name: /Connecting/ }) as HTMLButtonElement).disabled).toBe(true)
    rerender(
      <UiProvider>
        <IntegrationCard {...base} status="soon" beta />
      </UiProvider>,
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('Coming soon')).toBeTruthy()
    expect(screen.getByText('BETA')).toBeTruthy()
  })
})

describe('PermissionList', () => {
  const items = [
    { id: 'read', name: 'Read messages', description: 'Reads your inbox', required: true, checked: false },
    { id: 'draft', name: 'Draft replies', description: 'Writes drafts', checked: false },
  ]
  const requirementLabels = { required: 'required', optional: 'optional' }

  it('locks required permissions on and toggles optional ones', () => {
    const onChange = vi.fn()
    renderUi(<PermissionList label="Permissions" provider="Gmail" items={items} onChange={onChange} requirementLabels={requirementLabels} />)
    const required = screen.getByRole('switch', { name: 'Read messages, required' }) as HTMLButtonElement
    expect(required.getAttribute('aria-checked')).toBe('true')
    expect(required.disabled).toBe(true)
    const optional = screen.getByRole('switch', { name: 'Draft replies, optional' })
    expect(optional.getAttribute('aria-checked')).toBe('false')
    fireEvent.click(optional)
    expect(onChange).toHaveBeenCalledWith('draft', true)
  })

  describe('collapsed', () => {
    const summary = { icon: 'lock' as const, text: 'What we will ask Google for', state: '2 permissions · read-only' }

    it('starts closed and opens with the summary button', () => {
      renderUi(<PermissionList label="Permissions" items={items} onChange={() => {}} requirementLabels={requirementLabels} collapsed={summary} />)
      const button = screen.getByRole('button', { name: /What we will ask Google for/ })
      expect(button.getAttribute('aria-expanded')).toBe('false')
      expect(screen.queryByRole('switch')).toBeNull()
      fireEvent.click(button)
      expect(button.getAttribute('aria-expanded')).toBe('true')
      const rows = document.getElementById(button.getAttribute('aria-controls') ?? '')
      expect(rows?.querySelectorAll('[role="switch"]').length).toBe(2)
      fireEvent.click(button)
      expect(button.getAttribute('aria-expanded')).toBe('false')
      expect(screen.queryByRole('switch')).toBeNull()
    })

    it('shows no header and reads the state as text', () => {
      renderUi(<PermissionList label="Permissions" provider="Gmail" items={items} onChange={() => {}} requirementLabels={requirementLabels} collapsed={summary} />)
      expect(screen.queryByText('Gmail')).toBeNull()
      expect(screen.getByText('2 permissions · read-only')).toBeTruthy()
    })

    it('holds rules with no requirement state and every switch changeable', () => {
      const onChange = vi.fn()
      const rules = [
        { id: 'classify', name: 'Classify every new ticket', checked: true },
        { id: 'drafts', name: 'Draft replies', checked: false },
      ]
      renderUi(<PermissionList label="Rules" items={rules} onChange={onChange} collapsed={{ icon: 'settings', text: 'Initial rules', state: '1 of 2 on' }} />)
      fireEvent.click(screen.getByRole('button', { name: /Initial rules/ }))
      const classify = screen.getByRole('switch', { name: 'Classify every new ticket' }) as HTMLButtonElement
      expect(classify.disabled).toBe(false)
      expect(screen.queryByText('required')).toBeNull()
      fireEvent.click(screen.getByRole('switch', { name: 'Draft replies' }))
      expect(onChange).toHaveBeenCalledWith('drafts', true)
    })
  })
})

describe('StatusBar shortcuts', () => {
  it('shows combined keys as separate keys and keeps the pinned shortcuts', () => {
    renderUi(<StatusBar shortcuts={[{ keys: 'J K', label: 'navigate' }]} pinned={[{ keys: '⌘K', label: 'commands' }, { keys: '?', label: 'shortcuts' }]} status="Kairo · 3 open" />)
    expect(screen.getByText('J')).toBeTruthy()
    expect(screen.getByText('K')).toBeTruthy()
    expect(screen.getByText('commands')).toBeTruthy()
    expect(screen.getByText('shortcuts')).toBeTruthy()
  })
})

describe('StatusBar and StatusPanel', () => {
  it('shows the engine offline without a pulse', () => {
    renderUi(<StatusBar shortcuts={[{ keys: 'J', label: 'next' }]} status="engine offline" offline />)
    expect(screen.getByText('engine offline')).toBeTruthy()
    expect(screen.getByText('next')).toBeTruthy()
  })

  it('announces the error variant as an alert with its code', () => {
    const onPress = vi.fn()
    renderUi(<StatusPanel tone="error" title="Access denied" description="Domain not allowed." action={{ label: 'Try another account', onPress }} errorCode="ERR_DOMAIN" />)
    expect(screen.getByRole('alert')).toBeTruthy()
    expect(screen.getByText('ERR_DOMAIN')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Try another account' }))
    expect(onPress).toHaveBeenCalled()
  })

  it('is not an alert in the neutral variant', () => {
    renderUi(<StatusPanel title="Invitation expired" description="Ask for a new one." action={{ label: 'Back', onPress: vi.fn() }} />)
    expect(screen.queryByRole('alert')).toBeNull()
  })
})

describe('AuthCard', () => {
  const base = { title: 'Sign in', submitLabel: 'Continue', onSubmit: vi.fn() }

  it('submits the form and shows an error as an alert', () => {
    const onSubmit = vi.fn()
    renderUi(
      <AuthCard {...base} onSubmit={onSubmit} error="Email or password do not match" providers={[{ id: 'google', label: 'Google', onPress: vi.fn() }]} dividerLabel="or with email">
        <label>
          Email
          <input type="email" />
        </label>
      </AuthCard>,
    )
    expect(screen.getByRole('alert').textContent).toContain('do not match')
    expect(screen.getByText('or with email')).toBeTruthy()
    fireEvent.submit(screen.getByRole('button', { name: 'Continue' }).closest('form')!)
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })

  it('does not submit while loading or disabled', () => {
    const onSubmit = vi.fn()
    const { rerender } = renderUi(<AuthCard {...base} onSubmit={onSubmit} loading loadingLabel="Signing in…" providers={[{ id: 'google', label: 'Google', onPress: vi.fn() }]} />)
    expect((screen.getByRole('button', { name: 'Google' }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.submit(screen.getByRole('button', { name: /Signing in/ }).closest('form')!)
    rerender(
      <UiProvider>
        <AuthCard {...base} onSubmit={onSubmit} submitDisabled />
      </UiProvider>,
    )
    fireEvent.submit(screen.getByRole('button', { name: 'Continue' }).closest('form')!)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('renders the auth header and footer', () => {
    renderUi(
      <>
        <AuthHeader brand={<span>Kairo</span>} language={<span>EN</span>} />
        <AuthFooter links={[{ label: 'Terms', href: '/terms' }]} copyright="© Acme" />
      </>,
    )
    expect(screen.getByText('Terms').getAttribute('href')).toBe('/terms')
  })

  describe('desktop', () => {
    const wait = { title: 'Continue in your browser', body: 'We opened holakairo.com.', copyLabel: 'Copy link', copiedLabel: 'Link copied', copied: false, onCopy: vi.fn(), cancelLabel: 'Cancel', onCancel: vi.fn() }

    it('replaces the form with the waiting card, announced politely, with the actions', () => {
      const onCancel = vi.fn()
      const onCopy = vi.fn()
      renderUi(<AuthCard title="Sign in" mark={<span>mark</span>} wait={{ ...wait, onCopy, onCancel }} onSubmit={vi.fn()} submitLabel="Sign in" providers={[{ id: 'google', label: 'Google', onPress: vi.fn() }]} />)
      expect(screen.getByRole('status').textContent).toContain('Continue in your browser')
      expect(screen.queryByRole('button', { name: 'Sign in' })).toBeNull()
      expect(screen.getByText('mark')).toBeTruthy()
      fireEvent.click(screen.getByRole('button', { name: 'Copy link' }))
      expect(onCopy).toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
      expect(onCancel).toHaveBeenCalled()
    })

    it('moves the focus to Copy link and reads Link copied after copying', () => {
      const { rerender } = renderUi(<AuthCard title="Sign in" wait={wait} onSubmit={vi.fn()} submitLabel="Sign in" />)
      expect(document.activeElement?.textContent).toContain('Copy link')
      rerender(
        <UiProvider>
          <AuthCard title="Sign in" wait={{ ...wait, copied: true }} onSubmit={vi.fn()} submitLabel="Sign in" />
        </UiProvider>,
      )
      expect(screen.getByRole('button', { name: 'Link copied' })).toBeTruthy()
    })

    it('AuthHeader desktop is a drag bar with the controls and the language, without the brand', () => {
      renderUi(<AuthHeader brand={<span>Kairo</span>} desktop={{ controls: <span>controls</span> }} language={<span>EN</span>} />)
      expect(screen.getByText('controls')).toBeTruthy()
      expect(screen.getByText('EN')).toBeTruthy()
      expect(screen.queryByText('Kairo')).toBeNull()
    })
  })
})

describe('Public web pieces', () => {
  it('Faq uses native disclosure elements', () => {
    const { container } = renderUi(<Faq items={[{ id: '1', question: 'Is there a free plan?', answer: 'Yes.' }, { id: '2', question: 'Can I cancel?', answer: 'Anytime.' }]} />)
    expect(container.querySelectorAll('details').length).toBe(2)
    expect(container.querySelectorAll('summary').length).toBe(2)
  })

  it('landing steps and benefits render their content', () => {
    renderUi(
      <>
        <SectionSteps items={[{ title: 'Connect', text: 'One click.', chip: 'You' }, { title: 'Triage', text: 'Seconds.' }]} />
        <SectionBenefits items={[{ title: 'Fast', text: 'Seconds.' }]} />
      </>,
    )
    expect(screen.getByRole('heading', { name: 'Connect' })).toBeTruthy()
    expect(screen.getByText('You')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Fast' })).toBeTruthy()
    expect(screen.getAllByRole('listitem').length).toBe(3)
  })

  it('landing blocks render their content and name the product pieces', () => {
    const press = vi.fn()
    renderUi(
      <>
        <Highlight>understands</Highlight>
        <ColorField field="lilac" label="Inbox on a phone" />
        <SectionDots items={['One', 'Two']} />
        <SectionFeatures items={[{ title: 'Triage', text: 'P1 to P3.', marker: 'orange' }]} />
        <SectionTiles items={[{ title: 'Connect', text: 'Starts here.', tone: 'blue' }, { title: 'Settings', text: 'Optional.', tone: 'white' }]} />
        <SectionResult lead="The result:">more control.</SectionResult>
        <MascotNote lead="More than email.">Useful information.</MascotNote>
        <ClosingButton onPress={press}>Request a demo</ClosingButton>
        <PersonaCard title="The buyer" items={[{ term: 'What they do', detail: 'Signs up.' }]} />
      </>,
    )
    expect(screen.getByText('understands')).toBeTruthy()
    expect(screen.getByRole('img', { name: 'Inbox on a phone' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'The buyer' })).toBeTruthy()
    expect(screen.getByText('What they do').tagName).toBe('DT')
    expect(screen.getByText('Signs up.').tagName).toBe('DD')
    fireEvent.click(screen.getByText('Request a demo'))
    expect(press).toHaveBeenCalled()
    expect(screen.getAllByRole('listitem').length).toBe(5)
  })

  it('SiteFooter has one navigation landmark per column', () => {
    renderUi(
      <SiteFooter
        brand={<span>Kairo</span>}
        description="AI support cockpit."
        copyright="© Acme"
        version="web 1.0"
        columns={[
          { title: 'Product', links: [{ label: 'Pricing', href: '/pricing' }] },
          { title: 'Legal', links: [{ label: 'Privacy', href: '/privacy' }] },
        ]}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Product' })).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Legal' })).toBeTruthy()
    expect(screen.getByText('web 1.0')).toBeTruthy()
  })

  it('legal page names the current tab and links the table of contents to its sections', () => {
    vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
    const { container } = renderUi(
      <LegalPage
        tabs={[{ id: 'privacy', label: 'Privacy', href: '/privacy' }, { id: 'terms', label: 'Terms', href: '/terms' }]}
        current="terms"
        tabsLabel="Legal documents"
        title="Terms"
        updated="Last updated"
        tocLabel="On this page"
        tocNav="Contents"
        toc={[{ id: 'a', title: 'First' }]}
        lead={<LegalNotice>Accepted together.</LegalNotice>}
      >
        <LegalSection id="a" title="First">
          <LegalList><LegalItem>One</LegalItem></LegalList>
        </LegalSection>
      </LegalPage>,
    )
    expect(screen.getByRole('heading', { level: 1, name: 'Terms' })).toBeTruthy()
    expect(container.querySelector('a[aria-current="page"]')?.textContent).toBe('Terms')
    expect(container.querySelector('nav[aria-label="Contents"] a')?.getAttribute('href')).toBe('#a')
    expect(container.querySelector('section#a')).toBeTruthy()
    vi.unstubAllGlobals()
  })

  it('LegalSummary lists its points', () => {
    renderUi(<LegalSummary title="In short" points={['One', 'Two']} note="Not the full text." />)
    expect(screen.getAllByRole('listitem').length).toBe(2)
  })

  it('PlanCard marks the recommended plan and lists inclusions', () => {
    const onPress = vi.fn()
    renderUi(<PlanCard name="Pro" description="For teams" price="$49" period="/ month" recommended recommendedLabel="Recommended" cta={{ label: 'Start free', onPress }} features={['Unlimited tickets', 'Drafts']} />)
    expect(screen.getByRole('heading', { name: /Pro/ })).toBeTruthy()
    expect(screen.getByText('Recommended')).toBeTruthy()
    expect(screen.getAllByRole('listitem').length).toBe(2)
    fireEvent.click(screen.getByRole('button', { name: 'Start free' }))
    expect(onPress).toHaveBeenCalled()
  })

  it('PricingTable is a real table with scoped headers', () => {
    const { container } = renderUi(
      <PricingTable
        plans={['Starter', 'Pro']}
        recommended={1}
        featureLabel="Feature"
        includedLabel="Included"
        notIncludedLabel="Not included"
        groups={[{ id: 'g', title: 'Usage', rows: [{ id: 'r', feature: 'Tickets per month', values: ['500', true] }, { id: 's', feature: 'SSO', values: [false, true] }] }]}
      />,
    )
    expect(container.querySelector('table')).toBeTruthy()
    expect(container.querySelectorAll('th[scope="col"]').length).toBe(3)
    expect(container.querySelectorAll('th[scope="row"]').length).toBe(2)
    expect(container.querySelectorAll('th[scope="rowgroup"]').length).toBe(1)
    expect(screen.getAllByLabelText('Included').length).toBe(2)
    expect(screen.getByLabelText('Not included')).toBeTruthy()
  })

  it('ProductFrame is an image figure with a route pill', () => {
    renderUi(
      <ProductFrame label="Queue view of the product" route="app.acme.com/inbox">
        <span>content</span>
      </ProductFrame>,
    )
    expect(screen.getByRole('img', { name: 'Queue view of the product' }).tagName).toBe('FIGURE')
    expect(screen.getByText('app.acme.com/inbox')).toBeTruthy()
  })

  it('ProductFrame bare has no bar and no role: the list inside names it', () => {
    renderUi(
      <ProductFrame bare>
        <ul aria-label="Example tickets">
          <li>row</li>
        </ul>
      </ProductFrame>,
    )
    expect(screen.queryByRole('img')).toBeNull()
    expect(screen.queryByText('app.acme.com/inbox')).toBeNull()
    expect(screen.getByRole('list', { name: 'Example tickets' })).toBeTruthy()
  })

  it('Section renders its header and hides the grid from assistive technology', () => {
    const { container } = renderUi(
      <Section grid>
        <SectionHeader eyebrow="01 · Triage" title="Every email, triaged" body="Zero setup." />
      </Section>,
    )
    expect(screen.getByRole('heading', { name: 'Every email, triaged' })).toBeTruthy()
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })

  it('TopNav marks the current link', () => {
    renderUi(
      <TopNav
        brand={<span>Kairo</span>}
        label="Main"
        links={[{ id: 'product', label: 'Product', href: '/product' }, { id: 'pricing', label: 'Pricing', href: '/pricing' }]}
        current="pricing"
        signIn={{ label: 'Sign in', href: '/login' }}
        cta={{ label: 'Start free', onPress: vi.fn() }}
        menu={{ label: 'Menu', open: false, onToggle: vi.fn() }}
      />,
    )
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy()
    expect(screen.getByText('Pricing').getAttribute('aria-current')).toBe('page')
    expect(screen.getByText('Product').getAttribute('aria-current')).toBeNull()
    expect(screen.queryByRole('button', { name: 'Menu' })).toBeNull()
  })

  it('TopNav collapses into a menu button on a narrow screen and lists the links when open', () => {
    const original = window.matchMedia
    window.matchMedia = ((query: string) => ({ matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} })) as unknown as typeof window.matchMedia
    try {
      const onToggle = vi.fn()
      const props = {
        brand: <span>Kairo</span>,
        label: 'Main',
        links: [{ id: 'product', label: 'Product', href: '/product' }],
        signIn: { label: 'Sign in', href: '/login' },
        cta: { label: 'Start free', onPress: vi.fn() },
      }
      const { rerender } = renderUi(<TopNav {...props} menu={{ label: 'Menu', open: false, onToggle }} />)
      expect(screen.queryByText('Product')).toBeNull()
      const menu = screen.getByRole('button', { name: 'Menu' })
      expect(menu.getAttribute('aria-expanded')).toBe('false')
      fireEvent.click(menu)
      expect(onToggle).toHaveBeenCalled()
      rerender(
        <UiProvider>
          <TopNav {...props} menu={{ label: 'Menu', open: true, onToggle }} />
        </UiProvider>,
      )
      expect(screen.getByText('Product')).toBeTruthy()
      expect(screen.getByText('Sign in')).toBeTruthy()
    } finally {
      window.matchMedia = original
    }
  })

  it('WizardHeader carries the stepper and Exit', () => {
    const onPress = vi.fn()
    renderUi(<WizardHeader brand={<span>Kairo</span>} stepper={<span>steps</span>} exit={{ label: 'Exit', onPress }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Exit' }))
    expect(onPress).toHaveBeenCalled()
    expect(screen.getByText('steps')).toBeTruthy()
  })

  it('WizardHeader shows the supplied language control', () => {
    renderUi(<WizardHeader brand={<span>Kairo</span>} stepper={<span>steps</span>} language={<button>ES</button>} />)
    expect(screen.getByRole('button', { name: 'ES' })).toBeTruthy()
  })

  it('WizardHeader without Exit shows no button', () => {
    renderUi(<WizardHeader brand={<span>Kairo</span>} stepper={<span>steps</span>} />)
    expect(screen.queryByRole('button')).toBeNull()
    expect(screen.getByText('steps')).toBeTruthy()
  })
})

describe('AnswerFooter', () => {
  const labels = { copyLabel: 'Copy answer', helpfulLabel: 'Helpful answer', notHelpfulLabel: 'Not helpful answer', regenerateLabel: 'Regenerate answer' }
  const turn = { steps: [], stepsLabels: { thinking: 'Thinking', writing: 'Writing', done: 'Reasoned' } }

  it('offers only the actions it can carry out, and says where the answer comes from', () => {
    const onCopy = vi.fn()
    renderUi(<AnswerFooter {...labels} provenance="2 sources · acme-model" onCopy={onCopy} onRegenerate={() => {}} />)
    expect(screen.getByText('2 sources · acme-model')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Copy answer' }))
    expect(onCopy).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Regenerate answer' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Helpful answer' })).toBeNull()
  })

  it('marks the turn as busy until the answer is finished', () => {
    const { container, rerender } = renderUi(<AssistantTurn {...turn} phase="writing">Answer</AssistantTurn>)
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy()
    rerender(<UiProvider><AssistantTurn {...turn} phase="done">Answer</AssistantTurn></UiProvider>)
    expect(container.querySelector('[aria-busy="true"]')).toBeNull()
  })

  it('appears under an answer only once it is done', () => {
    const footer = <AnswerFooter {...labels} provenance="1 source" />
    const { rerender } = renderUi(<AssistantTurn {...turn} phase="writing" footer={footer}>Answer</AssistantTurn>)
    expect(screen.queryByText('1 source')).toBeNull()
    rerender(<UiProvider><AssistantTurn {...turn} phase="done" footer={footer}>Answer</AssistantTurn></UiProvider>)
    expect(screen.getByText('1 source')).toBeTruthy()
  })
})
