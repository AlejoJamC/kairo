import { tokens } from '@kairo/tokens'
import { Box, Text } from './layout'
import { Skeleton } from './loading'

// Dot and word that say how something that runs on its own is doing: a channel,
// a run, a delivery, a person. The word is always there; the dot is decoration.

type StatusTone = 'ok' | 'warn' | 'bad' | 'off'

const DOT: Record<StatusTone, string> = {
  ok: tokens['color.ok'],
  warn: tokens['color.warn'],
  bad: tokens['color.bad'],
  off: tokens['data.none'],
}

const MAIN_TEXT: Record<StatusTone, string> = {
  ok: tokens['text.primary'],
  warn: tokens['color.sla-alert-ink'],
  bad: tokens['color.bad-ink'],
  off: tokens['text.tertiary'],
}

type StatusLabelProps = {
  /** Without a tone the state is unknown and shows a dash. */
  tone?: StatusTone
  children?: string
  /** main: the state is what was looked for. neutral: it goes with another piece of data. */
  variant?: 'main' | 'neutral'
  loading?: boolean
}

function StatusLabel({ tone, children, variant = 'main', loading }: StatusLabelProps) {
  if (loading) return <Skeleton width={72} height={12} />
  if (!tone) {
    return <Text color={tokens['text.tertiary']}>—</Text>
  }
  const main = variant === 'main'
  return (
    <Box tag="span" display="inline-flex" alignItems="center" gap={6}>
      <Box tag="span" width={main ? 7 : 6} height={main ? 7 : 6} flexShrink={0} circle backgroundColor={DOT[tone]} aria-hidden />
      <Text
        font={main ? undefined : 'mono'}
        fontSize={main ? 13 : 12}
        fontWeight={main && (tone === 'warn' || tone === 'bad') ? 500 : 400}
        color={main ? MAIN_TEXT[tone] : tokens['text.tertiary']}
        whiteSpace="nowrap"
      >
        {children}
      </Text>
    </Box>
  )
}

export { StatusLabel }
export type { StatusLabelProps, StatusTone }
