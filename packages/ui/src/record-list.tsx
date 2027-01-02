import type { ReactNode } from 'react'
import { useId } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Box, Pressable, Text } from './layout'
import { Skeleton } from './loading'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// Short list of facts or things inside a record: last processes, last times of an
// error, channels, messages, invitations. Who or what on the left, when on the right.

type RecordItem = {
  id: string
  /** Who or what; a status-label can take the place of the name. */
  name: ReactNode
  /** Detail under the name. */
  detail?: ReactNode
  /** The name is an email or a code: mono. */
  mono?: boolean
  /** Failure under the detail. */
  error?: string
  /** Right column: the time and another fact. */
  time?: { label: string; dateTime?: string; fact?: string; tone?: 'bad' }
  /** Right column when it is not a time: a status-label, mini bars or a chip. */
  end?: ReactNode
  onPress?: () => void
}

type RecordListProps = {
  /** Header of the list; it also names it. */
  label: string
  items: readonly RecordItem[]
  /** Said when there is nothing ("No open invitations."). */
  emptyLabel: string
  /** "and 10 more", or the way to the full page. */
  more?: string
  loading?: boolean
  error?: { message: string; retryLabel: string; onRetry: () => void }
}

function RecordList({ label, items, emptyLabel, more, loading, error }: RecordListProps) {
  const labelId = useId()
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box>
      <Text id={labelId} tag="div" role="heading" aria-level={3} display="block" paddingBottom={4} font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
        {label}
      </Text>
      {error ? (
        <Box role="alert" display="flex" alignItems="center" gap={8} paddingVertical={8}>
          <Text fontSize={13} color={tokens['color.bad-ink']}>{error.message}</Text>
          <Button variant="secondary" onPress={error.onRetry}>{error.retryLabel}</Button>
        </Box>
      ) : loading ? (
        <Box display="flex" flexDirection="column" gap={14} paddingVertical={10}>
          <Skeleton height={11} width="70%" />
          <Skeleton height={11} width="55%" />
        </Box>
      ) : items.length === 0 ? (
        <Text tag="p" display="block" margin={0} paddingVertical={8} fontSize={13} color={tokens['text.tertiary']}>
          {emptyLabel}
        </Text>
      ) : (
        <Box tag="ul" aria-labelledby={labelId} margin={0} padding={0} listStyle="none">
          {items.map((item) => (
            <Box key={item.id} tag="li" display="flex" alignItems="flex-start" justifyContent="space-between" gap={12} minHeight={wide ? undefined : 52} paddingVertical={8} borderBottomWidth={1} borderStyle="solid" borderBottomColor={tokens['border.default']}>
              <Who item={item} />
              {item.time ? (
                <Box display="flex" flexDirection="column" alignItems="flex-end" flexShrink={0}>
                  <Text tag="time" {...({ dateTime: item.time.dateTime } as object)} font="mono" fontSize={12} color={item.time.tone === 'bad' ? tokens['color.bad-ink'] : tokens['text.primary']} whiteSpace="nowrap">
                    {item.time.label}
                  </Text>
                  {item.time.fact && (
                    <Text font="mono" fontSize={12} color={tokens['text.tertiary']} whiteSpace="nowrap">{item.time.fact}</Text>
                  )}
                </Box>
              ) : item.end ? (
                <Box flexShrink={0}>{item.end}</Box>
              ) : null}
            </Box>
          ))}
        </Box>
      )}
      {more && !loading && !error && (
        <Text tag="p" display="block" margin={0} paddingTop={8} fontSize={12} color={tokens['text.tertiary']}>
          {more}
        </Text>
      )}
    </Box>
  )
}

function Who({ item }: { item: RecordItem }) {
  const body = (
    <>
      <Text tag="div" display="block" font={item.mono ? 'mono' : undefined} fontSize={item.mono ? 12 : 13} fontWeight={500} color={tokens['text.primary']} wordBreak="break-word">
        {item.name}
      </Text>
      {item.detail && (
        <Text tag="div" display="block" fontSize={12} color={tokens['text.tertiary']}>{item.detail}</Text>
      )}
      {item.error && (
        <Text tag="div" display="block" font="mono" fontSize={12} color={tokens['color.bad-ink']}>{item.error}</Text>
      )}
    </>
  )
  if (!item.onPress) {
    return <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>{body}</Box>
  }
  return (
    <Pressable onClick={item.onPress} display="block" flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} textAlign="left" borderRadius={px(tokens['radius.control'])} hoverStyle={{ backgroundColor: tokens['surface.hover'] }}>
      {body}
    </Pressable>
  )
}

export { RecordList }
export type { RecordListProps, RecordItem }
