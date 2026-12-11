import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { tokens } from '@kairo/tokens'
import { Icon, type IconName } from './icon'
import { Box, Pressable, Text } from './layout'
import { PlainTextarea } from './plain'
import { Resizer } from './resizer'
import { SlashCommands, slashOptionId, type SlashCommand, type SlashCommandsLabels } from './slash-commands'
import { px } from './lib/units'

// The input to ask the AI, fixed at the bottom of the assistant panel. Enter
// sends, Shift+Enter adds a line. While an answer is running the send button
// becomes Stop and no new question can be sent. The textarea grows with its
// content up to 120px. The agent can drag the bar on top of the card to set its
// own height (ASK_HEIGHT); until then the height follows the content.

/**
 * Limits of the height handle, in pixels. The box is 3px taller around its textarea than the ticket
 * composer, so a textarea of 297px makes its footer as tall as the composer at its 300px maximum:
 * both top borders meet when both boxes are fully open.
 */
const ASK_HEIGHT = { min: 32, max: 297 } as const

type AskContext = {
  id: string
  label: string
  icon?: IconName
  /** Dashed "add context" chip. */
  add?: boolean
  onPress?: () => void
}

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
  contexts?: readonly AskContext[]
  /** Name of the model, shown in the selector chip. */
  model?: string
  hint?: string
  /** Hint shown instead once there is text, "⇧↵ new line". */
  hintFilled?: string
  /** Commands offered while the text starts with "/"; choosing one clears the text. */
  commands?: { items: readonly SlashCommand[]; onChoose: (id: string) => void; labels: SlashCommandsLabels }
  /** Moves the focus to the field (Cmd+J); `onFocused` tells the caller it happened. */
  autoFocus?: boolean
  onFocused?: () => void
  /** `resize` names the height handle; without it the handle is not rendered. */
  labels: { placeholder: string; answeringPlaceholder?: string; textarea: string; send: string; stop: string; retry: string; error: string; resize?: string }
}

const CHIP = {
  display: 'flex',
  alignItems: 'center',
  gap: 5,
  paddingVertical: 2,
  paddingHorizontal: 7,
  borderRadius: 6,
  borderWidth: 1,
  font: 'mono',
  fontSize: 11,
} as const

function grow(element: HTMLElement) {
  const target = element as HTMLTextAreaElement
  target.style.height = 'auto'
  target.style.height = `${Math.min(120, target.scrollHeight)}px`
}

