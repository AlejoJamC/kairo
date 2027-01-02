import { Avatar } from './avatar'
import { ColorField } from './section'
import { Box, Text } from './layout'

type InboxPhoneProps = {
  label: string
  title: string
  /** Text of the unread pill. */
  unread: string
  rows: readonly { subject: string; name: string; time: string }[]
}

const INK = "var(--kairo-color-on-field)";

/** The unread inbox on a phone, on a lilac field: the problem of not knowing what to do first. */
function InboxPhone({ label, title, unread, rows }: InboxPhoneProps) {

  return (
    <ColorField field="lilac" label={label} minHeight={300}>
      <Box
        position="absolute"
        bottom={-12}
        left="50%"
        width={300}
        height={260}
        marginLeft={-150}
        padding={22}
        paddingHorizontal={18}
        display="flex"
        flexDirection="column"
        gap={14}
        borderWidth={10}
        borderBottomWidth={0}
        borderStyle="solid"
        borderColor={INK}
        borderTopLeftRadius={46}
        borderTopRightRadius={46}
        backgroundColor="var(--kairo-surface-page)"
        color={INK}
      >
        <Box aria-hidden alignSelf="center" width={96} height={24} borderRadius={999} backgroundColor={INK} />
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={12}>
          <Text fontSize={18} fontWeight={600} lineHeightRatio={1.15} letterSpacing={-0.18}>{title}</Text>
          <Text display="inline-flex" alignItems="center" height={26} paddingHorizontal={10} borderRadius={999} backgroundColor="var(--kairo-color-accent)" color="var(--kairo-color-on-accent)" fontSize={12} fontWeight={600} whiteSpace="nowrap">
            {unread}
          </Text>
        </Box>
        {rows.map((row, index) => (
          <Box key={row.subject} display="flex" alignItems="center" gap={12} paddingVertical={8} borderBottomWidth={index === rows.length - 1 ? 0 : 1} borderStyle="solid" borderBottomColor="var(--kairo-color-line)">
            <Avatar name={row.name} seed={row.name} size={34} />
            <Box flexGrow={1} minWidth={0} display="flex" flexDirection="column" gap={2}>
              <Text fontSize={13.5} fontWeight={600} whiteSpace="nowrap" overflow="hidden" textOverflow="ellipsis">{row.subject}</Text>
              <Text fontSize={12} color="var(--kairo-color-muted)">{row.name}</Text>
            </Box>
            <Text font="mono" fontSize={11} color="var(--kairo-color-faint)">{row.time}</Text>
          </Box>
        ))}
      </Box>
    </ColorField>
  );
}

export { InboxPhone }
