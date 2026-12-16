// Props on their way to a Tamagui frame.
//
// Interaction-state styles (hover, press, focus, ...) are written as a style
// object per state, e.g. `hoverStyle={{ backgroundColor: ... }}`. Tamagui
// expresses them as flat values on each property (`backgroundColor: { default,
// hover }`), so they are translated before rendering. An undefined state style
// is ignored, which lets a screen switch it off with a condition.
//
// A numeric lineHeight is a size in px, as it always was in this library;
// Tamagui reads a bare number as a multiple of the font size.
//
// A prop set to undefined is dropped: Tamagui treats an explicit undefined as
// "clear this property", which would remove the value the frame or its variant
// sets (`width={collapsed ? '100%' : undefined}` must keep the default width).

const MODIFIERS = {
  hoverStyle: 'hover',
  pressStyle: 'press',
  focusStyle: 'focus',
  focusVisibleStyle: 'focus-visible',
  focusWithinStyle: 'focus-within',
  disabledStyle: 'disabled',
} as const

type StateStyleKey = keyof typeof MODIFIERS

export type StateStyleProps<S> = { [K in StateStyleKey]?: S }

const MODIFIER_NAMES = new Set<string>(['default', ...Object.values(MODIFIERS)])

function isFlatValue(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && Object.keys(value).every((key) => MODIFIER_NAMES.has(key))
}

/** Drops undefined props, gives a numeric lineHeight its px unit and moves every `*Style` state object into flat values on the properties it styles. */
export function styleProps<P extends object>(props: P): P {
  const out: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(props)) {
    if (value !== undefined && !(key in MODIFIERS)) out[key] = key === 'lineHeight' && typeof value === 'number' ? `${value}px` : value
  }
  for (const key of Object.keys(MODIFIERS) as StateStyleKey[]) {
    const style = (props as Record<string, unknown>)[key] as Record<string, unknown> | undefined
    if (!style) continue
    for (const [prop, value] of Object.entries(style)) {
      if (value === undefined) continue
      const base = out[prop]
      const arms = isFlatValue(base) ? base : base === undefined ? {} : { default: base }
      out[prop] = { ...arms, [MODIFIERS[key]]: value }
    }
  }
  return out as P
}
