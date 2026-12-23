import { tokens } from '@kairo/tokens'
import { Avatar } from './avatar'
import { Badge } from './badge'
import { Button, IconButton } from './button'
import { Chip } from './chip'
import { Icon } from './icon'
import { Box, Pressable, Text } from './layout'
import { Skeleton } from './loading'
import { PropRow } from './prop-row'
import { SourceList, type SourceItem } from './source-list'
import { px } from './lib/units'

// Client tab of Superpowers: who writes, what the client directory holds about
// them and their other tickets. What has no data takes no row: it is named in
// one final line.

/** A value that is null has no data; it is named in the final line. */
type ClientAccount = {
  identification: string | null
  phone: string | null
  /** Plan name; null is a person or company without a plan. */
  plan: string | null
  slaLevel: string | null
  authorizedEmails: readonly string[] | null
  contacts: readonly { name: string; role?: string | null }[] | null
  /** Ticket count of the client; opens Clients filtered by this client. */
  tickets?: { value: number; onOpen?: () => void; openLabel?: string } | null
  /** "1 of 4 tickets past their SLA". */
  outOfSla?: { breached: number; text: string } | null
}

type ClientPanelProps = {
  name: string
  email?: string | null
  /** Detected automatically: the badge and the notice. The actions show only with their handlers. */
  draft?: {
    onConfirm?: () => void
    onEdit?: () => void
    onReject?: () => void
  } | null
  /** This is their first message. */
  isNew?: boolean
  onOpenRecord?: () => void
  /** The record in the Clients page closes with this button. */
  onClose?: () => void
  /** What can be done with the record in the Clients page. */
  actions?: readonly { id: string; label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'ghost'; loading?: boolean; disabled?: boolean }[]
  account?: ClientAccount | null
  otherTickets?: readonly SourceItem[]
  similarTickets?: readonly SourceItem[]
  loading?: boolean
  /** The data did not load; the header stays. */
  error?: { message: string; detail: string; retryLabel: string; onRetry: () => void }
  labels: {
    draftBadge: string
    draftNotice: string
    confirm: string
    edit: string
    notAClient: string
    openRecord: string
    /** Accessible name of the close button. */
    close?: string
    account: string
    identification: string
    phone: string
    plan: string
    noPlan: string
    slaLevel: string
    authorizedEmails: string
    contacts: string
    tickets: string
    outOfSla: string
    /** "No data yet: identification, phone." */
    noData: (fields: string[]) => string
    newClient: string
    otherTickets: string
    similarTickets: string
    /** "Client data unavailable." (no account data). */
    unavailable: string
  }
}

function AccountRows({ account, labels }: { account: ClientAccount; labels: ClientPanelProps['labels'] }) {
  const emails = account.authorizedEmails?.length ? account.authorizedEmails : null
  const contacts = account.contacts?.length ? account.contacts : null
  const tickets = account.tickets
  const rows = [
    account.identification && (
      <PropRow key="identification" label={labels.identification} mono>
        {account.identification}
      </PropRow>
    ),
    account.phone && (
      <PropRow key="phone" label={labels.phone} mono>
        {account.phone}
      </PropRow>
    ),
    <PropRow key="plan" label={labels.plan}>
      {account.plan ? <Box display="flex"><Chip size="sm">{account.plan}</Chip></Box> : <Text fontSize={12.5} color={tokens['text.tertiary']}>{labels.noPlan}</Text>}
    </PropRow>,
    account.slaLevel && (
      <PropRow key="sla" label={labels.slaLevel}>
        <Box display="flex"><Chip size="sm">{account.slaLevel}</Chip></Box>
      </PropRow>
    ),
    emails && (
      <PropRow key="emails" label={labels.authorizedEmails} mono>
        {emails.map((email) => (
          <Text key={email} display="block" font="mono" fontSize={11.5} overflow="hidden" textOverflow="ellipsis">
            {email}
          </Text>
        ))}
      </PropRow>
    ),
    contacts && (
      <PropRow key="contacts" label={labels.contacts}>
        {contacts.map((contact) => (
          <Text key={contact.name} display="block" fontSize={12.5}>
            {contact.role ? `${contact.name} · ${contact.role}` : contact.name}
          </Text>
        ))}
      </PropRow>
    ),
    tickets && (
      <PropRow key="tickets" label={labels.tickets} mono>
        {tickets.onOpen ? (
          <Pressable onClick={tickets.onOpen} aria-label={tickets.openLabel} font="mono" color={tokens['accent.ink']} textAlign="left" textDecoration="underline" textUnderlineOffset={2}>
            {tickets.value}
          </Pressable>
        ) : (
          tickets.value
        )}
      </PropRow>
    ),
    account.outOfSla && (
      <PropRow key="outOfSla" label={labels.outOfSla}>
        <Text fontSize={12.5} color={account.outOfSla.breached > 0 ? tokens['color.bad-ink'] : tokens['text.primary']}>
          {account.outOfSla.text}
        </Text>
      </PropRow>
    ),
  ].filter(Boolean)
  const missing = [
    !account.identification && labels.identification,
    !account.phone && labels.phone,
    !account.slaLevel && labels.slaLevel,
    !emails && labels.authorizedEmails,
    !contacts && labels.contacts,
  ].filter((field): field is string => !!field)
  return (
    <>
      <Box tag="dl" margin={0}>
        {rows}
      </Box>
      {missing.length > 0 && (
        <Text tag="p" display="block" margin={0} marginTop={8} fontSize={12} color={tokens['text.tertiary']}>
          {labels.noData(missing)}
        </Text>
      )}
    </>
  )
}

