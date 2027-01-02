import { useKeyboardCommands } from './lib/keyboard-commands'
import { tokens } from '@kairo/tokens'
import { useId, useRef, useState } from 'react'
import { IconButton } from './button'
import { Callout } from './callout'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { Kbd } from './kbd'
import { Menu, MenuItem } from './menu'
import { PlainTextarea } from './plain'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { Resizer } from './resizer'
import { Segmented } from './segmented'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { VisuallyHidden } from './lib/visually-hidden'
import type { ComposerProps } from './composer-types'

// Reply and internal-note composer of a ticket. Internal-note mode switches the
// whole surface to the note palette. Send is disabled while empty; ⌘↵ sends.
// The caller owns the behavior (drafts, mentions, templates); this piece owns
// the frame, the modes, the split Send and the sending and error states.
// The agent can drag the bar above the textarea to change its height, within
// FIELD_HEIGHT; the height lasts while the composer stays mounted.

/** Height of the textarea in pixels: the 3-row default and the limits of its drag handle. */
const FIELD_HEIGHT = { initial: 87, min: 60, max: 300 } as const
/** The send option with this shortcut also runs from the field. */
const RESOLVE_SHORTCUT = '⌘⇧↵'

function SendControls({ note, canSend, sending, onSend, sendOptions, labels, height }: Pick<ComposerProps, 'sending' | 'onSend' | 'sendOptions' | 'labels'> & { note: boolean; canSend: boolean; height: number }) {
  const text = sending ? labels.sending : labels.send
  const active = canSend || sending
  if (note) {
    return (
      <Pressable
        type="button"
        disabled={!canSend}
        onClick={onSend}
        display="flex"
        alignItems="center"
        gap={6}
        height={height}
        fontSize={12.5}
        fontWeight={500}
        paddingHorizontal={12}
        borderRadius={px(tokens['radius.control'])}
        backgroundColor={tokens['notes.sendAction']}
        color={tokens['text.onAccent']}
        opacity={active && !sending ? 1 : 0.6}
        cursor={canSend ? 'pointer' : 'default'}
        aria-busy={sending || undefined}
      >
        <Icon name="lock" size={12} />
        {text}
      </Pressable>
    )
  }
  const hasOptions = !!sendOptions && sendOptions.length > 0
  return (
    <Box display="flex" alignItems="stretch" height={height} borderRadius={px(tokens['radius.control'])} overflowX="hidden" overflowY="hidden" backgroundColor={tokens['accent.default']} opacity={active && !sending ? 1 : 0.6}>
      <Pressable
        type="button"
        title={`${labels.send} (⌘↵)`}
        aria-keyshortcuts="Meta+Enter"
        disabled={!canSend}
        onClick={onSend}
        aria-busy={sending || undefined}
        display="flex"
        alignItems="center"
        gap={6}
        fontSize={12.5}
        fontWeight={500}
        paddingLeft={11}
        paddingRight={hasOptions ? 12 : 14}
        color={tokens['text.onAccent']}
        hoverStyle={canSend ? { opacity: 0.93 } : undefined}
        cursor={canSend ? 'pointer' : 'default'}
      >
        <Icon name="send" size={13} />
        {text}
      </Pressable>
      {hasOptions && (
        <>
          <Box width={1} alignSelf="center" height={18} backgroundColor={tokens['color.inverse-faint']} aria-hidden />
          <Popover>
            <PopoverTrigger>
              <Pressable
                type="button"
                disabled={!canSend}
                aria-label={labels.sendOptions}
                aria-haspopup="menu"
                display="flex"
                alignItems="center"
                justifyContent="center"
                paddingHorizontal={8}
                alignSelf="stretch"
                color={tokens['text.onAccent']}
                hoverStyle={canSend ? { opacity: 0.93 } : undefined}
                cursor={canSend ? 'pointer' : 'default'}
              >
                <Icon name="down" size={13} />
              </Pressable>
            </PopoverTrigger>
            <PopoverContent role="menu" label={labels.sendOptions} side="top" align="end" width={264}>
              <Menu label={labels.sendOptions}>
                {sendOptions.map((option) => (
                  <MenuItem key={option.id} label={option.label} disabled={option.disabled} shortcut={option.shortcut ? <Kbd>{option.shortcut}</Kbd> : undefined} onSelect={option.onSelect} />
                ))}
              </Menu>
            </PopoverContent>
          </Popover>
        </>
      )}
    </Box>
  )
}

/** The clip: opens the file chooser of the browser. */
function AttachButton({ label, onFiles, disabled }: { label: string; onFiles: (files: File[]) => void; disabled?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <IconButton label={label} title={label} disabled={disabled} onPress={() => input.current?.click()}>
        <Icon name="clip" size={14} color={tokens['text.tertiary']} />
      </IconButton>
      <input
        ref={input}
        type="file"
        multiple
        hidden
        aria-label={label}
        onChange={(event) => {
          onFiles(Array.from(event.target.files ?? []))
          event.target.value = ''
        }}
      />
    </>
  )
}

