"use client";

import { Avatar, Box, Button, Callout, Chip, ColorField, DraftCard, Icon, NoteCard, Segmented, PropRow, SourceList, Text, ThreadMessage, TicketRow, ProductFrame } from "@kairo/ui";
import { useTranslation } from "@/lib/i18n";
import { useMinWidth } from "@/lib/hooks/useMinWidth";

const noop = () => {};
const LINE = "var(--kairo-color-line)";

function CategoryChip({ label }: { label: string }) {
  return <Chip size="sm">{label}</Chip>;
}

/** The Triage view as it is in the app: the prioritized queue and an open ticket with the AI proposal. */
export function TriageFrame() {
  const { t } = useTranslation();
  const h = t.home;
  const split = useMinWidth(980, true);
  const withTicket = useMinWidth(720, true);

  return (
    <ProductFrame label={h.triageFrameLabel} bare={false} route="app.acme.com/triage">
      <Box grid gridTemplateColumns={split ? "270px minmax(0, 1fr)" : "minmax(0, 1fr)"} height={430} backgroundColor="var(--kairo-surface-page)">
        <Box borderRightWidth={1} borderStyle="solid" borderRightColor={LINE} backgroundColor="var(--kairo-color-surface)" overflow="hidden">
          <Box display="flex" alignItems="center" gap={8} height={48} paddingHorizontal={14} borderBottomWidth={1} borderStyle="solid" borderBottomColor={LINE}>
            <Text fontSize={14} fontWeight={600}>{h.triageTitle}</Text>
            <Chip size="sm" mono>23</Chip>
            <Box flexGrow={1} />
            <Segmented
              label={h.triageTitle}
              size="sm"
              value="priority"
              onChange={noop}
              items={[
                { value: "priority", label: h.triageByPriority },
                { value: "recent", label: h.triageByRecent },
              ]}
            />
          </Box>
          <Box padding={6} display="flex" flexDirection="column" gap={2}>
            {h.triageQueue.map((item, index) => (
              <TicketRow
                key={item.subject}
                code={`KAI-${String(1247 - index).padStart(4, "0")}`}
                subject={item.subject}
                priority={item.priority}
                escalated={item.escalated}
                age={item.age}
                sender={item.sender}
                selected={index === 0}
                onPress={noop}
                ariaLabel={item.subject}
              />
            ))}
          </Box>
        </Box>
        {withTicket && (
        <Box display="flex" flexDirection="column" minWidth={0}>
          <Box display="flex" alignItems="center" gap={8} height={48} paddingHorizontal={18} borderBottomWidth={1} borderStyle="solid" borderBottomColor={LINE}>
            <Text font="mono" fontSize={11.5} color="var(--kairo-color-faint)">{h.ticketCode}</Text>
            <CategoryChip label={h.ticketCategory} />
            <CategoryChip label="P1" />
          </Box>
          <Box padding={20} display="flex" flexDirection="column" gap={14} overflow="hidden">
            <Text tag="div" display="block" fontSize={17} fontWeight={600} letterSpacing={-0.25} lineHeightRatio={1.25}>{h.ticketSubject}</Text>
            <ThreadMessage variant="initial" avatar={<Avatar name="Marta Pérez" seed="marta" size={28} />} name="Marta Pérez" meta="09:42">
              {h.ticketMessage}
            </ThreadMessage>
            <Box backgroundColor="var(--kairo-color-surface)" borderWidth={1} borderStyle="solid" borderColor={LINE} borderRadius={11} overflow="hidden">
              <Box padding={10}>
                <Callout tone="ai" icon={<Icon name="zap" size={11} color="var(--kairo-color-accent)" />}>{h.proposalTitle}</Callout>
              </Box>
              <Box paddingHorizontal={14}>
                <PropRow label={h.proposalCategory} size="sm">{h.ticketCategory}</PropRow>
                <PropRow label={h.proposalPriority} size="sm">{`${h.proposalPriorityValue} · ${h.proposalPriorityNote}`}</PropRow>
                <PropRow label={h.proposalAction} size="sm" last>{`${h.proposalActionValue} ${h.proposalOrder}`}</PropRow>
              </Box>
              <Box display="flex" justifyContent="flex-end" gap={8} padding={10} backgroundColor="var(--kairo-surface-sunken)">
                <Button size="sm" onPress={noop} keyHint="R">{h.proposalReject}</Button>
                <Button size="sm" variant="primary" onPress={noop}>{h.proposalConfirm}</Button>
              </Box>
            </Box>
          </Box>
        </Box>
        )}
      </Box>
    </ProductFrame>
  );
}

