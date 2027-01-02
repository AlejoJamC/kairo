import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Icon, type IconName } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'

// A single-action status card of the access pages: authentication errors,
// expired invitations and "check your email". The error variant announces
// itself as an alert and carries the error code.

type StatusPanelProps = {
  title: string
  description: ReactNode
  /** neutral: centered, one secondary action. error: alert icon, stacked actions and code footer. */
  tone?: 'neutral' | 'error'
  icon?: IconName
  action: { label: string; onPress: () => void }
  /** Neutral variant: the single action in the accent, for an account without access. */
  primary?: boolean
  /** Second action under the first (error variant: back to home). */
  secondary?: { label: string; onPress: () => void }
  /** Neutral variant: a small line above the action. */
  note?: string
  /** Error variant: code and the support link. */
  errorCode?: string
  support?: ReactNode
}

function StatusPanel({ title, description, tone = 'neutral', icon, action, secondary, note, errorCode, support, primary }: StatusPanelProps) {
  const error = tone === 'error'
  const align = error ? 'left' : 'center'
  return (
    <Box
      role={error ? 'alert' : undefined}
      width="100%"
      maxWidth={error ? 460 : 440}
      overflow="hidden"
      borderRadius={px(tokens['radius.sheet'])}
      backgroundColor={tokens['surface.page']}
    >
      <Box display="flex" flexDirection="column" alignItems={error ? 'flex-start' : 'center'} gap={20} paddingTop={40} paddingHorizontal={32} paddingBottom={32}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="center"
          width={48}
          height={48}
          borderRadius={14}
          backgroundColor={error ? tokens['color.bad-soft'] : tokens['surface.sidebar']}
        >
          <Icon name={icon ?? (error ? 'alert' : 'clock')} size={22} color={error ? tokens['color.bad-ink'] : tokens['text.primary']} />
        </Box>
        <Box display="flex" flexDirection="column" gap={8}>
          <Text tag="h1" display="block" margin={0} textAlign={align} fontSize={24} lineHeightRatio={1.2} letterSpacing={-0.48} fontWeight={600} color={tokens['text.primary']}>
            {title}
          </Text>
          <Text tag="p" display="block" margin={0} textAlign={align} fontSize={15} lineHeightRatio={1.5} color={tokens['text.secondary']}>
            {description}
          </Text>
        </Box>
        {note && (
          <Text tag="p" display="block" margin={0} textAlign={align} fontSize={13} color={tokens['text.secondary']}>
            {note}
          </Text>
        )}
        <Box display="flex" flexDirection="column" gap={8} width="100%">
          <Button variant={error || primary ? 'primary' : 'soft'} size="webXl" full onPress={action.onPress}>
            {action.label}
          </Button>
          {secondary && (
            <Button variant="soft" size="webXl" full onPress={secondary.onPress}>
              {secondary.label}
            </Button>
          )}
        </Box>
      </Box>
      {error && (errorCode || support) && (
        <Box display="flex" flexDirection="row" alignItems="center" justifyContent="space-between" gap={12} paddingVertical={16} paddingHorizontal={32} backgroundColor={tokens['surface.sunken']}>
          {errorCode ? (
            <Text flexShrink={1} fontSize={13} color={tokens['text.secondary']}>
              {errorCode}
            </Text>
          ) : <Box />}
          {support}
        </Box>
      )}
    </Box>
  )
}

export { StatusPanel }
export type { StatusPanelProps }
