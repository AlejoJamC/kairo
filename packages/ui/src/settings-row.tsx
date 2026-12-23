import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Icon, type IconName } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { Skeleton } from './loading'
import { useMinWidth } from './lib/use-min-width'

// One setting inside a Settings card: what it is, what it does and its control.
// Rows sit in a card; a divider separates consecutive rows.

type SettingsCardProps = {
  /** The card holds rows, which bring their own padding. */
  rows?: boolean
  'aria-label'?: string
  children: ReactNode
}

/** The card of every Settings section: on the sidebar surface, without border. */
function SettingsCard({ rows, children, ...aria }: SettingsCardProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  return (
    <Box
      {...aria}
      display="flex"
      flexDirection="column"
      gap={rows ? 0 : 14}
      paddingVertical={rows ? 0 : 18}
      paddingHorizontal={rows ? 0 : wide ? 20 : 16}
      borderRadius={px(tokens['radius.dialog'])}
      backgroundColor={tokens['surface.sidebar']}
    >
      {children}
    </Box>
  )
}

type SettingsRowProps = {
  title: string
  description?: string
  /** 18px icon before the text. */
  icon?: IconName
  /** The control on the right: select, button, link, switch or "coming soon". */
  children?: ReactNode
  /** The control is still loading: a shim bar in its place. */
  loading?: boolean
  /** The value could not be loaded. */
  error?: string
  /** Divider above (every row but the first of its card). */
  divider?: boolean
  /** id of the labelled control, when the title labels a form control. */
  controlId?: string
}

function SettingsRow({ title, description, icon, children, loading, error, divider, controlId }: SettingsRowProps) {
  const labelId = controlId ? `${controlId}-title` : undefined
  const descriptionId = controlId ? `${controlId}-description` : undefined
  return (
    <Box
      display="flex"
      flexWrap="wrap"
      alignItems="center"
      gap={14}
      paddingVertical={18}
      paddingHorizontal={20}
      borderTopWidth={divider ? 1 : 0}
      borderStyle="solid"
      borderTopColor={tokens['border.default']}
    >
      {icon && <Icon name={icon} size={18} color={tokens['text.tertiary']} strokeWidth={1.6} />}
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={200} display="flex" flexDirection="column" gap={3}>
        <Text tag={controlId ? 'label' : 'span'} id={labelId} htmlFor={controlId} fontWeight={500} color={tokens['text.primary']}>
          {title}
        </Text>
        {description && (
          <Text id={descriptionId} fontSize={12.5} lineHeightRatio={1.45} color={tokens['text.tertiary']}>
            {description}
          </Text>
        )}
        {error && (
          <Text fontSize={12} color={tokens['color.bad-ink']}>
            {error}
          </Text>
        )}
      </Box>
      {loading ? <Skeleton height={30} width={120} /> : children}
    </Box>
  )
}

export { SettingsCard, SettingsRow }
export type { SettingsCardProps, SettingsRowProps }