/** A ticket with the customer context and similar cases, on a lilac field with a team note and a draft. */
export function TicketField() {
  const { t } = useTranslation();
  const h = t.home;
  const withContext = useMinWidth(720, true);

  return (
    <ColorField field="lilac" padding={32} paddingBottom={180}>
      <ProductFrame label={h.featuresFrameLabel} bare={false} route="app.acme.com/tickets">
        <Box grid gridTemplateColumns={withContext ? "minmax(0, 1fr) 220px" : "minmax(0, 1fr)"} height={300} backgroundColor="var(--kairo-surface-page)">
          <Box padding={18} paddingHorizontal={20} display="flex" flexDirection="column" gap={12} minWidth={0}>
            <Box display="flex" alignItems="center" gap={8}>
              <Text font="mono" fontSize={11.5} color="var(--kairo-color-faint)">{h.ticketCode}</Text>
              <CategoryChip label={h.ticketCategory} />
              <CategoryChip label="P1" />
            </Box>
            <Text fontSize={16} fontWeight={600} letterSpacing={-0.24}>{h.ticketSubject}</Text>
            <ThreadMessage variant="initial" avatar={<Avatar name="Marta Pérez" seed="marta" size={28} />} name="Marta Pérez" meta="09:42">
              {h.ticketMessageShort}
            </ThreadMessage>
          </Box>
          {withContext && (
          <Box borderLeftWidth={1} borderStyle="solid" borderLeftColor={LINE} backgroundColor="var(--kairo-color-surface)" padding={14} paddingHorizontal={16} display="flex" flexDirection="column" gap={12}>
            <Text font="mono" fontSize={10} color="var(--kairo-color-faint)" textTransform="uppercase" letterSpacing={0.5}>{h.featuresClient}</Text>
            <Box display="flex" alignItems="center" gap={10}>
              <Avatar name="Marta Pérez" seed="marta" size={28} />
              <Box>
                <Text tag="div" display="block" fontWeight={600}>Marta Pérez</Text>
                <Text tag="div" display="block" fontSize={12} color="var(--kairo-color-faint)">{h.featuresClientRole}</Text>
              </Box>
            </Box>
            <SourceList
              stacked
              title={h.featuresSimilar}
              items={h.featuresSimilarList.map((item, index) => ({ id: String(index), kind: "similar" as const, code: item.code, title: item.subject, meta: item.score, metaTone: "ok" as const }))}
            />
          </Box>
          )}
        </Box>
      </ProductFrame>

      <Box position="absolute" left={20} bottom={28} width={250}>
        <NoteCard author={h.featuresNoteAuthor} authorName={h.featuresNoteAuthor} seed="valentina" time="09:50" badge={<Text font="mono" fontSize={9.5}>{h.featuresNoteBadge}</Text>}>
          <Text fontWeight={500}>{h.featuresNoteMention}</Text> {h.featuresNoteText}
        </NoteCard>
      </Box>

      {withContext && (
      <Box position="absolute" right={20} bottom={20} width="min(400px, 56%)">
        <DraftCard
          variant="web"
          badge={h.featuresDraftBadge}
          heading={h.featuresDraftSource}
          meta="0.94"
          body={`${h.featuresDraftGreeting}\n\n${h.featuresDraftBody}`}
          actions={
            <>
              <Button size="sm" variant="ghost" icon={<Icon name="refresh" size={11} />} onPress={noop}>{h.featuresRegenerate}</Button>
              <Button size="sm" icon={<Icon name="pen" size={12} />} onPress={noop}>{h.featuresEdit}</Button>
              <Button size="sm" variant="primary" onPress={noop}>{h.featuresSend}</Button>
            </>
          }
        />
      </Box>
      )}
    </ColorField>
  );
}
