import type { ReactNode } from 'react'
import { styled, View, Text, type GetProps } from '@tamagui/core'
import { tokens } from '@kairo/tokens'
import { domProps } from './lib/dom-props'
import { styleProps, type StateStyleProps } from './lib/style-props'
import { px } from './lib/units'
import { Kbd } from './kbd'
import { useMinWidth } from './lib/use-min-width'
import { Box } from './layout'

// Triggers an action. One primary action per area; secondary actions use the
// outlined button. Failures never recolor a button: it returns to default and
// the caller shows a message next to it.


const ButtonFrame = styled(View, {
  name: 'Button',
  render: 'button',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  gap: 6,
  borderWidth: 1,
  borderColor: 'transparent',
  borderRadius: px(tokens['radius.control']),
  cursor: 'pointer',
  userSelect: 'none',
  outlineWidth: { default: 0, 'focus-visible': 2 },
  outlineStyle: { 'focus-visible': 'solid' },
  outlineColor: { 'focus-visible': tokens['border.focus'] },
  outlineOffset: { 'focus-visible': 1 },

  variants: {
    variant: {
      secondary: {
        backgroundColor: { default: tokens['surface.panel'], hover: tokens['surface.hover'], press: tokens['surface.sunken'] },
        borderColor: { default: tokens['border.default'], hover: tokens['border.strong'], press: tokens['border.strong'] },
        boxShadow: tokens['shadow.xs'],
      },
      primary: {
        backgroundColor: { default: tokens['accent.default'], hover: tokens['accent.hover'], press: tokens['accent.hover'] },
        opacity: { press: 0.92 },
      },
      done: {
        backgroundColor: tokens['color.ok-solid'],
      },
      ghost: {
        backgroundColor: { default: 'transparent', hover: tokens['surface.hover'], press: tokens['border.strong'] },
      },
      link: {
        backgroundColor: 'transparent',
        paddingHorizontal: 0,
        height: 'auto' as never,
      },
      // White on a color field, in both themes.
      white: {
        backgroundColor: { default: tokens['text.onAccent'], hover: tokens['text.onAccent'], press: tokens['text.onAccent'] },
        opacity: { hover: 0.92, press: 0.92 },
        borderWidth: 0,
      },
      soft: {
        backgroundColor: { default: tokens['surface.sidebar'], hover: tokens['surface.hover'], press: tokens['surface.hover'] },
        borderWidth: 0,
      },
      // Secondary action on a blue field.
      clear: {
        backgroundColor: { default: 'transparent', hover: `color-mix(in srgb, ${tokens['text.onAccent']} 16%, transparent)` },
        borderColor: `color-mix(in srgb, ${tokens['text.onAccent']} 50%, transparent)`,
      },
    },
    size: {
      xs: { height: px(tokens['size.chip']), paddingHorizontal: 8 },
      sm: { height: px(tokens['size.control-sm']), paddingHorizontal: 10 },
      md: { height: px(tokens['size.control']), paddingHorizontal: 12 },
      lg: { height: px(tokens['size.control-lg']), paddingHorizontal: 16 },
      web: { height: 40, paddingHorizontal: 18, borderRadius: px(tokens['radius.pill']) },
      webLg: { height: 44, paddingHorizontal: 24, borderRadius: px(tokens['radius.pill']) },
      webXl: { height: 48, paddingHorizontal: 24, borderRadius: px(tokens['radius.pill']) },
    },
    full: { true: { width: '100%' } },
    disabled: { true: { opacity: 0.6, cursor: 'default', pointerEvents: 'none' } },
  } as const,

  defaultVariants: { variant: 'secondary', size: 'md' },
})

const LabelText = styled(Text, {
  name: 'ButtonLabel',
  fontWeight: '500',
  variants: {
    variant: {
      secondary: { color: tokens['text.primary'] },
      white: { color: tokens['color.on-field'] },
      primary: { color: tokens['text.onAccent'] },
      done: { color: tokens['text.onAccent'] },
      ghost: { color: tokens['text.secondary'] },
      soft: { color: tokens['text.primary'] },
      link: { color: tokens['accent.ink'] },
      clear: { color: tokens['text.onAccent'] },
    },
    size: {
      xs: { fontSize: 12 },
      sm: { fontSize: 12.5 },
      md: { fontSize: 12.5 },
      lg: { fontSize: 13 },
      web: { fontSize: 15, fontWeight: '600' },
      webLg: { fontSize: 15, fontWeight: '600' },
      webXl: { fontSize: 15, fontWeight: '600' },
    },
  } as const,
})

