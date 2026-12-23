import { useEffect, useRef } from 'react'
import { tokens } from '@kairo/tokens'
import { IconButton } from './button'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { ensureMotionStyles } from './lib/motion-css'
import { useEscape, useFocusScope } from './lib/overlay'
import { px } from './lib/units'
import { SourceList, type SourceListProps } from './source-list'

// The history of a ticket, in a drawer inside the queue pane, so the open ticket
// stays in view to compare. The caller places it in a positioned container.

type RelatedGroup = Pick<SourceListProps, 'title' | 'items' | 'loading' | 'emptyText' | 'error'> & { id: string }

type RelatedDrawerProps = {
  open: boolean
  onClose: () => void
  /** "Related history". */
  title: string
  /** Id of the ticket the history belongs to. */
  code: string
  closeLabel: string
  groups: readonly RelatedGroup[]
}

function RelatedDrawer({ open, ...props }: RelatedDrawerProps) {
  return open ? <Layer {...props} /> : null
}

function Layer({ onClose, title, code, closeLabel, groups }: Omit<RelatedDrawerProps, 'open'>) {
  const ref = useRef<HTMLElement | null>(null)
  useEffect(ensureMotionStyles, [])
  useEscape(onClose)
  useFocusScope(ref, false)
  return (
    <>
      <Box position="absolute" top={0} right={0} bottom={0} left={0} zIndex={tokens['z.drawer'] - 1} backgroundColor={tokens['surface.scrim']} onClick={onClose} aria-hidden />
      <Box
        ref={ref as never}
        role="dialog"
        aria-label={title}
        {...({ tabIndex: -1 } as object)}
        position="absolute"
        left={0}
        right={0}
        bottom={0}
        height="66%"
        maxHeight={440}
        zIndex={tokens['z.drawer']}
        display="flex"
        flexDirection="column"
        backgroundColor={tokens['surface.panel']}
        borderTopLeftRadius={px(tokens['radius.block'])}
        borderTopRightRadius={px(tokens['radius.block'])}
        boxShadow={tokens['shadow.pop']}
        fadeIn
      >
        <Box display="flex" alignItems="center" gap={8} flexShrink={0} paddingTop={14} paddingBottom={10} paddingLeft={16} paddingRight={10}>
          <Text tag="h2" display="block" margin={0} fontSize={15} fontWeight={600} color={tokens['text.primary']}>
            {title}
          </Text>
          <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
            {code}
          </Text>
          <Box flexGrow={1} />
          <IconButton label={closeLabel} onPress={onClose} {...({ 'data-kairo-close': '' } as object)}>
            <Icon name="x" size={14} color={tokens['text.tertiary']} />
          </IconButton>
        </Box>
        <Box display="flex" flexDirection="column" gap={16} flexGrow={1} flexShrink={1} flexBasis="0%" minHeight={0} scroll paddingHorizontal={16} paddingBottom={16}>
          {groups.map(({ id, ...group }) => (
            <SourceList key={id} sunken {...group} />
          ))}
        </Box>
      </Box>
    </>
  )
}

export { RelatedDrawer }
export type { RelatedDrawerProps, RelatedGroup }
