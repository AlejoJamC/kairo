import { useState, type ReactElement } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'
import { Skeleton } from './loading'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

// Previous conversations about this ticket. Opens from the clock of the
// assistant header, which is passed as the trigger.

type Conversation = {
  id: string
  /** The first question. */
  question: string
  /** "You · today 09:20". */
  meta: string
}

type ConversationListProps = {
  trigger: ReactElement<Record<string, unknown>>
  title: string
  /** Newest first. */
  items: readonly Conversation[]
  onSelect: (id: string) => void
  loading?: boolean
  emptyText: string
  error?: { message: string; retryLabel: string; onRetry: () => void }
}

function ConversationList({ trigger, title, items, onSelect, loading, emptyText, error }: ConversationListProps) {
  const [open, setOpen] = useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger>{trigger}</PopoverTrigger>
      <PopoverContent label={title} align="end" width={300}>
        <Box display="flex" flexDirection="column" gap={2}>
          <Text display="block" fontSize={12.5} fontWeight={600} color={tokens['text.primary']} paddingVertical={6} paddingHorizontal={8}>
            {title}
          </Text>
          {loading ? (
            [0, 1].map((index) => (
              <Box key={index} height={44} display="flex" flexDirection="column" justifyContent="center" gap={8} paddingHorizontal={8}>
                <Skeleton height={10} width="70%" />
                <Skeleton height={9} width="40%" />
              </Box>
            ))
          ) : error ? (
            <Box role="alert" display="flex" alignItems="center" gap={8} padding={8}>
              <Text fontSize={12.5} color={tokens['color.bad-ink']}>
                {error.message}
              </Text>
              <Button variant="link" size="sm" onPress={error.onRetry}>
                {error.retryLabel}
              </Button>
            </Box>
          ) : items.length === 0 ? (
            <Text display="block" fontSize={12.5} color={tokens['text.tertiary']} padding={8}>
              {emptyText}
            </Text>
          ) : (
            items.map((item) => (
              <Pressable
                key={item.id}
                type="button"
                onClick={() => {
                  setOpen(false)
                  onSelect(item.id)
                }}
                display="flex"
                flexDirection="column"
                justifyContent="center"
                gap={2}
                minHeight={44}
                width="100%"
                paddingHorizontal={8}
                borderRadius={px(tokens['radius.field'])}
                hoverStyle={{ backgroundColor: tokens['surface.hover'] }}
                textAlign="left"
              >
                <Text fontSize={12.5} fontWeight={500} color={tokens['text.primary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {item.question}
                </Text>
                <Text fontSize={11.5} color={tokens['text.tertiary']}>
                  {item.meta}
                </Text>
              </Pressable>
            ))
          )}
        </Box>
      </PopoverContent>
    </Popover>
  )
}

export { ConversationList }
export type { ConversationListProps, Conversation }
