import { useKeyboardCommands } from './lib/keyboard-commands'
import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { IconButton } from './button'
import { Callout } from './callout'
import { Icon } from './icon'
import { Kbd } from './kbd'
import { Box } from './layout'
import { Menu, MenuItem } from './menu'
import { PlainTextarea } from './plain'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Resizer } from './resizer'
import { SlashCommands, slashOptionId, type SlashCommand, type SlashCommandsLabels } from './slash-commands'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'

// The input to ask the AI, fixed at the bottom of the assistant panel: one row
// with + (the Add menu), the field and send; what is added goes above the field. Enter sends, Shift+Enter adds a
// line. While an answer is running the field stays editable, send becomes Stop
// and Esc stops it; no new question can be sent until it ends. The field grows
// with its content up to 180px. The agent can drag the bar on top of the card
// to set its own height (ASK_HEIGHT); until then the height follows the content.

/**
 * Limits of the height handle, in pixels. The maximum makes the footer of the box as tall as the ticket
 * composer at its own maximum: both top borders meet when both boxes are fully open.
 */
const ASK_HEIGHT = { min: 30, max: 366 } as const

type AskBoxProps = {
  value: string
  onChange: (value: string) => void
  onSend: () => void
  onStop?: () => void
  /** An answer is running. */
  answering?: boolean
  /** The last question was not sent. The text is kept. */
  error?: boolean
  onRetry?: () => void
  /** Commands offered while the text starts with "/" or when Commands is chosen in the Add menu; choosing one clears the text. */
  commands?: { items: readonly SlashCommand[]; onChoose: (id: string) => void; labels: SlashCommandsLabels }
  /** Adds a mention to the text. The row of the Add menu is disabled without it. */
  onMention?: () => void
  /** Attaches a file. The row of the Add menu is disabled without it. */
  onAttach?: () => void
  /** What was added from the + menu, as attachment chips above the field. */
  attachments?: ReactNode
  /** No channel connected: the whole box is off; the placeholder says why. */
  disabled?: boolean
  /** Moves the focus to the field (Cmd+J); `onFocused` tells the caller it happened. */
  autoFocus?: boolean
  onFocused?: () => void
  /** `resize` names the height handle; without it the handle is not rendered. */
  labels: {
    placeholder: string
    answeringPlaceholder?: string
    textarea: string
    send: string
    stop: string
    retry: string
    error: string
    resize?: string
    /** Name of the + button, "Add context, commands or model". */
    add: string
    /** Name of the Add menu, "Add". */
    addMenu: string
    mention: string
    commands: string
    attach: string
  }
}

function grow(element: HTMLElement) {
  const target = element as HTMLTextAreaElement
  target.style.height = 'auto'
  target.style.height = `${Math.min(180, Math.max(ASK_HEIGHT.min, target.scrollHeight))}px`
}

const MENU_ICON = { size: 14, color: tokens['text.tertiary'] } as const

