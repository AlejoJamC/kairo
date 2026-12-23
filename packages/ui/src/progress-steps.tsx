import { tokens } from '@kairo/tokens'
import { useEffect, useState } from 'react'
import { Button } from './button'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { Skeleton } from './loading'
import { KairoCharacter } from './kairo-character'
import { LIMBS_ASPECT } from './lib/brand-artwork'
import { px } from './lib/units'

// Steps of a process that runs on its own. The wait variant is the public
// hand-off page; the reasoning variant is the compact trace under an assistant
// answer. A failed step stops the list: later steps stay pending.

type StepStatus = 'done' | 'active' | 'pending' | 'failed'

type ProgressStep = {
  id: string
  label: string
  status: StepStatus
  /** Reasoning variant: mono detail after the label. */
  detail?: string
}

type ProgressStepsProps = {
  title: string
  subtitle?: string
  steps: readonly ProgressStep[]
  /** "ready" text of a finished step. */
  doneLabel: string
  /** Primary call to action shown once every step is done. */
  cta?: { label: string; onPress: () => void }
  /** Line under the list: the question and the underlined link. */
  fallback?: { question?: string; label: string; href: string }
  /** Shown instead of the CTA when a step failed. */
  retryLabel?: string
  onRetry?: () => void
}

/** Drawn width of the mascot on the wait page. */
const MASCOT_WIDTH = 220

function StepGlyph({ status }: { status: StepStatus }) {
  if (status === 'done') return <Icon name="check" size={11} strokeWidth={3} color={tokens['color.ok']} />
  if (status === 'failed') return <Icon name="alert" size={14} color={tokens['color.bad-ink']} />
  if (status === 'active') return (
    <Box width={14} height={14} circle overflow="hidden">
      <Skeleton width={14} height={14} />
    </Box>
  )
  return <Box width={6} height={6} circle backgroundColor={tokens['border.strong']} />
}

/** The wait column of the public web, drawn on the accent page: mascot, live title, the steps in a white card and what to do next. */
function ProgressSteps({ title, subtitle, steps, doneLabel, cta, fallback, retryLabel, onRetry }: ProgressStepsProps) {
  const failed = steps.some((step) => step.status === 'failed')
  const complete = steps.every((step) => step.status === 'done')
  return (
    <Box display="flex" flexDirection="column" alignItems="center" gap={32} width="100%">
      <KairoCharacter limbs size={Math.round(MASCOT_WIDTH / LIMBS_ASPECT)} />
      <Box role="status" aria-live="polite" display="flex" flexDirection="column" alignItems="center" gap={8}>
        <Text tag="h1" display="block" margin={0} textAlign="center" fontSize={24} lineHeightRatio={1.2} letterSpacing={-0.48} fontWeight={600} color={tokens['text.onAccent']}>
          {title}
        </Text>
        {subtitle && (
          <Text tag="p" display="block" margin={0} textAlign="center" fontSize={15} lineHeightRatio={1.5} color={tokens['text.onAccent']}>
            {subtitle}
          </Text>
        )}
      </Box>
      <Box
        tag="ol"
        margin={0}
        paddingVertical={12}
        paddingHorizontal={20}
        listStyle="none"
        width="100%"
        borderRadius={px(tokens['radius.sheet'])}
        backgroundColor={tokens['surface.page']}
      >
        {steps.map((step) => (
          <Box key={step.id} tag="li" display="flex" flexDirection="row" alignItems="center" gap={12} minHeight={52}>
            <Box width={18} display="flex" alignItems="center" justifyContent="center" flexShrink={0}>
              <StepGlyph status={step.status} />
            </Box>
            <Text
              flexGrow={1}
              fontSize={15}
              color={step.status === 'failed' ? tokens['color.bad-ink'] : step.status === 'pending' ? tokens['text.secondary'] : tokens['text.primary']}
            >
              {step.label}
            </Text>
            {step.status === 'done' && (
              <Text fontSize={13} color={tokens['text.secondary']}>
                {doneLabel}
              </Text>
            )}
          </Box>
        ))}
      </Box>
      {complete && cta && (
        <Box>
          <Button variant="white" size="webXl" minWidth={220} iconEnd={<Icon name="arrow" size={16} />} onPress={cta.onPress}>
            {cta.label}
          </Button>
        </Box>
      )}
      {failed && retryLabel && onRetry && (
        <Button variant="white" size="webXl" minWidth={220} onPress={onRetry}>
          {retryLabel}
        </Button>
      )}
      {fallback && (
        <Text tag="p" display="block" margin={0} textAlign="center" fontSize={13} lineHeightRatio={1.5} color={tokens['text.onAccent']}>
          {fallback.question ? `${fallback.question} ` : ''}
          <Text tag="a" href={fallback.href} fontSize={13} textDecoration="underline" color={tokens['text.onAccent']}>
            {fallback.label}
          </Text>
        </Text>
      )}
    </Box>
  )
}