type Variant = 'secondary' | 'primary' | 'done' | 'ghost' | 'link' | 'white' | 'soft' | 'clear'
/** xs: actions inside rows and headers; sm: 28px; md: 30px; lg: form footers and page toolbars. */
type Size = 'xs' | 'sm' | 'md' | 'lg' | 'web' | 'webLg' | 'webXl'

type ButtonProps = Omit<GetProps<typeof ButtonFrame>, 'variant' | 'size' | 'children' | 'onPress' | 'disabled'> & {
  variant?: Variant
  disabled?: boolean
  size?: Size
  children: string
  onPress?: () => void
  /** Leading icon in its semantic color. */
  icon?: ReactNode
  /** Trailing icon, for example an arrow. */
  iconEnd?: ReactNode
  /** Primary web button: disabled with a spinner and this label while it runs. */
  loading?: boolean
  loadingLabel?: string
  /** Form behavior: submit sends the surrounding form. */
  type?: 'button' | 'submit'
  /** Shortcut with a modifier (⌘↵), carried in the title. */
  shortcut?: string
  /** Single-key shortcut shown inside the button ("A"); the accessible name stays the label. */
  keyHint?: string
  /** `aria-keyshortcuts` of the key ("Meta+Shift+F"); a plain single key is used as is. */
  keyshortcuts?: string
  title?: string
}

function Button({
  variant = 'secondary',
  size = 'md',
  children,
  icon,
  iconEnd,
  loading,
  loadingLabel,
  shortcut,
  keyHint,
  keyshortcuts,
  disabled,
  title,
  type,
  ...props
}: ButtonProps) {
  const inactive = disabled || loading
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const keys = keyshortcuts ?? (keyHint && /^[A-Za-z0-9]$/.test(keyHint) ? keyHint : undefined)
  return (
    <ButtonFrame
      variant={variant}
      size={size}
      disabled={inactive}
      aria-disabled={inactive || undefined}
      aria-busy={loading || undefined}
      {...domProps({
        title: title ?? (shortcut ? `${children} (${shortcut})` : undefined),
        ...(keys ? { 'aria-keyshortcuts': keys } : null),
        ...(type ? { type } : null),
      })}
      {...styleProps(props)}
    >
      {icon}
      <LabelText variant={variant} size={size}>
        {loading && loadingLabel ? loadingLabel : children}
      </LabelText>
      {iconEnd}
      {keyHint && wide && (
        <Box tag="span" aria-hidden display="flex" alignItems="center" marginLeft={4}>
          <Kbd alignSelf="center" tone={variant === 'primary' ? 'onAccent' : undefined}>{keyHint}</Kbd>
        </Box>
      )}
    </ButtonFrame>
  )
}

const IconFrame = styled(View, {
  name: 'IconButton',
  render: 'button',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  borderWidth: 0,
  borderRadius: px(tokens['radius.control']),
  backgroundColor: { default: 'transparent', hover: tokens['surface.hover'], press: tokens['border.strong'] },
  cursor: 'pointer',
  outlineWidth: { default: 0, 'focus-visible': 2 },
  outlineStyle: { 'focus-visible': 'solid' },
  outlineColor: { 'focus-visible': tokens['border.focus'] },
  outlineOffset: { 'focus-visible': 1 },
  variants: {
    // sm: inside an AI turn (the footer of an answer, regenerate of the brief); lg: the public web mobile menu.
    size: {
      sm: { width: 24, height: 24 },
      md: { width: 28, height: 28 },
      lg: { width: 44, height: 44 },
    },
    disabled: { true: { opacity: 0.6, cursor: 'default', pointerEvents: 'none' } },
  } as const,
  defaultVariants: { size: 'md' },
})

type IconButtonStyle = Omit<GetProps<typeof IconFrame>, 'children' | 'onPress' | 'disabled' | 'size'>

type IconButtonProps = Omit<GetProps<typeof IconFrame>, 'children' | 'onPress' | 'disabled'> &
  StateStyleProps<IconButtonStyle> & {
  disabled?: boolean
  /** Required: an icon-only button needs an accessible name. */
  label: string
  children: ReactNode
  onPress?: () => void
  shortcut?: string
  title?: string
}

function IconButton({ label, children, shortcut, title, disabled, ...props }: IconButtonProps) {
  return (
    <IconFrame
      aria-label={label}
      aria-disabled={disabled || undefined}
      disabled={disabled}
      {...domProps({ title: title ?? (shortcut ? `${label} (${shortcut})` : undefined) })}
      {...(styleProps(props) as object)}
    >
      {children}
    </IconFrame>
  )
}

export { Button, IconButton }
export type { ButtonProps, IconButtonProps }