function AskBox({ value, onChange, onSend, onStop, answering, error, onRetry, commands: offered, onMention, onAttach, attachments, disabled, autoFocus, onFocused, labels }: AskBoxProps) {
  const commands = useKeyboardCommands() ? offered : undefined
  const filled = value.trim().length > 0 && !disabled
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const control = wide ? 30 : px(tokens['size.nav'])
  const field = useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  // The command list was opened from the Add menu instead of by typing "/".
  const [listed, setListed] = useState(false)
  const [addOpen, setAddOpen] = useState(false)
  // The height the agent chose by dragging; null while the height follows the content.
  const [chosen, setChosen] = useState<number | null>(null)
  const [fitted, setFitted] = useState<number>(ASK_HEIGHT.min)
  const listId = useId()
  // "/" as the first character asks for a command by name; a space ends it.
  const typingCommand = value.startsWith('/') && !/\s/.test(value)
  const matches = !commands ? [] : typingCommand ? commands.items.filter((item) => item.command.startsWith(value)) : listed && !value ? commands.items : []
  // A command nobody has: the menu says so, and ↵ sends it as a question.
  const unmatched = typingCommand && !!commands && matches.length === 0 && !!commands.labels.noMatch && !answering && !dismissed
  const menuOpen = !answering && !dismissed && matches.length > 0
  const current = Math.min(highlighted, Math.max(0, matches.length - 1))
  useEffect(() => {
    setHighlighted(0)
    if (!typingCommand) setDismissed(false)
    if (value) setListed(false)
  }, [value, typingCommand])
  const choose = (id: string) => {
    onChange('')
    setListed(false)
    commands?.onChoose(id)
  }
  useEffect(() => {
    if (!autoFocus) return
    field.current?.focus()
    onFocused?.()
  }, [autoFocus, onFocused])
  useEffect(() => {
    const element = field.current
    if (!element) return
    if (chosen !== null) {
      element.style.height = ''
      return
    }
    if (value) grow(element)
    else element.style.height = 'auto'
    setFitted(Math.round(element.offsetHeight))
  }, [value, chosen])
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (menuOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault()
        const step = event.key === 'ArrowDown' ? 1 : -1
        setHighlighted((current + step + matches.length) % matches.length)
        return
      }
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault()
        choose(matches[current]!.id)
        return
      }
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        setDismissed(true)
        setListed(false)
        return
      }
    }
    if (event.key === 'Escape' && answering) {
      event.preventDefault()
      onStop?.()
      return
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      if (filled && !answering) onSend()
    }
  }
  // The menu hands the focus back to its trigger as it closes; the field takes it from there.
  const fromMenu = (action: () => void) => {
    setAddOpen(false)
    action()
    setTimeout(() => field.current?.focus(), 0)
  }
  const showCommands = () => {
    setDismissed(false)
    setListed(true)
  }
  const hasCommands = !!commands && commands.items.length > 0
  return (
    <Box position="relative" display="flex" flexDirection="column" gap={8} opacity={disabled ? 0.6 : 1}>
      {(menuOpen || unmatched) && commands && (
        // Opens upward, over the box.
        <Box position="absolute" left={0} right={0} bottom="100%" marginBottom={8} zIndex={10}>
          <SlashCommands id={listId} commands={matches} active={current} onActiveChange={setHighlighted} onChoose={choose} typed={value} labels={commands.labels} />
        </Box>
      )}
      {error && (
        <Callout tone="error" actionLabel={onRetry ? labels.retry : undefined} onAction={onRetry}>
          {labels.error}
        </Callout>
      )}
      {attachments && (
        <Box display="flex" flexWrap="wrap" gap={6}>
          {attachments}
        </Box>
      )}
      <Box
        borderWidth={1}
        borderStyle="solid"
        borderColor={focused ? tokens['accent.line'] : tokens['border.default']}
        borderRadius={wide ? px(tokens['radius.block']) : 28}
        backgroundColor={disabled ? tokens['surface.sunken'] : tokens['surface.panel']}
        boxShadow={focused ? `0 0 0 3px ${tokens['accent.soft']}` : undefined}
        overflow="hidden"
      >
        {wide && labels.resize && (
          <Box marginBottom={-4}>
            <Resizer
              orientation="horizontal"
              invert
              label={labels.resize}
              value={chosen ?? Math.max(fitted, ASK_HEIGHT.min)}
              min={ASK_HEIGHT.min}
              max={ASK_HEIGHT.max}
              onValueChange={setChosen}
              onReset={() => setChosen(null)}
            />
          </Box>
        )}
        <Box display="flex" alignItems="flex-end" gap={4} padding={5}>
          <Popover open={addOpen} onOpenChange={setAddOpen}>
            <PopoverTrigger>
              <IconButton label={labels.add} title={labels.add} width={control} height={control} borderRadius={px(tokens['radius.pill'])} disabled={disabled} backgroundColor={addOpen ? tokens['surface.hover'] : undefined}>
                <Icon name="plus" size={16} />
              </IconButton>
            </PopoverTrigger>
            <PopoverContent role="menu" label={labels.addMenu} side="top" align="start" width={252}>
              <Menu label={labels.addMenu}>
                <MenuItem
                  label={labels.mention}
                  icon={<Icon name="ticket" {...MENU_ICON} />}
                  shortcut={<Kbd alignSelf="center">@</Kbd>}
                  disabled={!onMention}
                  onSelect={() => onMention && fromMenu(onMention)}
                />
                <MenuItem
                  label={labels.commands}
                  icon={<Icon name="spark" {...MENU_ICON} />}
                  shortcut={<Kbd alignSelf="center">/</Kbd>}
                  disabled={!hasCommands}
                  onSelect={() => fromMenu(showCommands)}
                />
                <MenuItem label={labels.attach} icon={<Icon name="clip" {...MENU_ICON} />} disabled={!onAttach} onSelect={() => onAttach && fromMenu(onAttach)} />
              </Menu>
            </PopoverContent>
          </Popover>
          <PlainTextarea
            ref={field}
            aria-label={labels.textarea}
            placeholder={answering ? (labels.answeringPlaceholder ?? labels.placeholder) : labels.placeholder}
            value={value}
            disabled={disabled}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false)
              setListed(false)
            }}
            aria-controls={menuOpen ? listId : undefined}
            aria-activedescendant={menuOpen ? slashOptionId(listId, matches[current]!) : undefined}
            rows={1}
            height={chosen ?? undefined}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={onKeyDown}
            display="block"
            flexGrow={1}
            flexShrink={1}
            flexBasis="0%"
            minWidth={0}
            minHeight={wide ? ASK_HEIGHT.min : control}
            paddingVertical={wide ? 5 : 10}
            paddingHorizontal={4}
            borderWidth={0}
            backgroundColor="transparent"
            fontSize={wide ? 13.5 : 16}
            lineHeight={wide ? 20.25 : 24}
            color={tokens['text.primary']}
            resize="none"
            // The card's halo is the focus mark; a native "auto" ring ignores a zero width.
            outlineStyle="none"
          />
          {answering ? (
            <IconButton label={labels.stop} title={`${labels.stop} · esc`} onPress={onStop} width={control} height={control} borderRadius={px(tokens['radius.pill'])} backgroundColor={tokens['surface.hover']}>
              <Icon name="square" size={11} color={tokens['text.secondary']} fill={tokens['text.secondary']} />
            </IconButton>
          ) : (
            <IconButton
              label={labels.send}
              title={`${labels.send} · ↵`}
              disabled={!filled}
              onPress={onSend}
              width={control}
              height={control}
              borderRadius={px(tokens['radius.pill'])}
              backgroundColor={filled ? tokens['accent.default'] : tokens['surface.hover']}
              hoverStyle={filled ? { opacity: 0.93 } : undefined}
            >
              <Icon name="arrowUp" size={15} color={filled ? tokens['text.onAccent'] : tokens['text.tertiary']} />
            </IconButton>
          )}
        </Box>
      </Box>
    </Box>
  )
}

export { AskBox }
export type { AskBoxProps }

/** The fixed foot of the Assistant tab that holds the ask box. */
function AskBoxFoot({ children }: { children: ReactNode }) {
  return (
    <Box borderTopWidth={1} borderStyle="solid" borderTopColor={tokens['border.default']} backgroundColor={tokens['surface.panel']} paddingTop={10} paddingHorizontal={12} paddingBottom={12} flexShrink={0}>
      {children}
    </Box>
  )
}

export { AskBoxFoot }
