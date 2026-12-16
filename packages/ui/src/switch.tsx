import { useEffect } from 'react'
import { styled, View, Text, type GetProps } from '@tamagui/core'
import { tokens } from '@kairo/tokens'
import { ensureMotionStyles } from './lib/motion-css'
import { Spinner } from './loading'
import { styleProps } from './lib/style-props'

// Turns a setting on or off with immediate effect. Off: border.strong track;
// on: accent track with the knob moved 16px. While saving the control is
// disabled and a spinner sits beside it; on a failed save the caller returns
// `checked` to its previous value and passes `error`.

const Track = styled(View, {
  name: 'Switch',
  render: 'button',
  width: 36,
  height: 20,
  borderRadius: 999,
  padding: 2,
  borderWidth: 0,
  justifyContent: 'center',
  cursor: 'pointer',
  flexShrink: 0,
  backgroundColor: { default: tokens['border.strong'], hover: tokens['color.faint'] },
  outlineWidth: { 'focus-visible': 2 },
  outlineStyle: { 'focus-visible': 'solid' },
  outlineColor: { 'focus-visible': tokens['border.focus'] },
  outlineOffset: { 'focus-visible': 2 },
  variants: {
    checked: {
      true: { backgroundColor: { default: tokens['accent.default'], hover: tokens['accent.hover'] },  },
    },
    disabled: {
      true: { opacity: 0.6, cursor: 'not-allowed', pointerEvents: 'none' },
    },
  } as const,
})

const Knob = styled(View, {
  name: 'SwitchKnob',
  width: 16,
  height: 16,
  borderRadius: 999,
  backgroundColor: tokens['surface.panel'],
  boxShadow: tokens['shadow.knob'],
})

const Row = styled(View, {
  name: 'SwitchRow',
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
})

const ErrorText = styled(Text, {
  name: 'SwitchError',
  fontSize: 12,
  color: tokens['color.bad-ink'],
})

type SwitchProps = Omit<GetProps<typeof Track>, 'checked' | 'onPress' | 'children'> & {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Name of the setting; required ones read "[permission], required". */
  label: string
  loading?: boolean
  /** Message shown beside the control after a failed save. */
  error?: string
}

function Switch({ checked, onCheckedChange, label, loading, error, disabled, ...props }: SwitchProps) {
  useEffect(ensureMotionStyles, [])
  return (
    <Row>
      <Track
        role="switch"
        aria-checked={checked}
        aria-label={label}
        checked={checked}
        disabled={disabled || loading}
        onPress={() => onCheckedChange(!checked)}
        {...styleProps(props)}
      >
        <Knob className="kairo-ui-knob" x={checked ? 16 : 0} />
      </Track>
      {loading && <Spinner />}
      {error && <ErrorText role="alert">{error}</ErrorText>}
    </Row>
  )
}

export { Switch }
export type { SwitchProps }
