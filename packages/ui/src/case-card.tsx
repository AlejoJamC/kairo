import { useEffect, useRef, useState, type ReactNode } from 'react'
import { tokens } from '@kairo/tokens'
import { Button } from './button'
import { Chip } from './chip'
import { ConfidenceRing } from './confidence-ring'
import { Icon } from './icon'
import { Box, Text } from './layout'
import { px } from './lib/units'
import { useMinWidth } from './lib/use-min-width'
import { Skeleton } from './loading'

// A resolved case or an article, to read it and use it in the reply.

/** How long "Added" stays on the button that filled the composer. */
const ADDED_MS = 2000

type CaseDatum =
  | { kind: 'similarity'; value: number; label: string }
  /** A draft cannot be used in a reply. */
  | { kind: 'published' | 'draft'; label: string }

type UseAction = { label: string; addedLabel: string; onPress: () => void }

function UseButton({ label, addedLabel, onPress, tall }: UseAction & { tall?: boolean }) {
  const [added, setAdded] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
    },
    [],
  )
  return (
    <Button
      size="sm"
      height={tall ? 44 : undefined}
      icon={added ? <Icon name="check" size={12} color={tokens['color.ok-ink']} /> : undefined}
      onPress={() => {
        onPress()
        setAdded(true)
        if (timer.current) clearTimeout(timer.current)
        timer.current = setTimeout(() => setAdded(false), ADDED_MS)
      }}
    >
      {added ? addedLabel : label}
    </Button>
  )
}

function Datum({ datum }: { datum: CaseDatum }) {
  if (datum.kind === 'similarity') return <ConfidenceRing showValue size={14} value={datum.value} label={datum.label} />
  return (
    <Text font="mono" fontSize={11} color={datum.kind === 'published' ? tokens['color.ok-ink'] : tokens['notes.label']}>
      {datum.label}
    </Text>
  )
}

function Tags({ tags }: { tags: readonly string[] }) {
  return (
    <Box display="flex" flexWrap="wrap" gap={4}>
      {tags.map((tag) => (
        <Chip key={tag} size="sm">
          {tag}
        </Chip>
      ))}
    </Box>
  )
}

type CaseCardProps = {
  code?: string
  datum?: CaseDatum
  title: string
  summary?: string
  tags?: readonly string[]
  /** "See resolution" or "Read". */
  read?: { label: string; onPress: () => void }
  /** Left out on a resolved ticket; ignored on a draft article. */
  use?: UseAction
}

function CaseCard({ code, datum, title, summary, tags, read, use }: CaseCardProps) {
  const wide = useMinWidth(px(tokens['layout.breakpoint-mobile']))
  const usable = use && datum?.kind !== 'draft'
  return (
    <Box tag="article" display="flex" flexDirection="column" gap={7} paddingTop={12} paddingHorizontal={14} paddingBottom={13} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sunken']}>
      <Box display="flex" alignItems="center" justifyContent="space-between" gap={8}>
        <Text font="mono" fontSize={11.5} color={tokens['text.tertiary']}>
          {code}
        </Text>
        {datum && <Datum datum={datum} />}
      </Box>
      <Text tag="h3" display="block" margin={0} fontSize={wide ? 13.5 : 15} fontWeight={600} lineHeightRatio={1.4} color={tokens['text.primary']}>
        {title}
      </Text>
      {summary && (
        <Text tag="p" display="block" margin={0} fontSize={wide ? 12.5 : 14} lineHeightRatio={1.5} color={tokens['text.secondary']}>
          {summary}
        </Text>
      )}
      {tags && tags.length > 0 && <Tags tags={tags} />}
      {(read || usable) && (
        <Box display="flex" flexWrap="wrap" gap={8}>
          {read && (
            <Button size="sm" variant="ghost" height={wide ? undefined : 44} onPress={read.onPress}>
              {read.label}
            </Button>
          )}
          {usable && <UseButton {...use} tall={!wide} />}
        </Box>
      )}
    </Box>
  )
}

/** Stands for a card while cases or articles are being searched. */
function CaseCardSkeleton() {
  return (
    <Box aria-busy display="flex" flexDirection="column" gap={10} paddingVertical={14} paddingHorizontal={14} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['surface.sunken']}>
      <Skeleton height={10} width="30%" />
      <Skeleton height={12} width="80%" />
      <Skeleton height={10} width="60%" />
    </Box>
  )
}

