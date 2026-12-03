import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button, IconButton } from './button'
import { Callout } from './callout'
import { Icon, type IconName } from './icon'
import { KairoCharacter } from './kairo-character'
import { Box, Text } from './layout'
import { ReasoningSteps, type ProgressStep, type ReasoningPhase } from './progress-steps'

// The Kairo Assistant conversation in the context panel: the empty state, the
// agent's question and the assistant's answer. The answer body, its result,
// follow-ups and footer are slots, so every answer type shares one frame.

type AssistantMarkProps = { size?: number }

/** The assistant's avatar: the happy character on a flat accent circle. */
function AssistantMark({ size = 24 }: AssistantMarkProps) {
  return (
    <Box width={size} height={size} circle flexShrink={0} backgroundColor={tokens['accent.default']} display="flex" alignItems="center" justifyContent="center">
      <KairoCharacter size={Math.round(size * 0.68)} />
    </Box>
  )
}

type AssistantEmptyProps = {
  name: string
  tagline: string
  intro: string
  /** Starter suggestions (PromptStarters). */
  children?: ReactNode
}

function AssistantEmpty({ name, tagline, intro, children }: AssistantEmptyProps) {
  return (
    <Box paddingTop={22} paddingHorizontal={16} paddingBottom={8} display="flex" flexDirection="column">
      <Box display="flex" alignItems="center" gap={10} marginBottom={12}>
        <AssistantMark size={34} />
        <Box>
          <Text tag="div" display="block" fontSize={15} fontWeight={600} letterSpacing={-0.15} color={tokens['text.primary']}>
            {name}
          </Text>
          <Text tag="div" display="block" fontSize={12} color={tokens['text.tertiary']}>
            {tagline}
          </Text>
        </Box>
      </Box>
      <Text tag="p" display="block" margin={0} marginBottom={18} fontSize={13.5} lineHeight={21.6} color={tokens['text.secondary']}>
        {intro}
      </Text>
      {children}
    </Box>
  )
}

function UserTurn({ children }: { children: ReactNode }) {
  return (
    <Box display="flex" justifyContent="flex-end" marginBottom={18}>
      <Text
        tag="div"
        display="block"
        maxWidth="86%"
        paddingVertical={8}
        paddingHorizontal={12}
        borderTopLeftRadius={12}
        borderTopRightRadius={12}
        borderBottomRightRadius={4}
        borderBottomLeftRadius={12}
        backgroundColor={tokens['surface.hover']}
        color={tokens['text.primary']}
        fontSize={13.5}
        lineHeight={20.25}
      >
        {children}
      </Text>
    </Box>
  )
}

type AnswerFooterProps = {
  copyLabel: string
  onCopy?: () => void
  /** A label is needed only where its handler is given. */
  helpfulLabel?: string
  onHelpful?: () => void
  notHelpfulLabel?: string
  onNotHelpful?: () => void
  regenerateLabel?: string
  onRegenerate?: () => void
  /** Where the answer comes from: "2 sources · [model]", or "Stripe · read-only until confirmed". */
  provenance: string
}

/** The footer of a finished answer. A button without a handler is not offered. */
function AnswerFooter({ copyLabel, onCopy, helpfulLabel, onHelpful, notHelpfulLabel, onNotHelpful, regenerateLabel, onRegenerate, provenance }: AnswerFooterProps) {
  const actions: [string | undefined, IconName, (() => void) | undefined][] = [
    [copyLabel, 'copy', onCopy],
    [helpfulLabel, 'thumbsUp', onHelpful],
    [notHelpfulLabel, 'thumbsDown', onNotHelpful],
    [regenerateLabel, 'refresh', onRegenerate],
  ]
  return (
    <Box display="flex" alignItems="center" gap={2} marginLeft={-4}>
      {actions.map(([label, icon, onPress]) =>
        onPress && label ? (
          <IconButton key={icon} label={label} title={label} size="sm" onPress={onPress}>
            <Icon name={icon} size={13} />
          </IconButton>
        ) : null,
      )}
      <Box flexGrow={1} />
      <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
        {provenance}
      </Text>
    </Box>
  )
}

type AssistantTurnProps = {
  steps: readonly ProgressStep[]
  phase: ReasoningPhase
  stepsLabels: { thinking: string; writing: string; done: string }
  /** The answer text blocks. */
  children?: ReactNode
  /** The result: a DraftCard or an ActionCard. Shown when the answer is done. */
  draft?: ReactNode
  /** SourceList. Shown when the answer is done. */
  sources?: ReactNode
  /** FollowUps. Shown when the answer is done. */
  followUps?: ReactNode
  /** AnswerFooter. Shown when the answer is done. */
  footer?: ReactNode
  /** The answer failed: a callout with Retry replaces the answer. */
  error?: { message: string; retryLabel: string; onRetry: () => void }
}

function AssistantTurn({ steps, phase, stepsLabels, children, draft, sources, followUps, footer, error }: AssistantTurnProps) {
  const done = phase === 'done' && !error
  return (
    // Busy while it is written, so a live conversation announces it once it is finished.
    <Box display="flex" gap={9} marginBottom={18} aria-busy={phase !== 'done' && !error}>
      <AssistantMark size={24} />
      <Box flexGrow={1} flexShrink={1} flexBasis="0%" minWidth={0} paddingTop={2}>
        {(steps.length > 0 || (phase !== 'done' && !error)) && <ReasoningSteps steps={steps} phase={phase} labels={stepsLabels} />}
        {error ? (
          <Box display="flex" flexDirection="column" alignItems="flex-start" gap={8}>
            <Callout tone="error">{error.message}</Callout>
            <Button variant="secondary" size="sm" onPress={error.onRetry}>
              {error.retryLabel}
            </Button>
          </Box>
        ) : (
          <Box display="flex" flexDirection="column" gap={10}>
            {children && <Box>{children}</Box>}
            {done && draft && <Box fadeIn>{draft}</Box>}
            {done && sources && <Box>{sources}</Box>}
            {done && followUps && <Box fadeIn>{followUps}</Box>}
            {done && footer && <Box fadeIn>{footer}</Box>}
          </Box>
        )}
      </Box>
    </Box>
  )
}

export { AssistantMark, AssistantEmpty, UserTurn, AssistantTurn, AnswerFooter }
export type { AssistantMarkProps, AssistantEmptyProps, AssistantTurnProps, AnswerFooterProps }
