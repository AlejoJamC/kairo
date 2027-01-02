import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Callout } from './callout'
import { Field, FieldInput } from './field'
import { PasswordStrength, checkPassword } from './password-strength'
import { Icon } from './icon'
import { Spinner } from './loading'
import { Box, Text } from './layout'
import { Highlight } from './section'
import { KairoCharacter } from './kairo-character'
import { KairoMark } from './kairo-mark'
import { LIMBS_ASPECT } from './lib/brand-artwork'
import { useMinWidth } from './lib/use-min-width'
import { useViewportWidth } from './lib/use-viewport-width'
import { Path, Svg } from './lib/svg'
import { px } from './lib/units'

// The centered card for sign-in, invitation and password pages. AuthLayout is
// the page (header, reduced footer, masked grid); AuthCard is the form card.

type AuthLayoutProps = {
  header?: ReactNode
  footer?: ReactNode
  /** 420px column for invitations instead of 400px. */
  wide?: boolean
  children: ReactNode
}

function AuthLayout({ header, footer, wide, children }: AuthLayoutProps) {
  return (
    <Box display="flex" flexDirection="column" minHeight="100vh" backgroundColor={tokens['surface.sidebar']}>
      {header}
      <Box flexGrow={1} display="flex" alignItems="center" justifyContent="center" paddingVertical={40} paddingHorizontal={16}>
        <Box width="100%" maxWidth={wide ? 420 : 400}>
          {children}
        </Box>
      </Box>
      {footer}
    </Box>
  )
}

type AuthShellProps = {
  /** The logo, linked home, drawn on the accent panel. */
  brand: ReactNode
  /** What the panel carries: the character, or the large symbol of an internal app. */
  art?: 'character' | 'symbol'
  /** Accessible name of the panel. */
  panelLabel?: string
  /** The sentence on the panel: the text before the highlighted words, the highlight and the supporting line. */
  say: { before: string; highlight: string; line?: string }
  /** Language selector, top right. */
  language?: ReactNode
  links?: readonly { label: string; href: string }[]
  copyright?: string
  version?: string
  /** Width of the content column: 420px, or wider for invitations (440) and errors (460). */
  maxWidth?: number
  children: ReactNode
}

const PANEL_BREAKPOINT = 860