function Composer({
  mode,
  onModeChange,
  value,
  onChange,
  onSend,
  sending,
  error,
  onRetry,
  hint,
  status,
  tools,
  noteRow,
  banner,
  notice,
  panel,
  actions,
  sendOptions,
  counter,
  popover,
  placeholder,
  maxLength,
  fieldRef,
  onFieldKeyDown,
  onFieldSelect,
  disabled,
  attach,
  attachments,
  labels,
}: ComposerProps) {
  const keyboard = useKeyboardCommands()
  const note = mode === 'note'
  const canSend = value.trim().length > 0 && !sending && !disabled
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const hintId = useId()
  const [height, setHeight] = useState<number>(FIELD_HEIGHT.initial)
  const hintText = status?.tone === 'success' ? status.text : hint
  return (
    <Box
      position="relative"
      display="flex"
      flexDirection="column"
      alignItems="center"
      flexShrink={0}
      borderTopWidth={1}
      borderStyle="solid"
      borderTopColor={note ? tokens['notes.border'] : tokens['border.default']}
      backgroundColor={note ? tokens['notes.background'] : tokens['surface.panel']}
      paddingTop={10}
      paddingHorizontal={20}
      paddingBottom={14}
    >
      <Box display="flex" flexDirection="column" gap={8} width="100%" maxWidth={px(tokens['layout.reading'])}>
        {notice}
        <Box display="flex" alignItems="center" gap={8} minWidth={0}>
          {onModeChange && (
            <Segmented
              label={labels.modeGroup}
              value={mode}
              onChange={sending ? () => {} : onModeChange}
              items={[
                { value: 'reply', label: labels.reply, icon: <Icon name="send" size={12} />, disabled: sending },
                { value: 'note', label: labels.note, icon: <Icon name="lock" size={12} />, tone: 'note', disabled: sending },
              ]}
            />
          )}
          {wide || status?.tone === 'success' ? (
            <Text id={hintId} flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} fontSize={12} color={status?.tone === 'success' ? tokens['color.ok-ink'] : tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap" title={hintText}>
              {hintText}
            </Text>
          ) : (
            <Box flexGrow={1}>
              <VisuallyHidden>
                <Text id={hintId}>{hintText}</Text>
              </VisuallyHidden>
            </Box>
          )}
          {tools}
          {attach && <AttachButton {...attach} disabled={sending || disabled} />}
        </Box>
        {note && noteRow && (
          <Box display="flex" alignItems="center" gap={6} flexWrap="wrap">
            {noteRow}
          </Box>
        )}
        {banner ?? (
          <Box position="relative">
            {popover}
            {wide && labels.resize && (
              <Box marginBottom={-4}>
                <Resizer
                  orientation="horizontal"
                  invert
                  label={labels.resize}
                  value={height}
                  min={FIELD_HEIGHT.min}
                  max={FIELD_HEIGHT.max}
                  onValueChange={setHeight}
                  onReset={() => setHeight(FIELD_HEIGHT.initial)}
                />
              </Box>
            )}
            <PlainTextarea
              ref={fieldRef}
              aria-label={labels.textarea}
              aria-describedby={hintId}
              placeholder={placeholder}
              maxLength={maxLength}
              value={value}
              readOnly={sending}
              disabled={disabled}
              rows={3}
              height={height}
              onChange={(event) => onChange(event.target.value, event.target.selectionStart ?? 0)}
              onSelect={(event) => {
                const field = event.currentTarget as HTMLTextAreaElement
                onFieldSelect?.(field.value, field.selectionStart ?? 0)
              }}
              onKeyDown={(event) => {
                onFieldKeyDown?.(event)
                if (!keyboard || event.defaultPrevented || !(event.metaKey || event.ctrlKey) || event.key !== 'Enter' || !canSend) return
                event.preventDefault()
                const resolve = sendOptions?.find((option) => option.shortcut === RESOLVE_SHORTCUT && !option.disabled)
                if (event.shiftKey && !note && resolve) resolve.onSelect()
                else onSend()
              }}
              display="block"
              width="100%"
              resize="none"
              borderRadius={px(tokens['radius.card'])}
              borderWidth={1}
              borderStyle="solid"
              borderColor={note ? tokens['notes.border'] : tokens['border.default']}
              backgroundColor={note ? tokens['surface.panel'] : tokens['surface.sunken']}
              paddingVertical={10}
              paddingHorizontal={14}
              fontSize={13.5}
              lineHeight={21.6}
              color={note ? tokens['notes.text'] : tokens['text.primary']}
              outlineWidth={0}
              transition="border-color 0.1s ease"
              focusStyle={{ borderColor: note ? tokens['notes.label'] : tokens['accent.line'] }}
            />
          </Box>
        )}
        {attachments && !note && (
          <Box display="flex" flexWrap="wrap" gap={6}>
            {attachments}
          </Box>
        )}
        {panel}
        {error && (
          <Callout tone="error" actionLabel={onRetry ? labels.retry : undefined} onAction={onRetry}>
            {error}
          </Callout>
        )}
        <Box display="flex" flexWrap="wrap" alignItems="center" gap={6}>
          {!note && actions}
          <Box flexGrow={1} />
          {counter && (
            <Text font="mono" fontSize={11} color={counter.over ? tokens['color.bad'] : tokens['notes.label']}>
              {counter.text}
            </Text>
          )}
          <SendControls note={note} canSend={canSend} sending={sending} onSend={onSend} sendOptions={note ? undefined : sendOptions} labels={labels} height={wide ? px(tokens['size.control']) : px(tokens['size.nav'])} />
        </Box>
      </Box>
    </Box>
  )
}

export { Composer }
export type { ComposerProps, ComposerMode, ComposerLabels, SendOption } from './composer-types'
