import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import type { ReactElement } from 'react'
import {
  AuthCard,
  AuthShell,
  BarChart,
  BarRows,
  CategoryChip,
  Checkbox,
  ChoiceRow,
  DataTable,
  DetailPanel,
  EmptyState,
  FileDrop,
  KairoLogo,
  KpiStrip,
  MiniBars,
  ModuleMobileBar,
  CompactMemberRow,
  ModuleSidebar,
  PageHeader,
  Pagination,
  PersonMenu,
  RecordList,
  SlaIndicator,
  StatusLabel,
  UiProvider,
  type SidebarModule,
} from '../src'

const renderUi = (ui: ReactElement) => render(<UiProvider>{ui}</UiProvider>)

// A wide screen: the sidebar stays collapsed below the wide breakpoint.
beforeEach(() => {
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: true, media: query, addEventListener: () => {}, removeEventListener: () => {} }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const onErrors = vi.fn()
const modules: SidebarModule[] = [
  { id: 'users', icon: 'clients', label: 'Users', shortLabel: 'Users', sections: [{ id: 'activity', label: 'Activity', active: true, onSelect: () => {} }] },
  { id: 'status', icon: 'activity', label: 'System status', shortLabel: 'Status', alert: 6, alertLabel: '6 errors', sections: [{ id: 'errors', label: 'Errors', onSelect: onErrors }] },
]
const language = { value: 'es', options: [{ value: 'es', label: 'Español' }, { value: 'en', label: 'English' }], onChange: () => {} }

describe('ModuleSidebar', () => {
  const sidebar = (collapsed: boolean) => (
    <ModuleSidebar appName="Kelan" appTag="Admin" modules={modules} collapsed={collapsed} onToggleCollapsed={() => {}} language={language} account={() => null} labels={{ nav: 'Sidebar', collapse: 'Collapse', expand: 'Expand', language: 'Language' }} />
  )

  it('opens only the module of the current page and marks the section', () => {
    renderUi(sidebar(false))
    expect(screen.getByRole('button', { name: 'Activity' }).getAttribute('aria-current')).toBe('page')
    expect(screen.queryByRole('button', { name: 'Errors' })).toBeNull()
    expect(screen.getByRole('button', { name: 'System status, 6 errors' }).getAttribute('aria-expanded')).toBe('false')
  })

  it('opens the sections of a collapsed module in a popover', () => {
    renderUi(sidebar(true))
    fireEvent.click(screen.getByRole('button', { name: 'System status, 6 errors' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Errors' }))
    expect(onErrors).toHaveBeenCalled()
  })
})

describe('ModuleMobileBar', () => {
  it('opens the sections of a module under its name', () => {
    renderUi(<ModuleMobileBar label="Sidebar" modules={modules} language={language} languageLabel="Language" account={null} />)
    fireEvent.click(screen.getByRole('button', { name: 'System status, 6 errors' }))
    expect(screen.getByRole('dialog', { name: 'System status' }).textContent).toContain('Errors')
  })
})

describe('PersonMenu', () => {
  it('shows the person, the role and signs out', () => {
    const onSignOut = vi.fn()
    renderUi(<PersonMenu name="Ada Acme" email="ada@acme.com" role="Superadmin" lastAccess="Jan 1, 2027" onSignOut={onSignOut} labels={{ account: 'Account', role: 'Role', lastAccess: 'Last access', signOut: 'Sign out' }} />)
    fireEvent.click(screen.getByRole('button', { name: 'Ada Acme, Superadmin' }))
    expect(screen.getByRole('dialog', { name: 'Account' }).textContent).toContain('ada@acme.com')
    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(onSignOut).toHaveBeenCalled()
  })
})

describe('DetailPanel', () => {
  it('names the record and hides with its button', () => {
    const onHide = vi.fn()
    renderUi(
      <DetailPanel label="Details of Acme" title="Acme" fact="acme.com" onHide={onHide} hideLabel="Hide details" width={344} onWidthChange={() => {}} resizeLabel="Resize">
        <RecordList label="Latest" items={[{ id: '1', name: 'Sync', time: { label: '09:00' } }]} emptyLabel="None" />
      </DetailPanel>,
    )
    expect(screen.getByRole('complementary', { name: 'Details of Acme' })).toBeTruthy()
    expect(screen.getByRole('list', { name: 'Latest' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Hide details' }))
    expect(onHide).toHaveBeenCalled()
  })

  it('keeps the header and offers a retry when the details fail', () => {
    const onRetry = vi.fn()
    renderUi(<DetailPanel label="Details of Acme" title="Acme" onHide={() => {}} hideLabel="Hide" width={344} onWidthChange={() => {}} resizeLabel="Resize" error={{ message: 'The details could not be loaded', retryLabel: 'Retry', onRetry }} />)
    expect(screen.getByRole('heading', { name: 'Acme' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })
})

describe('Charts', () => {
  const columns = [
    { id: 'a', label: 'Dec 20', tip: 'Dec 20: 28 calls, 1 failed', values: [27, 1] },
    { id: 'b', label: 'Dec 21', tip: 'Dec 21: no data', values: null },
  ]

  it('is one tab stop that the arrows walk through', () => {
    renderUi(<BarChart stacked summary="Calls per day" series={[{ id: 'ok', tone: 'main' }, { id: 'bad', tone: 'error' }]} columns={columns} emptyLabel="No data for these dates" />)
    const chart = screen.getByRole('group', { name: 'Calls per day' })
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    expect(screen.getByRole('tooltip').textContent).toBe('Dec 20: 28 calls, 1 failed')
    fireEvent.keyDown(chart, { key: 'ArrowRight' })
    expect(screen.getByRole('tooltip').textContent).toBe('Dec 21: no data')
  })

  it('says there is no data', () => {
    renderUi(<BarChart summary="Calls" series={[{ id: 'ok', tone: 'main' }]} columns={[]} emptyLabel="No data for these dates" />)
    expect(screen.getByText('No data for these dates')).toBeTruthy()
  })

  it('selects a horizontal bar', () => {
    const onSelect = vi.fn()
    renderUi(<BarRows label="Runs" selectedId="a" onSelect={onSelect} rows={[{ id: 'a', name: 'A', values: [{ value: 1 }] }, { id: 'b', name: 'B', values: [{ value: 2 }] }]} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons[0]!.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(buttons[1]!)
    expect(onSelect).toHaveBeenCalledWith('b')
  })

  it('names the charts without axes', () => {
    renderUi(<MiniBars label="Last 24 hours: 3 failed" values={[{ value: 1 }, null]} />)
    expect(screen.getByRole('img', { name: 'Last 24 hours: 3 failed' })).toBeTruthy()
  })
})

describe('Forms', () => {
  it('toggles a checkbox and a choice row', () => {
    const onBox = vi.fn()
    const onRow = vi.fn()
    renderUi(
      <>
        <Checkbox checked={false} onChange={onBox} label="Select all" indeterminate />
        <ChoiceRow type="radio" group="dataset" name="Golden" detail="412 emails" checked={false} onChange={onRow} />
      </>,
    )
    const box = screen.getByRole('checkbox', { name: 'Select all' }) as HTMLInputElement
    expect(box.indeterminate).toBe(true)
    fireEvent.click(box)
    fireEvent.click(screen.getByRole('radio'))
    expect(onBox).toHaveBeenCalledWith(true)
    expect(onRow).toHaveBeenCalledWith(true)
  })

  it('takes a dropped file and shows the one that was read', () => {
    const onFile = vi.fn()
    const labels = { idle: 'Drag the file here or choose it', choose: 'Choose a file', over: 'Drop it here', again: 'Choose another file', accepts: 'One file', remove: 'Remove' }
    const { container, rerender } = render(
      <UiProvider>
        <FileDrop labels={labels} onFile={onFile} />
      </UiProvider>,
    )
    const file = new File(['x'], 'set.csv')
    fireEvent.drop(container.querySelector('label')!, { dataTransfer: { files: [file] } })
    expect(onFile).toHaveBeenCalledWith(file)
    rerender(
      <UiProvider>
        <FileDrop labels={labels} onFile={onFile} ready={{ name: 'set.csv', detail: '412 emails' }} />
      </UiProvider>,
    )
    expect(container.textContent).toContain('412 emails')
  })
})

describe('Pagination', () => {
  const labels = { nav: 'Pages', previous: 'Previous', next: 'Next', range: (from: number, to: number, total: number) => `${from}–${to} of ${total}` }

  it('is not shown for one page', () => {
    renderUi(<Pagination page={0} pageSize={15} total={15} onPageChange={() => {}} labels={labels} />)
    expect(screen.queryByRole('navigation')).toBeNull()
  })

  it('shows the range and moves forward', () => {
    const onPageChange = vi.fn()
    renderUi(<Pagination page={1} pageSize={15} total={64} onPageChange={onPageChange} labels={labels} />)
    expect(screen.getByText('16–30 of 64')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})

describe('DataTable variants', () => {
  type Row = { id: string; account: string; n: number }
  const rows: Row[] = [{ id: '1', account: 'Acme', n: 2 }]

  it('groups rows, aligns numbers and scrolls inside a named region when wide', () => {
    renderUi(
      <DataTable<Row>
        label="Tickets"
        emptyLabel="None"
        minWidth={900}
        rows={rows}
        rowKey={(row) => row.id}
        group={(row) => ({ key: row.account, label: row.account, count: 1 })}
        columns={[{ id: 'n', header: 'Times', align: 'right', render: (row) => row.n }]}
      />,
    )
    expect(screen.getByRole('region', { name: 'Tickets' }).getAttribute('tabindex')).toBe('0')
    expect(screen.getByRole('rowheader', { name: /Acme/ }).getAttribute('scope')).toBe('rowgroup')
  })
})

describe('Record states', () => {
  it('says the state in words and a dash when unknown', () => {
    renderUi(
      <>
        <StatusLabel tone="bad">Failed</StatusLabel>
        <StatusLabel />
        <SlaIndicator variant="state" label="Breached" breached />
        <CategoryChip scale="category" value="billing" label="billing" miss="no match" />
      </>,
    )
    expect(screen.getByText('Failed')).toBeTruthy()
    expect(screen.getByText('—')).toBeTruthy()
    expect(screen.getByText('Breached')).toBeTruthy()
    expect(screen.getByText('no match')).toBeTruthy()
  })

  it('offers to clear the filters', () => {
    const { container } = renderUi(<EmptyState variant="results" title="No accounts match these filters" />)
    expect(container.textContent).toBe('No accounts match these filters')
  })
})

describe('Page header and figures', () => {
  it('goes back to the page it comes from and keeps the notes of the figures', () => {
    const onBack = vi.fn()
    renderUi(
      <>
        <PageHeader title="Run 4" back={{ label: 'Results', onPress: onBack }} />
        <KpiStrip fit items={[{ label: 'F1', value: '0.82', note: 'Average' }]} />
      </>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Results' }))
    expect(onBack).toHaveBeenCalled()
    expect(screen.getByText('Average')).toBeTruthy()
  })
})

describe('Access of an internal app', () => {
  it('has only the provider button and names the app', () => {
    const onPress = vi.fn()
    renderUi(
      <AuthShell art="symbol" panelLabel="Kelan" brand={<KairoLogo name="Kelan" wordOnly onAccent />} say={{ before: 'Everything in ', highlight: 'one place.' }}>
        <AuthCard sheet title="Sign in to Kelan" providers={[{ id: 'google', label: 'Continue with Google', onPress }]} />
      </AuthShell>,
    )
    expect(screen.getByRole('complementary', { name: 'Kelan' })).toBeTruthy()
    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.queryByRole('contentinfo')).toBeNull()
  })
})

describe('Compact member row', () => {
  it('reads a person without offering to manage them', () => {
    renderUi(<CompactMemberRow name="Person Acme" email="person@acme.com" fact="Joined Sep 12" role="Agent" />)
    expect(screen.getByText('Joined Sep 12')).toBeTruthy()
    expect(screen.getByText('Agent')).toBeTruthy()
    expect(screen.queryByRole('button')).toBeNull()
  })
})
