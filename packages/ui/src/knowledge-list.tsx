import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Chip } from './chip'
import { DataTable, type DataTableColumn } from './data-table'
import { EmptyState } from './empty-state'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { PageHeader, PageSearch, PageToolbar } from './page-header'
import { Segmented } from './segmented'
import { px } from './lib/units'

// The Knowledge view: what Kairo proposes to keep from support and what the
// company already published. A row opens its editor next to the list.

type KnowledgeValidation = { tone: 'ok' | 'warn'; text: string }

type KnowledgeRow = {
  id: string
  title: string
  /** First line of the content. */
  preview: string
  /** Class of the item; null when it has none. */
  classLabel: string | null
  /** Where it comes from; null when unknown. */
  source: string | null
  /** Result of checking the citation; null for what a person wrote. */
  validation: KnowledgeValidation | null
  /** Formatted date. */
  date: string
}

type KnowledgeListProps<V extends string> = {
  title: string
  total?: number | null
  countLabel?: string
  description: string
  addLabel: string
  onAdd: () => void
  /** The recommendation shown while there are drafts. */
  nextStep?: ReactNode
  tabs: readonly { value: V; label: string; count: number | null }[]
  tab: V
  onTab: (tab: V) => void
  tabsLabel: string
  query: string
  onQuery: (query: string) => void
  searchLabel: string
  rows: readonly KnowledgeRow[]
  onOpen: (id: string) => void
  selectedId?: string | null
  loading?: boolean
  error?: { message: string; retryLabel: string; onRetry: () => void }
  /** The tab has nothing at all: it replaces the table. */
  empty?: { title: string; description: string } | null
  noResults: string
  columns: { knowledge: string; kind: string; source: string; validation: string; date: string }
}

function KnowledgeList<V extends string>({ title, total, countLabel, description, addLabel, onAdd, nextStep, tabs, tab, onTab, tabsLabel, query, onQuery, searchLabel, rows, onOpen, selectedId, loading, error, empty, noResults, columns }: KnowledgeListProps<V>) {
  const table: DataTableColumn<KnowledgeRow>[] = [
    {
      id: 'knowledge',
      header: columns.knowledge,
      width: '32%',
      render: (row) => (
        <Box minWidth={0}>
          <Text tag="div" display="block" fontSize={13} fontWeight={500} color={tokens['text.primary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {row.title}
          </Text>
          <Text tag="div" display="block" fontSize={12.5} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
            {row.preview}
          </Text>
        </Box>
      ),
    },
    { id: 'kind', header: columns.kind, width: '19%', from: 'tablet', render: (row) => (row.classLabel ? <Box display="flex"><Chip size="sm">{row.classLabel}</Chip></Box> : '—') },
    { id: 'source', header: columns.source, width: '17%', from: 'desktop', render: (row) => <Text fontSize={12.5} color={tokens['text.tertiary']}>{row.source ?? '—'}</Text> },
    {
      id: 'validation',
      header: columns.validation,
      width: '18%',
      render: (row) =>
        row.validation ? (
          <Box display="flex" alignItems="center" gap={6}>
            <Box width={6} height={6} circle flexShrink={0} backgroundColor={tokens[row.validation.tone === 'ok' ? 'color.ok' : 'color.warn']} aria-hidden />
            <Text fontSize={12.5} color={tokens['text.secondary']}>{row.validation.text}</Text>
          </Box>
        ) : (
          '—'
        ),
    },
    { id: 'date', header: columns.date, width: '14%', from: 'tablet', render: (row) => <Text font="mono" fontSize={12} color={tokens['text.tertiary']}>{row.date}</Text> },
  ]
  return (
    <>
      <PageHeader
        title={title}
        count={total}
        countLabel={countLabel}
        description={description}
        action={
          <Button size="lg" icon={<Icon name="plus" size={13} />} onPress={onAdd}>
            {addLabel}
          </Button>
        }
      />
      {nextStep}
      <PageToolbar>
        <Segmented<V> label={tabsLabel} value={tab} onChange={onTab} items={tabs} />
        <PageSearch label={searchLabel} value={query} placeholder={searchLabel} onChange={onQuery} />
      </PageToolbar>
      {error ? (
        <Box role="alert" display="flex" flexDirection="column" alignItems="center" gap={10} paddingVertical={40}>
          <Text fontSize={13} color={tokens['text.tertiary']}>
            {error.message}
          </Text>
          <Button onPress={error.onRetry}>{error.retryLabel}</Button>
        </Box>
      ) : empty && !loading ? (
        <Box borderWidth={1} borderStyle="dashed" borderColor={tokens['border.strong']} borderRadius={px(tokens['radius.card'])} paddingVertical={56} paddingHorizontal={24}>
          <EmptyState title={empty.title} description={empty.description} padding={0} />
        </Box>
      ) : (
        <DataTable
          label={title}
          columns={table}
          rows={rows}
          rowKey={(row) => row.id}
          onRowClick={(row) => onOpen(row.id)}
          selectedKey={selectedId}
          loading={loading}
          emptyLabel={noResults}
        />
      )}
    </>
  )
}

export { KnowledgeList }
export type { KnowledgeListProps, KnowledgeRow, KnowledgeValidation }