/** The access page of the public web: an accent panel with the brand beside a column with the language selector, the content and the reduced footer. One column below 860px. */
function AuthShell({ brand, say, language, links = [], copyright, version, maxWidth = 420, art = 'character', panelLabel = 'Kairo', children }: AuthShellProps) {
  const symbol = art === 'symbol'
  const split = useMinWidth(PANEL_BREAKPOINT, true)
  const viewport = useViewportWidth()
  const mascotWidth = split ? Math.min(380, ((viewport - 48) / 2) * 0.6) : 150
  const mascotHeight = Math.round(mascotWidth / LIMBS_ASPECT)

  return (
    <Box
      display="flex"
      flexDirection={split ? 'row' : 'column'}
      gap={16}
      padding={16}
      minHeight="100svh"
      backgroundColor={tokens['surface.sidebar']}
    >
      <Box
        tag="aside"
        aria-label={panelLabel}
        position="relative"
        overflow="hidden"
        display="flex"
        flexDirection="column"
        justifyContent="space-between"
        gap={24}
        flexGrow={split ? 1 : 0}
        flexShrink={0}
        flexBasis={split ? '0%' : 'auto'}
        minHeight={split ? 'calc(100svh - 32px)' : symbol ? 420 : 200}
        padding={split ? 40 : 24}
        borderRadius={px(tokens['radius.stage'])}
        backgroundColor={tokens['app.frame']}
        color={tokens['text.onAccent']}
      >
        <Box position="relative" alignSelf="flex-start">
          {brand}
        </Box>
        <Box
          aria-hidden
          position="absolute"
          left={split ? 0 : undefined}
          right={split ? 0 : 24}
          top={0}
          bottom={split ? '12%' : 0}
          display="flex"
          alignItems="center"
          justifyContent={split ? 'center' : 'flex-end'}
          pointerEvents="none"
        >
          {symbol ? <KairoMark size={split ? Math.min(420, Math.round(viewport * 0.3)) : 200} /> : <KairoCharacter limbs size={mascotHeight} />}
        </Box>
        {(split || symbol) && (
          <Box position="relative" display="flex" flexDirection="column" gap={12} maxWidth={520}>
            <Text tag="p" display="block" margin={0} fontSize={split ? 36 : 28} fontWeight={600} lineHeightRatio={symbol ? 1.16 : 1.1} letterSpacing={-1.08} color={tokens['text.onAccent']}>
              {say.before}
              <Highlight tone={symbol ? 'accent' : 'white'}>{say.highlight}</Highlight>
            </Text>
            {say.line && (
              <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.5} color={tokens['text.onAccent']}>
                {say.line}
              </Text>
            )}
          </Box>
        )}
      </Box>
      <Box display="flex" flexDirection="column" flexGrow={split ? 1 : 0} flexBasis={split ? '0%' : 'auto'} minHeight={split ? 'calc(100svh - 32px)' : 0}>
        <Box tag="header" display="flex" alignItems="center" justifyContent="flex-end" height={56} paddingHorizontal={16}>
          {language}
        </Box>
        <Box tag="main" flexGrow={1} display="flex" alignItems="center" justifyContent="center" paddingTop={16} paddingHorizontal={16} paddingBottom={24}>
          <Box width="100%" maxWidth={maxWidth}>
            {children}
          </Box>
        </Box>
        {(links.length > 0 || copyright) && (
          <Box tag="footer" display="flex" flexWrap="wrap" justifyContent="center" alignItems="center" columnGap={24} rowGap={8} paddingHorizontal={16} paddingBottom={12}>
            {links.map((link) => (
              <Text key={link.label} tag="a" href={link.href} fontSize={13} textDecoration="none" color={tokens['text.secondary']} hoverStyle={{ color: tokens['text.primary'] }}>
                {link.label}
              </Text>
            ))}
            {copyright && <Text fontSize={13} color={tokens['text.secondary']}>{copyright}</Text>}
            {version && <Text fontSize={13} color={tokens['text.secondary']}>{version}</Text>}
          </Box>
        )}
      </Box>
    </Box>
  )
}

type AuthProvider = { id: string; label: string; icon?: ReactNode; onPress: () => void }

/** Desktop: the card that replaces the form while the browser confirms the sign-in. */
type AuthWait = {
  title: string
  body: string
  copyLabel: string
  /** Read after the link was copied: "Link copied". */
  copiedLabel: string
  copied: boolean
  onCopy: () => void
  cancelLabel: string
  onCancel: () => void
}

type AuthCardProps = {
  /** The access page of the public web: centered title, borderless card, providers on a soft fill and no divider lines. */
  sheet?: boolean
  /** Desktop: the brand mark above a centered title. */
  mark?: ReactNode
  /** Desktop, continue in your browser: replaces the form card. */
  wait?: AuthWait
  title: string
  subtitle?: ReactNode
  /** Provider under the submit button (accept the invitation with Google). */
  secondary?: AuthProvider
  providers?: readonly AuthProvider[]
  /** The "or with email" divider text. */
  dividerLabel?: string
  /** Fields with labels. */
  children?: ReactNode
  /** Link under the fields (forgot password). */
  aside?: ReactNode
  error?: string
  /** Without it the card has no form: only its providers. */
  submitLabel?: string
  loading?: boolean
  loadingLabel?: string
  /** Submit disabled until the form is valid. */
  submitDisabled?: boolean
  /** Key shown inside the submit button (↵ in the desktop sign-in). */
  submitKey?: string
  onSubmit?: () => void
  /** Text below the card (no account yet, and so on). */
  footer?: ReactNode
}