type ReasoningPhase = 'thinking' | 'writing' | 'done'

type ReasoningStepsProps = {
  steps: readonly ProgressStep[]
  phase: ReasoningPhase
  /** Controlled open state. Without it the list opens while running and collapses when done. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Trigger text per phase; done reads "Reasoned · N steps". */
  labels: { thinking: string; writing: string; done: string }
}

function dotColor(status: StepStatus, phase: 'thinking' | 'writing' | 'done'): string {
  if (status === 'failed') return tokens['color.bad']
  if (status !== 'pending' && phase === 'thinking') return tokens['accent.default']
  if (status === 'done' || (status === 'active' && phase === 'writing')) return tokens['color.ok']
  if (status === 'active') return tokens['accent.default']
  return tokens['border.strong']
}

function ReasoningSteps({ steps, phase, open, onOpenChange, labels }: ReasoningStepsProps) {
  const running = phase !== 'done'
  const [manual, setManual] = useState<boolean | null>(null)
  useEffect(() => {
    if (!running) setManual(null)
  }, [running])
  const expanded = running ? true : (open ?? manual ?? false)
  const toggle = () => {
    onOpenChange?.(!expanded)
    if (open === undefined) setManual(!expanded)
  }
  return (
    <Box marginBottom={10}>
      <Pressable
        type="button"
        aria-expanded={expanded}
        onClick={toggle}
        display="flex"
        alignItems="center"
        gap={6}
        paddingVertical={2}
        font="mono"
        fontSize={11.5}
        color={tokens['text.tertiary']}
        hoverStyle={{ color: tokens['text.primary'] }}
      >
        {running ? <Box width={12} height={12} circle overflow="hidden"><Skeleton height={12} width={12} /></Box> : <Icon name="check" size={12} color={tokens['color.ok']} />}
        <Text role="status" aria-live="polite">
          {labels[phase]}
        </Text>
        <Text transform={expanded ? 'rotate(90deg)' : 'none'} transition="transform .15s" display="inline-flex">
          <Icon name="right" size={11} color={tokens['text.tertiary']} />
        </Text>
      </Pressable>
      {expanded && (
        <Box
          marginTop={6}
          marginLeft={5}
          paddingLeft={12}
          borderLeftWidth={1}
          borderStyle="solid"
          borderLeftColor={tokens['border.default']}
          display="flex"
          flexDirection="column"
          gap={7}
        >
          {steps.map((step) => (
            <Box key={step.id} display="flex" alignItems="center" gap={7}>
              <Box width={5} height={5} circle flexShrink={0} backgroundColor={dotColor(step.status, phase)} />
              <Text fontSize={12} color={step.status === 'pending' ? tokens['text.tertiary'] : tokens['text.secondary']}>
                {step.label}
              </Text>
              {step.detail && (
                <Text font="mono" fontSize={10.5} color={tokens['text.tertiary']}>
                  {step.detail}
                </Text>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  )
}

export { ProgressSteps, ReasoningSteps }
export type { ProgressStep, ProgressStepsProps, ReasoningStepsProps, ReasoningPhase, StepStatus }
