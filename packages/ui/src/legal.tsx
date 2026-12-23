import { useEffect, useState, type MouseEvent, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Callout } from './callout'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { useFluidSize } from './lib/use-viewport-width'
import { Section } from './section'

// Privacy and Terms pages: a header on the sidebar surface with the document
// tabs, a sticky table of contents and a 720px article. Web only.

type LegalTab = { id: string; label: string; href: string }
type LegalTocItem = { id: string; title: string }

type LegalPageProps = {
  /** The legal documents, as links; `current` is the id of this one. */
  tabs: readonly LegalTab[]
  current: string
  tabsLabel: string
  title: string
  /** The update line under the title. */
  updated: string
  tocLabel: string
  tocNav: string
  toc: readonly LegalTocItem[]
  /** First block of the article: the summary card or a notice. */
  lead?: ReactNode
  /** Client-side navigation for the tab links; without it they are plain links. */
  onNavigate?: (href: string) => void
  children: ReactNode
}

/** The section of the table of contents that reached the top of the viewport last. */
function useCurrentSection(ids: readonly string[]): string | undefined {
  const [current, setCurrent] = useState<string | undefined>(ids[0])
  const key = ids.join('|')

  useEffect(() => {
    const sections = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setCurrent(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px' },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [key])

  return current
}

function LegalPage({ tabs, current, tabsLabel, title, updated, tocLabel, tocNav, toc, lead, onNavigate, children }: LegalPageProps) {
  const split = useMinWidth(980)
  const tablet = useMinWidth(720)
  const size = useFluidSize(32, 4, 56)
  const heading = tablet ? size : 29
  const section = useCurrentSection(toc.map((item) => item.id))

  const go = (href: string) => (event: MouseEvent<HTMLElement>) => {
    if (!onNavigate || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onNavigate(href)
  }

  return (
    <>
      <Section flat surface="sidebar" paddingTop={tablet ? 96 : 64} paddingBottom={64}>
        <Box display="flex" flexDirection="column" alignItems="flex-start" gap={20}>
          <Box tag="nav" aria-label={tabsLabel} display="inline-flex" padding={2} gap={2} borderRadius={999} backgroundColor={tokens['surface.hover']}>
            {tabs.map((tab) => {
              const active = tab.id === current
              return (
                <Text
                  key={tab.id}
                  tag="a"
                  href={tab.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={go(tab.href)}
                  display="inline-flex"
                  alignItems="center"
                  height={40}
                  paddingHorizontal={18}
                  borderRadius={999}
                  fontSize={15}
                  fontWeight={500}
                  textDecoration="none"
                  whiteSpace="nowrap"
                  color={active ? tokens['text.primary'] : tokens['text.tertiary']}
                  backgroundColor={active ? tokens['surface.panel'] : 'transparent'}
                  hoverStyle={active ? undefined : { color: tokens['text.primary'] }}
                >
                  {tab.label}
                </Text>
              )
            })}
          </Box>
          <Text tag="h1" display="block" margin={0} fontSize={heading} fontWeight={600} lineHeightRatio={tablet ? 1.05 : 1.08} letterSpacing={-heading * 0.034} color={tokens['text.primary']}>
            {title}
          </Text>
          <Text tag="p" display="block" margin={0} maxWidth={720} fontSize={17} color={tokens['text.secondary']}>
            {updated}
          </Text>
        </Box>
      </Section>

      <Section flat unclipped>
        <Box grid gridTemplateColumns={split ? '240px minmax(0, 1fr)' : 'minmax(0, 1fr)'} gap={split ? 64 : 32} alignItems="start">
          <Box tag="aside" sticky={split} top={split ? 96 : undefined} display="flex" flexDirection="column" gap={12}>
            <Text tag="h2" display="block" margin={0} fontSize={15} fontWeight={600} color={tokens['text.primary']}>
              {tocLabel}
            </Text>
            <Box tag="nav" aria-label={tocNav} display="flex" flexDirection="column">
              {toc.map((item) => {
                const active = item.id === section
                return (
                  <Text
                    key={item.id}
                    tag="a"
                    href={`#${item.id}`}
                    aria-current={active ? 'location' : undefined}
                    display="flex"
                    alignItems="center"
                    minHeight={40}
                    paddingHorizontal={14}
                    borderRadius={999}
                    fontSize={15}
                    textDecoration="none"
                    color={active ? tokens['text.primary'] : tokens['text.secondary']}
                    backgroundColor={active ? tokens['surface.hover'] : 'transparent'}
                    hoverStyle={{ color: tokens['text.primary'] }}
                  >
                    {item.title}
                  </Text>
                )
              })}
            </Box>
          </Box>
          <Box tag="article" minWidth={0} maxWidth={720} display="flex" flexDirection="column" gap={48}>
            {lead}
            {children}
          </Box>
        </Box>
      </Section>
    </>
  )
}

type LegalSummaryProps = {
  id?: string
  title: string
  points: readonly string[]
  note: string
}

/** What the document says in a few lines, first in the article. */
function LegalSummary({ id, title, points, note }: LegalSummaryProps) {
  return (
    <Box tag="section" id={id} padding={32} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sidebar']}>
      <Text tag="h2" display="block" margin={0} marginBottom={12} fontSize={24} lineHeightRatio={1.1} letterSpacing={-0.48} fontWeight={600} color={tokens['text.primary']}>
        {title}
      </Text>
      <Box tag="ul" margin={0} marginBottom={16} padding={0} listStyle="none" display="flex" flexDirection="column" gap={12}>
        {points.map((point) => (
          <Box key={point} tag="li" display="flex" alignItems="flex-start" gap={12}>
            <Box flexShrink={0} marginTop={3}>
              <Icon name="check" size={16} strokeWidth={2.4} color={tokens['color.ok']} />
            </Box>
            <Text fontSize={17} lineHeightRatio={1.5} color={tokens['text.primary']}>
              {point}
            </Text>
          </Box>
        ))}
      </Box>
      <Text tag="p" display="block" margin={0} fontSize={15} color={tokens['text.secondary']}>
        {note}
      </Text>
    </Box>
  )
}

/** The one-line notice that opens the terms. */
function LegalNotice({ children }: { children: ReactNode }) {
  return (
    <Box display="flex" alignItems="flex-start" gap={12} paddingVertical={24} paddingHorizontal={28} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sidebar']}>
      <Box flexShrink={0} marginTop={2}>
        <Icon name="info" size={18} color={tokens['text.primary']} />
      </Box>
      <Text fontSize={17} lineHeightRatio={1.5} color={tokens['text.primary']}>
        {children}
      </Text>
    </Box>
  )
}

/** A titled block of a legal page; the highlighted one is shown as a notice. */
function LegalSection({ id, title, highlight, children }: { id: string; title: string; highlight?: boolean; children: ReactNode }) {
  const content = (
    <>
      <Text tag="h2" display="block" margin={0} marginBottom={12} fontSize={24} lineHeightRatio={1.1} letterSpacing={-0.48} fontWeight={600} color={tokens['text.primary']}>
        {title}
      </Text>
      {children}
    </>
  )
  return (
    <Box tag="section" id={id}>
      {highlight ? <Callout tone="ai">{content}</Callout> : content}
    </Box>
  )
}

function LegalParagraph({ children }: { children: ReactNode }) {
  return (
    <Text tag="p" display="block" marginTop={0} marginHorizontal={0} marginBottom={16} fontSize={17} lineHeightRatio={1.6} color={tokens['text.primary']}>
      {children}
    </Text>
  )
}

function LegalList({ children, plain }: { children: ReactNode; plain?: boolean }) {
  return (
    <Box tag="ul" margin={0} paddingLeft={plain ? 0 : 24} listStyle={plain ? 'none' : 'disc'} display="flex" flexDirection="column" gap={8}>
      {children}
    </Box>
  )
}

function LegalItem({ children }: { children: ReactNode }) {
  return (
    <Text tag="li" display={'list-item' as never} fontSize={17} lineHeightRatio={1.6} color={tokens['text.primary']}>
      {children}
    </Text>
  )
}

function LegalLink({ href, children }: { href: string; children: ReactNode }) {
  const external = href.startsWith('http')
  return (
    <Text tag="a" href={href} color={tokens['accent.default']} textDecoration="none" {...(external ? { target: '_blank' as const, rel: 'noopener noreferrer' } : {})}>
      {children}
    </Text>
  )
}

export { LegalPage, LegalSummary, LegalNotice, LegalSection, LegalParagraph, LegalList, LegalItem, LegalLink }
export type { LegalPageProps, LegalTab, LegalTocItem, LegalSummaryProps }
