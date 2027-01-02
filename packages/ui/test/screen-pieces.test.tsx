import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import { ChannelList, EditableDraft, LanguageSelect, NoteText, SavedReplies, TeamGrowth, UiProvider } from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

afterEach(cleanup)

describe('ChannelList and TeamGrowth', () => {
  it('writes the state of each channel', () => {
    renderUi(<ChannelList items={[{ name: 'Email', state: 'available', available: true }, { name: 'WhatsApp', state: 'soon', available: false }]} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('soon')).toBeTruthy()
  })

  it('names the drawing', () => {
    renderUi(<TeamGrowth label="From one to a team" oneLabel="You" teamLabel="Your team" team={['AB', 'CD']} />)
    expect(screen.getByRole('img', { name: 'From one to a team' })).toBeTruthy()
  })
})

describe('LanguageSelect', () => {
  const options = [{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }]

  it('reports the chosen language', () => {
    const onChange = vi.fn()
    renderUi(<LanguageSelect label="Language" value="es" options={options} onChange={onChange} />)
    fireEvent.change(screen.getByRole('combobox', { name: 'Language' }), { target: { value: 'en' } })
    expect(onChange).toHaveBeenCalledWith('en')
  })

  it('shows no list when collapsed', () => {
    renderUi(<LanguageSelect label="Language" value="es" options={options} onChange={() => {}} collapsed />)
    expect(screen.queryByRole('combobox')).toBeNull()
  })
})

describe('EditableDraft', () => {
  const props = { badge: 'AI DRAFT', source: 'from similar cases', regenerateLabel: 'Regenerate', onRegenerate: () => {}, dismissLabel: 'Dismiss', onDismiss: () => {}, value: 'Hello', onChange: () => {} }

  it('sends with the keyboard only when a submit handler is given', () => {
    const onSubmit = vi.fn()
    const view = renderUi(<EditableDraft {...props} onSubmit={onSubmit} />)
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', metaKey: true })
    expect(onSubmit).toHaveBeenCalledTimes(1)
    view.unmount()
    renderUi(<EditableDraft {...props} />)
    fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Enter', metaKey: true })
    expect(onSubmit).toHaveBeenCalledTimes(1)
  })
})

describe('NoteText', () => {
  it('draws mentions between the text', () => {
    renderUi(<NoteText parts={[{ text: 'Ask ' }, { mention: '@Ana', title: 'Ana', isMe: false }]} />)
    expect(screen.getByText('@Ana').getAttribute('title')).toBe('Ana')
  })
})

describe('SavedReplies', () => {
  it('lists the replies and reports the chosen one', () => {
    const onSelect = vi.fn()
    renderUi(
      <SavedReplies
        open
        onOpenChange={() => {}}
        search=""
        onSearchChange={() => {}}
        loading={false}
        groups={[{ category: 'Billing', items: [{ id: '1', title: 'Refund' }] }]}
        hoveredId={null}
        onHover={() => {}}
        onSelect={onSelect}
        preview={null}
        labels={{ search: 'Search', loading: 'Loading', empty: 'Nothing', preview: 'Preview', previewEmpty: 'Choose one', variablesNote: 'Variables' }}
      >
        <button type="button">Replies</button>
      </SavedReplies>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Refund' }))
    expect(onSelect).toHaveBeenCalledWith('1')
  })
})
