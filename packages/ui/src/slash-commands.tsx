import { tokens } from '@kairo/tokens'
import { Icon, type IconName } from './icon'
import { Kbd } from './kbd'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'

// The command menu of the assistant: the answer types it can be asked for, by
// name. It opens over the ask box while the textarea keeps the focus.

type SlashCommand = {
  id: string
  /** "/draft". */
  command: string
  description: string
  icon: IconName
}

type SlashCommandsLabels = {
  /** Accessible name of the list, "Assistant commands". */
  list: string
  /** "COMMANDS". */
  title: string
  /** "@ adds context". */
  hint?: string
  navigate: string
  choose: string
  close: string
}

type SlashCommandsProps = {
  /** Id of the list, for the textarea's aria-controls. */
  id: string
  commands: readonly SlashCommand[]
  /** Index of the highlighted item. */
  active: number
  onActiveChange: (index: number) => void
  onChoose: (id: string) => void
  labels: SlashCommandsLabels
}

/** Id of an option, for the textarea's aria-activedescendant. */
const slashOptionId = (listId: string, command: SlashCommand) => `${listId}-${command.id}`

const LABEL = { font: 'mono', fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase', color: tokens['text.tertiary'] } as const

function SlashCommands({ id, commands, active, onActiveChange, onChoose, labels }: SlashCommandsProps) {
  return (
    <Box
      overflow="hidden"
      backgroundColor={tokens['surface.panel']}
      borderWidth={1}
      borderStyle="solid"
      borderColor={tokens['border.default']}
      borderRadius={px(tokens['radius.card'])}
      boxShadow={tokens['shadow.pop']}
    >
      <Box display="flex" alignItems="center" gap={8} paddingVertical={8} paddingHorizontal={12} borderBottomWidth={1} borderStyle="solid" borderBottomColor={tokens['border.default']}>
        <Text {...LABEL}>{labels.title}</Text>
        <Box flexGrow={1} />
        <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
          {labels.hint}
        </Text>
      </Box>
      <Box id={id} role="listbox" aria-label={labels.list} display="flex" flexDirection="column" gap={1} padding={5}>
        {commands.map((command, index) => (
          <Pressable
            key={command.id}
            id={slashOptionId(id, command)}
            type="button"
            role="option"
            aria-selected={index === active}
            tabIndex={-1}
            onMouseEnter={() => onActiveChange(index)}
            // Pressing must not take the focus away from the textarea.
            onMouseDown={(event: { preventDefault: () => void }) => event.preventDefault()}
            onClick={() => onChoose(command.id)}
            display="flex"
            alignItems="center"
            gap={10}
            minHeight={38}
            paddingHorizontal={8}
            borderRadius={px(tokens['radius.control'])}
            textAlign="left"
            backgroundColor={index === active ? tokens['surface.hover'] : 'transparent'}
          >
            <Box width={22} height={22} borderRadius={6} flexShrink={0} display="flex" alignItems="center" justifyContent="center" backgroundColor={tokens['accent.soft']}>
              <Icon name={command.icon} size={12} color={tokens['accent.ink']} />
            </Box>
            <Box display="flex" flexDirection="column" flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0}>
              <Text font="mono" fontSize={12} color={tokens['text.primary']}>
                {command.command}
              </Text>
              <Text fontSize={12} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                {command.description}
              </Text>
            </Box>
          </Pressable>
        ))}
      </Box>
      <Box display="flex" alignItems="center" gap={12} paddingVertical={7} paddingHorizontal={12} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
        {(
          [
            [['↑', '↓'], labels.navigate],
            [['↵'], labels.choose],
            [['esc'], labels.close],
          ] as const
        ).map(([keys, label]) => (
          <Box key={label} display="flex" alignItems="center" gap={4}>
            {keys.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
            <Text fontSize={11} color={tokens['text.tertiary']}>
              {label}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export { SlashCommands, slashOptionId }
export type { SlashCommand, SlashCommandsProps, SlashCommandsLabels }
