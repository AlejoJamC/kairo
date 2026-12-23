import { tokens } from '@kairo/tokens'
import { useMinWidth } from './lib/use-min-width'
import { Icon, type IconName } from './icon'
import { Kbd } from './kbd'
import { Box, Pressable, Text } from './layout'
import { px } from './lib/units'

// The command menu of the assistant: the answer types it can be asked for, by
// name. It opens over the ask box, typing "/" or choosing Commands in its Add
// menu, while the textarea keeps the focus.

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
  navigate: string
  choose: string
  close: string
  /** Shown when nothing matches what was typed: "No command matches “/devol”". */
  noMatch?: (typed: string) => string
  /** "Press ↵ to send it as a question." */
  noMatchHint?: string
}

type SlashCommandsProps = {
  /** Id of the list, for the textarea's aria-controls. */
  id: string
  commands: readonly SlashCommand[]
  /** Index of the highlighted item. */
  active: number
  onActiveChange: (index: number) => void
  onChoose: (id: string) => void
  /** What was typed, for the line that says nothing matches it. */
  typed?: string
  labels: SlashCommandsLabels
}

/** Id of an option, for the textarea's aria-activedescendant. */
const slashOptionId = (listId: string, command: SlashCommand) => `${listId}-${command.id}`

const LABEL = { font: 'mono', fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase', color: tokens['text.tertiary'] } as const

function SlashCommands({ id, commands, active, onActiveChange, onChoose, typed = '', labels }: SlashCommandsProps) {
  // Narrow screens: taller rows and no key footer.
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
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
      </Box>
      <Box id={id} role="listbox" aria-label={labels.list} display="flex" flexDirection="column" gap={1} padding={5}>
        {commands.length === 0 && labels.noMatch && (
          <Box paddingVertical={12} paddingHorizontal={8}>
            <Text tag="div" display="block" fontSize={12.5} color={tokens['text.secondary']}>
              {labels.noMatch(typed)}
            </Text>
            <Text tag="div" display="block" fontSize={12} color={tokens['text.tertiary']}>
              {labels.noMatchHint}
            </Text>
          </Box>
        )}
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
            minHeight={wide ? 40 : 44}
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
      <Box display={wide ? 'flex' : 'none'} alignItems="center" gap={12} paddingVertical={7} paddingHorizontal={12} borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']}>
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