function ClientPanel({ name, email, draft, isNew, onOpenRecord, onClose, actions = [], account, otherTickets = [], similarTickets = [], loading, error, labels }: ClientPanelProps) {
  return (
    <Box role="tabpanel" display="flex" flexDirection="column" gap={18} padding={18}>
      <Box display="flex" alignItems="center" gap={12}>
        {loading ? (
          <>
            <Skeleton width={38} height={38} borderRadius={999} />
            <Box flexGrow={1} display="flex" flexDirection="column" gap={6}>
              <Skeleton height={12} width="60%" />
              <Skeleton height={10} width="40%" />
            </Box>
          </>
        ) : (
          <>
            <Avatar soft size={38} name={name} email={email} aria-hidden />
            <Box minWidth={0} flexGrow={1} flexShrink={1} flexBasis="0%" display="flex" flexDirection="column" gap={2}>
              <Box display="flex" alignItems="center" gap={8} minWidth={0}>
                <Text fontSize={14} fontWeight={600} color={tokens['text.primary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {name}
                </Text>
                {draft && <Badge variant="draft">{labels.draftBadge}</Badge>}
              </Box>
              {email && (
                <Text font="mono" fontSize={11.5} color={tokens['text.tertiary']} overflow="hidden" textOverflow="ellipsis" whiteSpace="nowrap">
                  {email}
                </Text>
              )}
            </Box>
            {onOpenRecord && (
              <IconButton label={labels.openRecord} onPress={onOpenRecord}>
                <Icon name="clients" size={14} color={tokens['text.tertiary']} />
              </IconButton>
            )}
            {onClose && (
              <IconButton label={labels.close ?? ''} onPress={onClose}>
                <Icon name="x" size={14} color={tokens['text.tertiary']} />
              </IconButton>
            )}
          </>
        )}
      </Box>

      {actions.length > 0 && !loading && (
        <Box display="flex" flexWrap="wrap" gap={6}>
          {actions.map((action) => (
            <Button key={action.id} size="sm" variant={action.variant ?? 'secondary'} loading={action.loading} disabled={action.disabled} onPress={action.onPress}>
              {action.label}
            </Button>
          ))}
        </Box>
      )}

      {draft && !loading && (
        <Box display="flex" flexDirection="column" gap={12} padding={14} borderRadius={px(tokens['radius.card'])} backgroundColor={tokens['notes.background']}>
          <Text fontSize={12.5} lineHeightRatio={1.5} color={tokens['notes.text']}>
            {labels.draftNotice}
          </Text>
          {(draft.onConfirm || draft.onEdit || draft.onReject) && (
            <Box display="flex" flexWrap="wrap" gap={6}>
              {draft.onConfirm && <Button size="sm" variant="primary" onPress={draft.onConfirm}>{labels.confirm}</Button>}
              {draft.onEdit && <Button size="sm" onPress={draft.onEdit}>{labels.edit}</Button>}
              {draft.onReject && <Button size="sm" variant="ghost" onPress={draft.onReject}>{labels.notAClient}</Button>}
            </Box>
          )}
        </Box>
      )}

      {isNew && !loading && !error && (
        <Text tag="p" display="block" margin={0} fontSize={12.5} lineHeightRatio={1.5} color={tokens['text.secondary']}>
          {labels.newClient}
        </Text>
      )}

      {error ? (
        <Box role="alert" display="flex" flexDirection="column" alignItems="flex-start" gap={6}>
          <Text fontSize={13} fontWeight={500} color={tokens['text.primary']}>{error.message}</Text>
          <Text fontSize={12.5} color={tokens['text.tertiary']}>{error.detail}</Text>
          <Button size="sm" onPress={error.onRetry}>{error.retryLabel}</Button>
        </Box>
      ) : !loading && !account ? (
        <Text tag="p" display="block" margin={0} fontSize={13} color={tokens['text.tertiary']}>
          {labels.unavailable}
        </Text>
      ) : (
        <Box>
          <Text tag="div" role="heading" aria-level={3} display="block" paddingBottom={4} font="mono" fontSize={10.5} letterSpacing={0.63} textTransform="uppercase" color={tokens['text.tertiary']}>
            {labels.account}
          </Text>
          {loading || !account ? (
            <Box tag="dl" margin={0}>
              {[labels.identification, labels.phone, labels.plan, labels.slaLevel, labels.tickets].map((label, index) => (
                <PropRow key={label} label={label} last={index === 4}>
                  <Skeleton height={10} width="40%" />
                </PropRow>
              ))}
            </Box>
          ) : (
            <AccountRows account={account} labels={labels} />
          )}
        </Box>
      )}

      {!error && <SourceList title={labels.otherTickets} items={otherTickets} />}
      {!error && <SourceList title={labels.similarTickets} items={similarTickets} />}
    </Box>
  )
}

export { ClientPanel }
export type { ClientAccount, ClientPanelProps }