function AuthCard({ sheet, mark, wait, title, subtitle, secondary, providers, dividerLabel, children, aside, error, submitLabel, loading, loadingLabel, submitDisabled, submitKey, onSubmit, footer }: AuthCardProps) {
  const centered = sheet || !!mark
  return (
    <Box>
      <Box marginBottom={24} display="flex" flexDirection="column" alignItems={centered ? 'center' : 'flex-start'} gap={12}>
        {mark}
        <Box>
          <Text tag="h1" display="block" margin={0} textAlign={centered ? 'center' : 'left'} fontSize={sheet ? 24 : 26} lineHeightRatio={sheet ? 1.2 : undefined} letterSpacing={sheet ? -0.48 : undefined} fontWeight={600} color={tokens['text.primary']}>
            {title}
          </Text>
          {subtitle && (
            <Text tag="p" display="block" margin={0} marginTop={sheet ? 8 : 6} textAlign={centered ? 'center' : 'left'} fontSize={sheet ? 15 : 14.5} lineHeightRatio={sheet ? 1.5 : undefined} color={tokens['text.secondary']}>
              {subtitle}
            </Text>
          )}
        </Box>
      </Box>
      {wait ? (
        <AuthWaitCard {...wait} />
      ) : (
      <Box
        display="flex"
        flexDirection="column"
        gap={sheet ? 20 : 0}
        padding={sheet ? 32 : 24}
        borderWidth={sheet ? 0 : 1}
        borderStyle="solid"
        borderColor={tokens['border.default']}
        borderRadius={px(tokens[sheet ? 'radius.sheet' : 'radius.card'])}
        backgroundColor={tokens[sheet ? 'surface.page' : 'surface.panel']}
        boxShadow={sheet ? undefined : tokens['shadow.xs']}
      >
        {providers && providers.length > 0 && (
          <Box display="flex" flexDirection="column" gap={8}>
            {providers.map((provider) => (
              <Button key={provider.id} variant={sheet ? 'soft' : 'secondary'} size={sheet ? 'webXl' : 'web'} full disabled={loading} icon={provider.icon} onPress={provider.onPress}>
                {provider.label}
              </Button>
            ))}
            {dividerLabel && sheet && (
              <Text tag="p" display="block" margin={0} marginTop={12} textAlign="center" fontSize={13} lineHeightRatio={1.5} color={tokens['text.secondary']}>
                {dividerLabel}
              </Text>
            )}
            {dividerLabel && !sheet && (
              <Box display="flex" alignItems="center" gap={10} marginVertical={8}>
                <Box flexGrow={1} height={1} backgroundColor={tokens['border.default']} />
                <Text fontSize={12} color={tokens['text.tertiary']}>
                  {dividerLabel}
                </Text>
                <Box flexGrow={1} height={1} backgroundColor={tokens['border.default']} />
              </Box>
            )}
          </Box>
        )}
        {submitLabel === undefined ? (
          error && (
            <Callout tone="error" size={sheet ? 'lg' : 'md'} icon={sheet ? <Icon name="alert" size={16} /> : undefined}>
              {error}
            </Callout>
          )
        ) : (
        <Box
          tag="form"
          display="flex"
          flexDirection="column"
          gap={sheet ? 16 : 14}
          onSubmit={(event: FormEvent<HTMLElement>) => {
            event.preventDefault()
            if (!loading && !submitDisabled) onSubmit?.()
          }}
        >
          {children}
          {aside}
          {error && (
            <Callout tone="error" size={sheet ? 'lg' : 'md'} icon={sheet ? <Icon name="alert" size={16} /> : undefined}>
              {error}
            </Callout>
          )}
          <Button variant="primary" size={sheet ? 'webXl' : 'web'} full loading={loading} loadingLabel={loadingLabel} disabled={submitDisabled} keyHint={submitKey} type="submit">
            {submitLabel}
          </Button>
          {secondary && (
            <Button variant="soft" size="webXl" full disabled={loading} icon={secondary.icon} onPress={secondary.onPress}>
              {secondary.label}
            </Button>
          )}
        </Box>
        )}
      </Box>
      )}
      {footer && (
        <Text tag="div" display="block" marginTop={sheet ? 24 : 16} textAlign="center" fontSize={sheet ? 15 : 13} lineHeightRatio={sheet ? 1.5 : undefined} color={tokens['text.secondary']}>
          {footer}
        </Text>
      )}
    </Box>
  )
}

/** The slice of the DOM the focus move needs; the native build has no DOM types. */
type FocusRoot = { querySelector(selector: string): { focus(): void } | null }

