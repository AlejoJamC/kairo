import { useKeyboardCommands } from './lib/keyboard-commands'
import { useState } from 'react'
import { tokens } from '@kairo/tokens'
import { Badge } from './badge'
import { Button, IconButton } from './button'
import { Callout } from './callout'
import { Chip } from './chip'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { Skeleton } from './loading'
import { PlainInput, PlainTextarea } from './plain'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { px } from './lib/units'
import type { KnowledgeValidation } from './knowledge-list'

// The editor of one knowledge item, next to the list: what Kairo proposes is
// reviewed with its source and published, or discarded, by a person.

type ArticleEditorProps = {
  published: boolean
  /** Class chip, "Policy". */
  classLabel: string | null
  title: string
  content: string
  onChange: (patch: { title?: string; content?: string }) => void
  /** The citations the proposal comes from; empty for what a person wrote. */
  quotes?: readonly string[]
  /** The citations could not be loaded. */
  quotesError?: string
  validation?: KnowledgeValidation | null
  /** Other warnings of the review. */
  notes?: readonly string[]
  loading?: boolean
  saving?: boolean
  publishing?: boolean
  canSave: boolean
  canPublish: boolean
  /** Unsaved changes: closing asks first. */
  dirty: boolean
  error?: string
  onSave: () => void
  /** Drafts only. */
  onPublish?: () => void
  /** Discards a draft, after asking. */
  onDiscard?: () => void
  /** Removes a published item. */
  onDelete?: () => void
  onClose: () => void
  labels: {
    title: string
    content: string
    titlePlaceholder: string
    contentPlaceholder: string
    draft: string
    published: string
    source: string
    note: string
    save: string
    publish: string
    discard: string
    delete: string
    close: string
    /** "Discard the changes?" */
    confirm: string
    confirmAction: string
  }
}

type Pending = 'close' | 'discard' | null

const FIELD = {
  width: '100%',
  color: tokens['text.primary'],
  backgroundColor: tokens['surface.sunken'],
  borderWidth: 1,
  borderStyle: 'solid',
  borderColor: tokens['border.default'],
  borderRadius: px(tokens['radius.field']),
  outlineWidth: 0,
  focusStyle: { borderColor: tokens['accent.line'], boxShadow: `0 0 0 3px ${tokens['accent.soft']}` },
} as const

function ArticleEditor({ published, classLabel, title, content, onChange, quotes = [], quotesError, validation, notes = [], loading, saving, publishing, canSave, canPublish, dirty, error, onSave, onPublish, onDiscard, onDelete, onClose, labels }: ArticleEditorProps) {
  const keyboard = useKeyboardCommands()
  const [pending, setPending] = useState<Pending>(null)
  const busy = saving || publishing
  const run = () => {
    const action = pending
    setPending(null)
    if (action === 'close') onClose()
    else if (action === 'discard') onDiscard?.()
  }
  return (
    <Box
      display="flex"
      flexDirection="column"
      flexGrow={1}
      minHeight={0}
      onKeyDown={(event) => {
        if (keyboard && event.key === 'Enter' && (event.metaKey || event.ctrlKey) && canSave && !busy) {
          event.preventDefault()
          onSave()
        }
      }}
    >
      <Box display="flex" flexDirection="column" gap={14} flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} scroll paddingVertical={18} paddingHorizontal={16}>
        <Box display="flex" alignItems="center" gap={8}>
          {published ? <Chip size="sm">{labels.published}</Chip> : <Badge variant="draft">{labels.draft}</Badge>}
          {classLabel && <Chip size="sm">{classLabel}</Chip>}
          <Box flexGrow={1} />
          <IconButton label={labels.close} onPress={() => (dirty ? setPending('close') : onClose())}>
            <Icon name="x" size={14} color={tokens['text.tertiary']} />
          </IconButton>
        </Box>
        {error && <Callout tone="error">{error}</Callout>}
        {loading ? (
          <>
            <Skeleton height={24} width="50%" />
            {[0, 1, 2, 3, 4].map((index) => (
              <Skeleton key={index} height={12} />
            ))}
          </>
        ) : (
          <>
            <PlainInput aria-label={labels.title} value={title} placeholder={labels.titlePlaceholder} onChange={(event) => onChange({ title: event.target.value })} paddingVertical={8} paddingHorizontal={12} fontSize={15} fontWeight={600} {...FIELD} />
            <PlainTextarea aria-label={labels.content} value={content} placeholder={labels.contentPlaceholder} rows={9} resize="vertical" onChange={(event) => onChange({ content: event.target.value })} paddingVertical={10} paddingHorizontal={12} fontSize={14} lineHeight={23} {...FIELD} />
          </>
        )}
        {(quotes.length > 0 || quotesError || validation || notes.length > 0) && (
          <Box display="flex" flexDirection="column" gap={6}>
            <Text tag="h3" margin={0} fontSize={13} fontWeight={600} color={tokens['text.primary']}>
              {labels.source}
            </Text>
            {quotesError && <Callout tone="error">{quotesError}</Callout>}
            {quotes.map((quote, index) => (
              <Text key={index} tag="blockquote" display="block" margin={0} paddingVertical={12} paddingHorizontal={14} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sunken']} whiteSpace="pre-wrap" fontSize={13} lineHeightRatio={1.55} color={tokens['text.secondary']}>
                {quote}
              </Text>
            ))}
            {validation && (
              <Box display="flex" alignItems="center" gap={6}>
                <Icon name={validation.tone === 'ok' ? 'check' : 'alert'} size={12} color={tokens[validation.tone === 'ok' ? 'color.ok-ink' : 'sla.alertLabel']} />
                <Text fontSize={12.5} color={tokens[validation.tone === 'ok' ? 'color.ok-ink' : 'sla.alertLabel']}>{validation.text}</Text>
              </Box>
            )}
            {notes.map((note) => (
              <Text key={note} fontSize={12} color={tokens['text.tertiary']}>{note}</Text>
            ))}
          </Box>
        )}
        <Callout>{labels.note}</Callout>
      </Box>
      <Box display="flex" alignItems="center" gap={6} paddingVertical={12} paddingHorizontal={16} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
        <Popover open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
          <PopoverTrigger>
            {published ? (
              onDelete ? <Button variant="ghost" disabled={busy} onPress={onDelete}>{labels.delete}</Button> : <Box />
            ) : onDiscard ? (
              <Button disabled={busy} onPress={() => setPending('discard')}>{labels.discard}</Button>
            ) : (
              <Box />
            )}
          </PopoverTrigger>
          <PopoverContent label={labels.confirm} align="start" side="top">
            <Box padding={12} display="flex" flexDirection="column" gap={8}>
              <Text fontSize={12.5} color={tokens['text.primary']}>{labels.confirm}</Text>
              <Button variant="ghost" onPress={run}>{labels.confirmAction}</Button>
            </Box>
          </PopoverContent>
        </Popover>
        <Box flexGrow={1} />
        <Button variant={published ? 'primary' : 'secondary'} disabled={!canSave || publishing} loading={saving} onPress={onSave}>
          {labels.save}
        </Button>
        {!published && onPublish && (
          <Button variant="primary" disabled={!canPublish || saving} loading={publishing} onPress={onPublish}>
            {labels.publish}
          </Button>
        )}
      </Box>
    </Box>
  )
}

export { ArticleEditor }
export type { ArticleEditorProps }
