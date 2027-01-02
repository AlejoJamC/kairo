import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box, Text } from './layout'
import { SettingsCard } from './settings-row'

function PanelHeading({ title, note, children }: { title: string; note?: string; children?: ReactNode }) {
  return (
    <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={12} marginBottom={10}>
      <Box display="flex" flexWrap="wrap" alignItems="baseline" gap={10}>
        <Text tag="h2" display="block" margin={0} fontSize={15} fontWeight={600} color={tokens['text.primary']}>
          {title}
        </Text>
        {note && (
          <Text fontSize={12.5} color={tokens['text.tertiary']}>
            {note}
          </Text>
        )}
      </Box>
      {children}
    </Box>
  );
}

function PanelCard({ title, note, extra, children }: { title: string; note?: string; extra?: ReactNode; children: ReactNode }) {
  return (
    <SettingsCard aria-label={title}>
      <Box>
        <PanelHeading title={title} note={note}>
          {extra}
        </PanelHeading>
        {children}
      </Box>
    </SettingsCard>
  );
}

/** Cards side by side where they fit, one under the other where they do not. */
function PanelColumns({ min = 340, children }: { min?: number; children: ReactNode[] }) {
  return (
    <Box display="flex" flexWrap="wrap" alignItems="stretch" gap={12}>
      {children.map((child, index) => (
        <Box key={index} flexGrow={1} flexShrink={1} flexBasis={min} minWidth={0} display="flex" flexDirection="column">
          {child}
        </Box>
      ))}
    </Box>
  );
}

function MutedNote({ children }: { children: ReactNode }) {
  return (
    <Text tag="p" display="block" margin={0} fontSize={12.5} color={tokens['text.tertiary']}>
      {children}
    </Text>
  );
}

export { PanelHeading, PanelCard, PanelColumns, MutedNote }
