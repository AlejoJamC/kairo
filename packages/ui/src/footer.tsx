import type { ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Box, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'

// The public web footer, and the reduced one-line footer of the auth pages.
// Each column is its own navigation landmark.

type FooterLink = { label: string; href: string }
type FooterColumn = { title: string; links: readonly FooterLink[] }

type SiteFooterProps = {
  brand: ReactNode
  description: string
  columns: readonly FooterColumn[]
  copyright: string
  /** Language selector, at the end of the bottom bar. */
  language?: ReactNode
  /** Web version, next to the selector. */
  version?: string
}

function LinkText({ link }: { link: FooterLink }) {
  return (
    <Text tag="a" href={link.href} display="flex" alignItems="center" minHeight={32} fontSize={15} color={tokens['text.secondary']} textDecoration="none" hoverStyle={{ color: tokens['text.primary'] }}>
      {link.label}
    </Text>
  )
}

function SiteFooter({ brand, description, columns, copyright, language, version }: SiteFooterProps) {
  const tablet = useMinWidth(720)
  const desktop = useMinWidth(980)
  return (
    <Box tag="footer" backgroundColor={tokens['surface.sidebar']}>
      <Box maxWidth={1200} marginHorizontal="auto" paddingTop={48} paddingHorizontal={tablet ? 32 : 16}>
        <Box grid gridTemplateColumns={desktop ? `minmax(0, 2fr) repeat(${columns.length}, minmax(0, 1fr))` : 'repeat(2, minmax(0, 1fr))'} columnGap={desktop ? 40 : 24} rowGap={desktop ? 40 : 28}>
          <Box gridColumn={desktop ? undefined : '1 / -1'} display="flex" flexDirection="column" gap={14}>
            {brand}
            <Text tag="p" display="block" margin={0} maxWidth={320} fontSize={15} lineHeightRatio={1.55} color={tokens['text.secondary']}>
              {description}
            </Text>
          </Box>
          {columns.map((column) => (
            <Box key={column.title} tag="nav" aria-label={column.title} display="flex" flexDirection="column" gap={4}>
              <Text tag="div" display="block" marginBottom={6} fontSize={15} fontWeight={600} color={tokens['text.primary']}>
                {column.title}
              </Text>
              {column.links.map((link) => (
                <LinkText key={link.label} link={link} />
              ))}
            </Box>
          ))}
        </Box>
        <Box display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-between" gap={12} paddingTop={32} paddingBottom={32}>
          <Text fontSize={13} color={tokens['text.secondary']}>
            {copyright}
          </Text>
          <Box display="flex" alignItems="center" gap={16}>
            {language}
            {version && (
              <Text fontSize={13} color={tokens['text.secondary']}>
                {version}
              </Text>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

type AuthFooterProps = { links: readonly FooterLink[]; copyright: string }

function AuthFooter({ links, copyright }: AuthFooterProps) {
  return (
    <Box tag="footer" display="flex" justifyContent="center" gap={14} paddingVertical={20}>
      {links.map((link) => (
        <Text key={link.label} tag="a" href={link.href} font="mono" fontSize={11.5} color={tokens['text.tertiary']} textDecoration="none" hoverStyle={{ color: tokens['text.primary'] }}>
          {link.label}
        </Text>
      ))}
      <Text font="mono" fontSize={11.5} color={tokens['text.tertiary']}>{copyright}</Text>
    </Box>
  )
}

export { SiteFooter, AuthFooter }
export type { SiteFooterProps, AuthFooterProps, FooterColumn, FooterLink }