function AuthWaitCard({ title, body, copyLabel, copiedLabel, copied, onCopy, cancelLabel, onCancel }: AuthWait) {
  const ref = useRef<HTMLElement>(null)
  // Focus moves to Copy link when the card appears.
  useEffect(() => {
    (ref.current as unknown as FocusRoot | null)?.querySelector('button')?.focus()
  }, [])
  return (
    <Box
      ref={ref}
      role="status"
      aria-live="polite"
      display="flex"
      flexDirection="column"
      alignItems="center"
      gap={14}
      paddingVertical={28}
      paddingHorizontal={24}
      borderWidth={1}
      borderStyle="solid"
      borderColor={tokens['border.default']}
      borderRadius={px(tokens['radius.card'])}
      backgroundColor={tokens['surface.panel']}
      boxShadow={tokens['shadow.pop']}
    >
      <Spinner size="md" />
      <Box display="flex" flexDirection="column" gap={6}>
        <Text textAlign="center" fontSize={15} fontWeight={600} color={tokens['text.primary']}>
          {title}
        </Text>
        <Text textAlign="center" maxWidth={300} fontSize={12.5} color={tokens['text.secondary']}>
          {body}
        </Text>
      </Box>
      <Box display="flex" flexWrap="wrap" justifyContent="center" gap={8}>
        <Button icon={<Icon name="copy" size={13} />} onPress={onCopy}>
          {copied ? copiedLabel : copyLabel}
        </Button>
        <Button variant="ghost" onPress={onCancel}>
          {cancelLabel}
        </Button>
      </Box>
    </Box>
  )
}

type NewPasswordCardProps = {
  title: string
  /** Shown after `labels.forEmail` under the title. */
  email: string
  labels: {
    forEmail: string
    password: string
    placeholder: string
    confirm: string
    submit: string
    submitting: string
    /** Words for the scores 0 to 4. */
    strength: readonly string[]
    minLength: string
    letterAndNumber: string
    match: string
  }
  error?: string
  loading?: boolean
  onSubmit: (password: string) => void
  footer?: ReactNode
}

/** Create or choose a password: the field, its strength and requirements, and the confirmation. */
function NewPasswordCard({ title, email, labels, error, loading, onSubmit, footer }: NewPasswordCardProps) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const check = checkPassword(password, confirmation)

  return (
    <AuthCard
      sheet
      title={title}
      subtitle={
        <>
          {labels.forEmail}{' '}
          <Text fontSize={15} fontWeight={600} color={tokens['text.primary']}>
            {email}
          </Text>
        </>
      }
      error={error}
      submitLabel={labels.submit}
      loading={loading}
      loadingLabel={labels.submitting}
      submitDisabled={!check.ready}
      onSubmit={() => onSubmit(password)}
      footer={footer}
    >
      <Box display="flex" flexDirection="column" gap={12}>
        <Field label={labels.password} size="webLg">
          <FieldInput secureTextEntry value={password} onChangeText={setPassword} placeholder={labels.placeholder} autoComplete="new-password" readOnly={loading} />
        </Field>
        <PasswordStrength
          size="web"
          score={check.score}
          scoreLabel={labels.strength[check.score]!}
          requirements={[
            { met: check.length, label: labels.minLength },
            { met: check.letterAndNumber, label: labels.letterAndNumber },
            { met: check.match, label: labels.match },
          ]}
        />
      </Box>
      <Field label={labels.confirm} size="webLg">
        <FieldInput secureTextEntry value={confirmation} onChangeText={setConfirmation} autoComplete="new-password" readOnly={loading} />
      </Field>
    </AuthCard>
  )
}

/** The workspace of an invitation: its initials on a tile, above the title. */
function WorkspaceTile({ name }: { name: string }) {
  return (
    <Box aria-hidden display="flex" alignItems="center" justifyContent="center" width={48} height={48} borderRadius={14} backgroundColor={tokens['accent.default']}>
      <Text fontSize={18} fontWeight={600} color={tokens['text.onAccent']}>
        {name.trim().slice(0, 2).toUpperCase()}
      </Text>
    </Box>
  )
}

type InvitationSummaryProps = {
  /** chip: the value is drawn as a chip (the role). */
  rows: readonly { label: string; value: string; chip?: boolean }[]
}