function AskBox({ value, onChange, onSend, onStop, answering, error, onRetry, contexts, model, hint, hintFilled, commands, autoFocus, onFocused, labels }: AskBoxProps) {
  const filled = value.trim().length > 0
  const field = useRef<HTMLTextAreaElement>(null)
  const [focused, setFocused] = useState(false)
  const [highlighted, setHighlighted] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  // The height the agent chose by dragging; null while the height follows the content.
  const [chosen, setChosen] = useState<number | null>(null)
  const [fitted, setFitted] = useState<number>(ASK_HEIGHT.min)
  const listId = useId()
  // "/" as the first character asks for a command by name; a space ends it.
  const typingCommand = value.startsWith('/') && !/\s/.test(value)
  const matches = commands && typingCommand ? commands.items.filter((item) => item.command.startsWith(value)) : []
  const menuOpen = !answering && !dismissed && matches.length > 0
  const current = Math.min(highlighted, Math.max(0, matches.length - 1))
  useEffect(() => {
    setHighlighted(0)
    if (!typingCommand) setDismissed(false)
  }, [value, typingCommand])
  const choose = (id: string) => {
    onChange('')
    commands?.onChoose(id)
  }
  const lit = focused || filled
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
        return
      }
    }
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      if (filled && !answering) onSend()
    }
  }
  return (
    <Box position="relative">
      {menuOpen && commands && (
        // Opens upward, over the box.
        <Box position="absolute" left={0} right={0} bottom="100%" marginBottom={8} zIndex={10}>
          <SlashCommands id={listId} commands={matches} active={current} onActiveChange={setHighlighted} onChoose={choose} labels={commands.labels} />
        </Box>
      )}
    <Box
      borderWidth={1}
      borderStyle="solid"
      borderColor={lit ? tokens['accent.line'] : tokens['border.default']}
      borderRadius={12}
      backgroundColor={tokens['surface.panel']}
      boxShadow={lit ? `0 0 0 3px ${tokens['accent.soft']}` : tokens['shadow.xs']}
      overflow="hidden"
    >
      {labels.resize && (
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
      {contexts && contexts.length > 0 && (
        <Box display="flex" alignItems="center" gap={5} paddingTop={7} paddingHorizontal={8} flexWrap="wrap">
          {contexts.map((context) => {
            const content = (
              <>
                {context.icon && <Icon name={context.icon} size={11} color={tokens['text.tertiary']} />}
                <Text overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {context.label}
                </Text>
              </>
            )
            const chip = {
              ...CHIP,
              borderStyle: context.add ? ('dashed' as const) : ('solid' as const),
              borderColor: context.add ? tokens['border.strong'] : tokens['border.default'],
              backgroundColor: context.add ? 'transparent' : tokens['surface.sunken'],
              color: context.add ? tokens['text.tertiary'] : tokens['text.secondary'],
              maxWidth: 150,
            }
            return context.onPress ? (
              <Pressable key={context.id} type="button" onClick={context.onPress} {...chip} hoverStyle={{ borderColor: tokens['border.strong'] }}>
                {content}
              </Pressable>
            ) : (
              <Box key={context.id} {...chip}>
                {content}
              </Box>
            )
          })}
        </Box>
      )}
      {error && (
        <Box role="alert" display="flex" gap={8} paddingTop={6} paddingHorizontal={12}>
          <Text fontSize={12} color={tokens['color.bad-ink']}>
            {labels.error}
          </Text>
          {onRetry && (
            <Pressable type="button" onClick={onRetry} fontSize={12} color={tokens['color.bad-ink']} textDecoration="underline">
              {labels.retry}
            </Pressable>
          )}
        </Box>
      )}
      <PlainTextarea
        ref={field}
        aria-label={labels.textarea}
        placeholder={answering ? (labels.answeringPlaceholder ?? labels.placeholder) : labels.placeholder}
        value={value}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-controls={menuOpen ? listId : undefined}
        aria-activedescendant={menuOpen ? slashOptionId(listId, matches[current]!) : undefined}
        rows={1}
        height={chosen ?? undefined}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        display="block"
        width="100%"
        paddingTop={8}
        paddingHorizontal={12}
        paddingBottom={4}
        borderWidth={0}
        backgroundColor="transparent"
        fontSize={13.5}
        lineHeight={20.25}
        color={tokens['text.primary']}
        resize="none"
        // The card's halo is the focus mark; a native "auto" ring ignores a zero width.
        outlineStyle="none"
      />
      <Box display="flex" alignItems="center" gap={8} paddingTop={4} paddingHorizontal={8} paddingBottom={8} minWidth={0}>
        {model && (
          <Text
            display="flex"
            alignItems="center"
            gap={5}
            flexShrink={0}
            whiteSpace="nowrap"
            overflow="hidden"
            paddingVertical={3}
            paddingHorizontal={7}
            borderRadius={6}
            borderWidth={1}
            borderStyle="solid"
            borderColor={tokens['border.default']}
            font="mono"
            fontSize={11.5}
            color={tokens['text.secondary']}
          >
            <Box width={6} height={6} circle flexShrink={0} backgroundImage={`linear-gradient(135deg, ${tokens['accent.default']}, ${tokens['color.accent-indigo']})`} />
            {model}
          </Text>
        )}
        {(filled ? (hintFilled ?? hint) : hint) && (
          <Text flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
            {filled ? (hintFilled ?? hint) : hint}
          </Text>
        )}
        {answering ? (
          <Pressable
            type="button"
            aria-label={labels.stop}
            title={labels.stop}
            onClick={onStop}
            marginLeft="auto"
            flexShrink={0}
            display="flex"
            alignItems="center"
            justifyContent="center"
            width={30}
            height={30}
            borderRadius={8}
            backgroundColor={tokens['surface.hover']}
          >
            <Icon name="square" size={12} color={tokens['text.secondary']} />
          </Pressable>
        ) : (
          <Pressable
            type="button"
            aria-label={labels.send}
            title={labels.send}
            disabled={!filled}
            onClick={onSend}
            marginLeft="auto"
            flexShrink={0}
            display="flex"
            alignItems="center"
            justifyContent="center"
            width={30}
            height={30}
            borderRadius={px(tokens['radius.control'])}
            backgroundColor={filled ? tokens['accent.default'] : tokens['surface.hover']}
            cursor={filled ? 'pointer' : 'default'}
            transition="background .12s"
            hoverStyle={filled ? { opacity: 0.93 } : undefined}
          >
            <Icon name="escalate" size={15} color={filled ? tokens['text.onAccent'] : tokens['text.tertiary']} />
          </Pressable>
        )}
      </Box>
    </Box>
    </Box>
  )
}

export { AskBox }
export type { AskBoxProps, AskContext }
