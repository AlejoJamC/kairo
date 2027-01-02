import { tokens } from '@kairo/tokens'
import { Text, type TextProps } from './layout'

type NoteTextPart = { text: string } | { mention: string; title?: string; isMe: boolean }

/** Body of an internal note with its mentions as chips; the surrounding card owns color and sizing. */
function NoteText({ parts, ...textProps }: { parts: readonly NoteTextPart[] } & Omit<TextProps, 'children'>) {
  return (
    <Text tag="pre" display="block" fontSize={13} lineHeightRatio={1.65} whiteSpace="pre-wrap" wordBreak="break-word" overflowX="hidden" margin={0} {...textProps}>
      {parts.map((part, index) =>
        'text' in part ? (
          <span key={index}>{part.text}</span>
        ) : (
          <Text key={index} title={part.title} display="inline-flex" alignItems="center" paddingVertical={0.5} paddingHorizontal={5} borderRadius={4} fontSize="0.94em" fontWeight={500} whiteSpace="nowrap" backgroundColor={part.isMe ? tokens['color.accent'] : tokens['color.accent-soft']} color={part.isMe ? tokens['text.onAccent'] : tokens['color.accent']} borderWidth={1} borderColor={part.isMe ? tokens['color.accent'] : tokens['color.accent-line']} borderStyle="solid">
            {part.mention}
          </Text>
        ),
      )}
    </Text>
  )
}

export { NoteText }
