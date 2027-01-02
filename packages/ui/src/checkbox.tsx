import { createElement, useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box, Text } from './layout'
import { Icon } from './icon'
import { useMinWidth } from './lib/use-min-width'
import { px } from './lib/units'

// Checkbox to choose several options and radio to choose one: a real <input>
// laid, transparent, over the 16px drawing.

type CheckboxProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  type?: 'checkbox' | 'radio'
  /** Only for the one that chooses all the rows of a table. */
  indeterminate?: boolean
  /** Accessible name when no text sits next to it ("Select all"). */
  label?: string
  /** Text next to the control. */
  children?: ReactNode
  /** Radios of one group share it. */
  name?: string
  disabled?: boolean
  /** Reason shown below, with the control marked as invalid. */
  error?: string
}

function Checkbox({ checked, onChange, type = 'checkbox', indeterminate, label, children, name, disabled, error }: CheckboxProps) {
  const [focused, setFocused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const filled = checked || !!indeterminate
  const radio = type === 'radio'
  const border = error ? tokens['color.bad'] : filled ? tokens['accent.default'] : hovered && !disabled ? tokens['text.primary'] : tokens['text.tertiary']
  const input = createElement('input', {
    type,
    name,
    checked,
    disabled,
    'aria-label': label,
    'aria-invalid': error ? true : undefined,
    ref: (node: { indeterminate: boolean } | null) => {
      if (node) node.indeterminate = !!indeterminate
    },
    onChange: (event: { target: { checked: boolean } }) => onChange(event.target.checked),
    onFocus: (event: { target: { matches: (selector: string) => boolean } }) => setFocused(event.target.matches(':focus-visible')),
    onBlur: () => setFocused(false),
    onClick: (event: { stopPropagation: () => void }) => event.stopPropagation(),
    // The touch area grows to 44px on a phone; the drawing stays at 16px.
    style: { position: 'absolute', top: '50%', left: '50%', width: wide ? 16 : 44, height: wide ? 16 : 44, transform: 'translate(-50%, -50%)', margin: 0, opacity: 0, cursor: disabled ? 'default' : 'pointer' },
  })
  const control = (
    <Box tag="span" position="relative" display="inline-flex" flexShrink={0} alignItems="center" justifyContent="center" width={16} height={16}>
      <Box
        tag="span"
        display="inline-flex"
        alignItems="center"
        justifyContent="center"
        width={16}
        height={16}
        borderRadius={radio ? 999 : px(tokens['radius.xs'])}
        borderWidth={1.5}
        borderStyle="solid"
        borderColor={border}
        backgroundColor={filled ? tokens['accent.default'] : tokens['surface.panel']}
        outlineWidth={focused ? 2 : 0}
        outlineStyle="solid"
        outlineColor={tokens['accent.default']}
        outlineOffset={2}
        aria-hidden
      >
        {indeterminate ? (
          <Box tag="span" width={8} height={2} borderRadius={1} backgroundColor={tokens['text.onAccent']} />
        ) : checked ? (
          radio ? <Box tag="span" width={6} height={6} circle backgroundColor={tokens['text.onAccent']} /> : <Icon name="check" size={11} color={tokens['text.onAccent']} strokeWidth={3.4} />
        ) : null}
      </Box>
      {input}
    </Box>
  )
  const hover = { onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false) }
  return (
    <Box tag="span" display="inline-flex" flexDirection="column" gap={4} opacity={disabled ? 0.6 : 1}>
      {children ? (
        <Box tag="label" display="inline-flex" alignItems="center" gap={10} cursor={disabled ? 'default' : 'pointer'} {...hover}>
          {control}
          <Text fontSize={13} color={tokens['text.primary']}>{children}</Text>
        </Box>
      ) : (
        <Box tag="span" display="inline-flex" {...hover}>{control}</Box>
      )}
      {error && <Text fontSize={12} color={tokens['color.bad-ink']}>{error}</Text>}
    </Box>
  )
}

export { Checkbox }
export type { CheckboxProps }
