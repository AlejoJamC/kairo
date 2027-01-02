import { Avatar } from './avatar'
import { Icon } from './icon'
import { Box, Text } from './layout'

type TeamGrowthProps = {
  /** Describes the drawing for assistive technology. */
  label: string
  oneLabel: string
  teamLabel: string
  /** Initials of the team members. */
  team: readonly string[]
}

function TeamGrowth({ label, oneLabel, teamLabel, team }: TeamGrowthProps) {
  return (
    <Box role="img" aria-label={label} display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-around" gap={24} paddingVertical={40} paddingHorizontal={32} borderRadius={28} backgroundColor="var(--kairo-surface-hover)">
      <Box display="flex" flexDirection="column" alignItems="center" gap={14}>
        <Avatar name="LM" seed="LM" size={60} />
        <Text fontSize={17} fontWeight={600}>{oneLabel}</Text>
      </Box>
      <Box aria-hidden display="inline-flex" alignItems="center" justifyContent="center" width={46} height={46} circle backgroundColor="var(--kairo-color-text)">
        <Icon name="arrow" size={16} color="var(--kairo-surface-page)" />
      </Box>
      <Box display="flex" flexDirection="column" alignItems="center" gap={14}>
        <Box display="flex">
          {team.map((initials, index) => (
            <Box key={initials} marginLeft={index === 0 ? 0 : -12} borderRadius={999} borderWidth={3} borderStyle="solid" borderColor="var(--kairo-surface-hover)">
              <Avatar name={initials} seed={initials} size={60} />
            </Box>
          ))}
        </Box>
        <Text fontSize={17} fontWeight={600}>{teamLabel}</Text>
      </Box>
    </Box>
  )
}

export { TeamGrowth }
