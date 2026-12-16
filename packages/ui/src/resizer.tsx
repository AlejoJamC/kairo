import { useRef, useState } from 'react'
import { styled, View } from '@tamagui/core'
import { tokens } from '@kairo/tokens'
import { domProps } from './lib/overlay'

// Drag handle between two panes. A vertical handle resizes horizontally; a
// horizontal one resizes vertically (the editor of the composer). It is a
// focusable separator: arrow keys step the size (shift = larger step),
// home/end jump to the limits and a double press resets.

const Handle = styled(View, {
  name: 'Resizer',
  width: 6,
  marginHorizontal: -3,
  alignSelf: 'stretch',
  cursor: 'col-resize',
  zIndex: 5,
  alignItems: 'center',
  backgroundColor: { hover: tokens['accent.soft'], focus: tokens['accent.line'] },
  outlineWidth: { focus: 0 },
})

const Bar = styled(View, {
  name: 'ResizerBar',
  alignSelf: 'stretch',
  height: 14,
  cursor: 'ns-resize',
  alignItems: 'center',
  justifyContent: 'center',
  outlineWidth: { focus: 0 },
})

const Grip = styled(View, {
  name: 'ResizerGrip',
  width: 32,
  height: 4,
  borderRadius: 999,
  transition: 'background-color 0.15s ease',
})

type ResizerProps = {
  /** Accessible name, for example "Resize the context panel". */
  label: string
  /** Size of the pane being resized, in pixels. */
  value: number
  min: number
  max: number
  onValueChange: (value: number) => void
  /** Called once when a drag or key press settles, to persist the size. */
  onCommit?: (value: number) => void
  /** Called on double press. */
  onReset?: () => void
  /** `horizontal` is a bar that resizes the height of the pane below it. Default `vertical`. */
  orientation?: 'vertical' | 'horizontal'
  /** The pane grows when the pointer moves left, or up when horizontal (a pane pinned to the right or bottom edge). */
  invert?: boolean
  step?: number
}

function Resizer({ label, value, min, max, onValueChange, onCommit, onReset, orientation = 'vertical', invert, step = 16 }: ResizerProps) {
  const horizontal = orientation === 'horizontal'
  const [lit, setLit] = useState(false)
  const drag = useRef<{ from: number; start: number } | null>(null)
  const latest = useRef(value)
  latest.current = value
  const clamp = (next: number) => Math.min(Math.max(next, min), max)
  const direction = invert ? -1 : 1

  const set = (next: number) => {
    const clamped = clamp(next)
    latest.current = clamped
    onValueChange(clamped)
  }

  const point = (event: { clientX: number; clientY: number }) => (horizontal ? event.clientY : event.clientX)
  const onPointerDown = (event: { clientX: number; clientY: number; currentTarget: Element; pointerId: number; preventDefault: () => void }) => {
    event.preventDefault()
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId)
    } catch {
      // The pointer is no longer active, so it cannot be captured; the drag still follows the moves the handle receives.
    }
    drag.current = { from: point(event), start: latest.current }
    document.body.style.cursor = horizontal ? 'ns-resize' : 'col-resize'
    document.body.style.userSelect = 'none'
  }
  const onPointerMove = (event: { clientX: number; clientY: number }) => {
    if (!drag.current) return
    set(drag.current.start + (point(event) - drag.current.from) * direction)
  }
  const onPointerUp = () => {
    if (!drag.current) return
    drag.current = null
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
    onCommit?.(latest.current)
  }
  const onKeyDown = (event: { key: string; shiftKey: boolean; preventDefault: () => void }) => {
    const size = event.shiftKey ? step * 4 : step
    const move = (delta: number) => {
      event.preventDefault()
      set(latest.current + delta)
      onCommit?.(latest.current)
    }
    const [less, more] = horizontal ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight']
    if (event.key === less) move(-size * direction)
    else if (event.key === more) move(size * direction)
    else if (event.key === 'Home') move(min - latest.current)
    else if (event.key === 'End') move(max - latest.current)
  }

  if (horizontal) {
    return (
      <Bar
        role="separator"
        aria-orientation="horizontal"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemin={min}
        aria-valuemax={max}
        tabIndex={0}
        {...domProps({
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp,
          onKeyDown,
          onDoubleClick: onReset,
          onPointerEnter: () => setLit(true),
          onPointerLeave: () => setLit(false),
          onFocus: () => setLit(true),
          onBlur: () => setLit(false),
        })}
      >
        <Grip backgroundColor={lit ? tokens['text.tertiary'] : tokens['border.default']} />
      </Bar>
    )
  }

  return (
    <Handle
      role="separator"
      aria-orientation="vertical"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={min}
      aria-valuemax={max}
      tabIndex={0}
      {...domProps({ onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp, onKeyDown, onDoubleClick: onReset })}
    />
  )
}

export { Resizer }
export type { ResizerProps }