/** The facts of an invitation as a description list on a soft panel. */
function InvitationSummary({ rows }: InvitationSummaryProps) {
  return (
    <Box tag="dl" margin={0} display="flex" flexDirection="column" gap={12} padding={20} borderRadius={16} backgroundColor={tokens['surface.sidebar']}>
      {rows.map((row) => (
        <Box key={row.label} display="flex" flexDirection="row" alignItems="center" gap={16}>
          <Text tag="dt" width={88} flexShrink={0} fontSize={15} color={tokens['text.secondary']}>
            {row.label}
          </Text>
          <Box tag="dd" margin={0} display="flex" flexGrow={1} flexShrink={1}>
            <Box
              tag="span"
              display="flex"
              alignItems="center"
              flexGrow={row.chip ? 0 : 1}
              height={row.chip ? 26 : undefined}
              paddingHorizontal={row.chip ? 12 : 0}
              borderRadius={999}
              backgroundColor={row.chip ? tokens['surface.page'] : 'transparent'}
            >
              <Text fontSize={row.chip ? 13 : 15} fontWeight={row.chip ? 500 : 600} color={tokens['text.primary']}>
                {row.value}
              </Text>
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  )
}

type HandoffShellProps = {
  /** The logo, linked home. */
  brand: ReactNode
  language?: ReactNode
  links: readonly { label: string; href: string }[]
  copyright: string
  version?: string
  children: ReactNode
}

/** The hand-off page of the public web: full accent, header, centered 420px column and footer. */
function HandoffShell({ brand, language, links, copyright, version, children }: HandoffShellProps) {
  return (
    <Box display="flex" flexDirection="column" minHeight="100svh" backgroundColor={tokens['accent.default']}>
      <Box tag="header" display="flex" flexDirection="row" alignItems="center" justifyContent="space-between" height={72} paddingHorizontal={32}>
        {brand}
        {language}
      </Box>
      <Box tag="main" flexGrow={1} display="flex" alignItems="center" justifyContent="center" paddingTop={24} paddingHorizontal={16} paddingBottom={48}>
        <Box width="100%" maxWidth={420}>
          {children}
        </Box>
      </Box>
      <Box tag="footer" display="flex" flexDirection="row" flexWrap="wrap" justifyContent="center" alignItems="center" columnGap={24} rowGap={8} paddingHorizontal={16} paddingBottom={28}>
        {links.map((link) => (
          <Text key={link.label} tag="a" href={link.href} fontSize={13} textDecoration="none" color={tokens['text.onAccent']}>
            {link.label}
          </Text>
        ))}
        <Text fontSize={13} color={tokens['text.onAccent']}>{copyright}</Text>
        {version && <Text fontSize={13} color={tokens['text.onAccent']}>{version}</Text>}
      </Box>
    </Box>
  )
}

/** The Google "G" in its brand colors, for the provider button. */
function GoogleMark({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path fill="#EA4335" d="M12 11v3.4h4.8a4.8 4.8 0 01-2 3.1v2.6h3.3c1.9-1.8 3-4.4 3-7.5 0-.7-.1-1.4-.2-2L12 11z" />
      <Path fill="#34A853" d="M12 21c2.7 0 5-.9 6.6-2.4l-3.3-2.6c-.9.6-2 1-3.3 1-2.5 0-4.7-1.7-5.5-4H3.2v2.5A10 10 0 0012 21z" />
      <Path fill="#FBBC05" d="M6.5 13c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V6.5H3.2A10 10 0 002 11c0 1.6.4 3.2 1.2 4.5L6.5 13z" />
      <Path fill="#4285F4" d="M12 5.4c1.5 0 2.8.5 3.8 1.5l2.9-2.9C16.9 2.3 14.6 1.4 12 1.4A10 10 0 003.2 6.5L6.5 9c.8-2.3 3-4 5.5-4z" />
    </Svg>
  )
}

export { AuthLayout, AuthShell, HandoffShell, AuthCard, NewPasswordCard, WorkspaceTile, InvitationSummary, GoogleMark }
export type { AuthLayoutProps, AuthShellProps, HandoffShellProps, AuthWait, AuthCardProps, NewPasswordCardProps, AuthProvider, InvitationSummaryProps }
