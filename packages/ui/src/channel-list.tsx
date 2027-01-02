import { Box, Text } from './layout'

type ChannelListProps = {
  items: readonly { name: string; state: string; available: boolean }[]
}

function ChannelList({ items }: ChannelListProps) {
  return (
    <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexWrap="wrap" gap={8}>
      {items.map((channel) => (
        <Box tag="li" key={channel.name} display="flex" alignItems="center" gap={8} height={32} paddingHorizontal={14} borderRadius={999} backgroundColor="var(--kairo-surface-page)" fontSize={15}>
          <Box aria-hidden width={8} height={8} circle backgroundColor={channel.available ? 'var(--kairo-color-ok)' : 'var(--kairo-color-line-strong)'} />
          <Text>{channel.name} · <Text color={channel.available ? 'var(--kairo-color-ok-ink)' : 'var(--kairo-color-muted)'}>{channel.state}</Text></Text>
        </Box>
      ))}
    </Box>
  )
}

export { ChannelList }