type CaseDetailProps = {
  /** "All cases" or "All articles". */
  backLabel: string
  onBack: () => void
  code?: string
  datum?: CaseDatum
  title: string
  tags?: readonly string[]
  /** Who resolved it and in how long. */
  meta?: string
  /** "How it was resolved". */
  steps?: { label: string; items: readonly string[] }
  /** "Reply that was sent". */
  reply?: { label: string; text: string }
  /** Content of an article; `highlight` marks its key fragment. */
  content?: string
  highlight?: string
  use?: UseAction
  openInKnowledge?: { label: string; onPress: () => void }
  children?: ReactNode
}

function Marked({ content, highlight }: { content: string; highlight?: string }) {
  const at = highlight ? content.indexOf(highlight) : -1
  if (!highlight || at < 0) return <>{content}</>
  return (
    <>
      {content.slice(0, at)}
      <Text backgroundColor={tokens['accent.soft']}>{highlight}</Text>
      {content.slice(at + highlight.length)}
    </>
  )
}

function SectionLabel({ children }: { children: string }) {
  return (
    <Text tag="h4" display="block" margin={0} font="mono" fontSize={10.5} fontWeight={400} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
      {children}
    </Text>
  )
}

/** A case or an article read in full, in place of the list. */
function CaseDetail({ backLabel, onBack, code, datum, title, tags, meta, steps, reply, content, highlight, use, openInKnowledge, children }: CaseDetailProps) {
  const usable = use && datum?.kind !== 'draft'
  return (
    <Box tag="article" display="flex" flexDirection="column" gap={12}>
      <Box display="flex">
        <Button size="sm" variant="ghost" icon={<Icon name="chevronLeft" size={12} color={tokens['text.tertiary']} />} onPress={onBack}>
          {backLabel}
        </Button>
      </Box>
      {(code || datum) && (
        <Box display="flex" alignItems="center" justifyContent="space-between" gap={8}>
          <Text font="mono" fontSize={11.5} color={tokens['text.tertiary']}>
            {code}
          </Text>
          {datum && <Datum datum={datum} />}
        </Box>
      )}
      <Text tag="h3" display="block" margin={0} fontSize={15} fontWeight={600} lineHeightRatio={1.4} color={tokens['text.primary']}>
        {title}
      </Text>
      {tags && tags.length > 0 && <Tags tags={tags} />}
      {meta && (
        <Text display="block" fontSize={12} color={tokens['text.tertiary']}>
          {meta}
        </Text>
      )}
      {steps && steps.items.length > 0 && (
        <Box display="flex" flexDirection="column" gap={6}>
          <SectionLabel>{steps.label}</SectionLabel>
          <Box tag="ol" margin={0} paddingLeft={18} display="flex" flexDirection="column" gap={4}>
            {steps.items.map((step) => (
              <Text tag="li" key={step} display="list-item" fontSize={12.5} lineHeightRatio={1.5} color={tokens['text.secondary']}>
                {step}
              </Text>
            ))}
          </Box>
        </Box>
      )}
      {reply && (
        <Box display="flex" flexDirection="column" gap={6}>
          <SectionLabel>{reply.label}</SectionLabel>
          <Text display="block" whiteSpace="pre-wrap" fontSize={12.5} lineHeightRatio={1.55} color={tokens['text.primary']} backgroundColor={tokens['surface.sunken']} paddingVertical={10} paddingHorizontal={12} borderRadius={px(tokens['radius.input'])}>
            {reply.text}
          </Text>
        </Box>
      )}
      {content && (
        <Text display="block" whiteSpace="pre-wrap" fontSize={13} lineHeightRatio={1.65} color={tokens['text.primary']}>
          <Marked content={content} highlight={highlight} />
        </Text>
      )}
      {children}
      {(usable || openInKnowledge) && (
        <Box display="flex" flexWrap="wrap" gap={8}>
          {usable && <UseButton {...use} />}
          {openInKnowledge && (
            <Button size="sm" variant="ghost" onPress={openInKnowledge.onPress}>
              {openInKnowledge.label}
            </Button>
          )}
        </Box>
      )}
    </Box>
  )
}

export { CaseCard, CaseCardSkeleton, CaseDetail }
export type { CaseCardProps, CaseDetailProps, CaseDatum }
