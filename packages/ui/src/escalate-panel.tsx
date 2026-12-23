import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Callout } from './callout'
import { Field, FieldSelect, FieldTextarea } from './field'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'

// Escalate tab of Superpowers: whether it makes sense to escalate, the signals
// behind it and the form to do it. A read-only ticket shows no form.

type SignalTone = 'P1' | 'P2' | 'P3' | 'overdue' | 'atRisk' | 'escalating' | 'onTime' | 'frustrated' | 'ok' | 'warn' | 'bad' | 'none'

const DOT: Record<SignalTone, string> = {
  P1: tokens['priority.P1'],
  P2: tokens['priority.P2'],
  P3: tokens['priority.P3'],
  overdue: tokens['sla.overdueBar'],
  atRisk: tokens['sla.atRisk'],
  escalating: tokens['sla.escalation'],
  onTime: tokens['sla.onTime'],
  frustrated: tokens['sentiment.frustrated'],
  ok: tokens['color.ok'],
  warn: tokens['color.warn'],
  bad: tokens['color.bad'],
  none: tokens['border.strong'],
}

type EscalateSignal = { id: string; label: string; value: string; tone: SignalTone }

type EscalateForm = {
  /** People who can receive escalations; without it the "Escalate to" field is not shown. */
  targets?: readonly { value: string; label: string }[]
  target?: string
  onTarget?: (value: string) => void
  reason: string
  onReason: (value: string) => void
  onSubmit: () => void
  submitting?: boolean
  /** The escalation failed: callout above the button. */
  error?: string
  /** Nobody can receive escalations: the select and the button are disabled. */
  unavailable?: boolean
  /** "Use the Kairo summary", which fills the reason. */
  useSummary?: { label: string; onPress: () => void }
}

type EscalatePanelProps = {
  /** urgent: two signals or more; calm: none, or a closed ticket; escalated. */
  summary: { tone?: 'urgent' | 'calm' | 'escalated'; headline: string; explanation: string }
  signals: readonly EscalateSignal[]
  /** The form; omitted for a read-only ticket. */
  form?: EscalateForm
  /** The ticket is already escalated: escalation-status, in place of the form. */
  escalated?: ReactNode
  labels: {
    to: string
    reason: string
    reasonPlaceholder: string
    /** "Escalate KAI-106". */
    submit: string
    /** Under the button: how the person is alerted, or who to write to. */
    note?: string
    nobody: string
    /** "Escalate to" select: id of the select for focus from the E shortcut. */
    toId?: string
  }
}

const BOX: Record<'urgent' | 'calm' | 'escalated', string> = {
  urgent: tokens['notes.background'],
  calm: tokens['surface.sunken'],
  escalated: tokens['accent.soft'],
}

function EscalatePanel({ summary, signals, form, escalated, labels }: EscalatePanelProps) {
  return (
    <Box role="tabpanel" display="flex" flexDirection="column" gap={14} padding={18}>
      <Box display="flex" flexDirection="column" gap={3} padding={14} borderRadius={px(tokens['radius.card'])} backgroundColor={BOX[summary.tone ?? 'urgent']}>
        <Text fontSize={14} fontWeight={600} color={tokens['text.primary']}>
          {summary.headline}
        </Text>
        <Text fontSize={12.5} lineHeightRatio={1.5} color={tokens['text.secondary']}>
          {summary.explanation}
        </Text>
      </Box>
      <Box tag="ul" margin={0} padding={0} listStyle="none">
        {signals.map((signal) => (
          <Box key={signal.id} tag="li" display="flex" alignItems="center" gap={10} paddingVertical={9} borderBottomWidth={1} borderStyle="solid" borderBottomColor={tokens['border.default']}>
            <Box width={7} height={7} circle flexShrink={0} backgroundColor={DOT[signal.tone]} aria-hidden />
            <Text flexGrow={1} fontSize={12.5} color={tokens['text.secondary']}>
              {signal.label}
            </Text>
            <Text font="mono" fontSize={11.5} color={tokens['text.primary']}>
              {signal.value}
            </Text>
          </Box>
        ))}
      </Box>

      {form && !escalated && (
        <>
          {form.targets && (
            <Field label={labels.to}>
              <FieldSelect value={form.target} onValueChange={form.onTarget} disabled={form.unavailable} id={labels.toId}>
                {form.unavailable ? (
                  <option value="">{labels.nobody}</option>
                ) : (
                  form.targets.map((target) => (
                    <option key={target.value} value={target.value}>
                      {target.label}
                    </option>
                  ))
                )}
              </FieldSelect>
            </Field>
          )}
          <Field label={labels.reason}>
            <FieldTextarea rows={3} value={form.reason} placeholder={labels.reasonPlaceholder} onChangeText={form.onReason} />
          </Field>
          {form.useSummary && (
            <Box display="flex">
              <Button variant="link" size="xs" onPress={form.useSummary.onPress}>
                {form.useSummary.label}
              </Button>
            </Box>
          )}
          {form.error && <Callout tone="error">{form.error}</Callout>}
          <Button
            variant="primary"
            size="lg"
            full
            icon={<Icon name="arrowUpRight" size={13} />}
            disabled={form.unavailable}
            loading={form.submitting}
            onPress={form.onSubmit}
          >
            {labels.submit}
          </Button>
          {labels.note && (
            <Text font="mono" fontSize={11} color={tokens['text.tertiary']}>
              {labels.note}
            </Text>
          )}
        </>
      )}
      {escalated}
    </Box>
  )
}

export { EscalatePanel }
export type { EscalateForm, EscalatePanelProps, EscalateSignal, SignalTone }
