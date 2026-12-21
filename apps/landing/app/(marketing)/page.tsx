"use client";

import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  ClosingButton,
  Highlight,
  Icon,
  KairoCharacter,
  MascotNote,
  PersonaCard,
  Section,
  SectionBenefits,
  SectionDots,
  SectionFeatures,
  SectionHeader,
  SectionResult,
  SectionSteps,
  SectionTiles,
  Text,
  Avatar,
  useFluidSize,
} from "@kairo/ui";
import { useTranslation } from "@/lib/i18n";
import { AppLink } from "@/components/app-link";
import { HeroStage } from "@/components/home/hero-stage";
import { InboxPhone } from "@/components/home/inbox-phone";
import { TicketField, TriageFrame } from "@/components/home/product-frames";
import { useMinWidth } from "@/lib/hooks/useMinWidth";

const FEATURE_MARKERS = ["orange", "yellow", "violet", "blue", "yellow", "ink"] as const;
const TEAM_AVATARS = ["LM", "JR", "AC", "SP"] as const;

/** A title with one highlighted run, as the landing writes every heading. */
function Title({ before, highlight, after, tone }: { before: string; highlight: string; after?: string; tone?: "accent" | "white" | "orange" }) {
  return (
    <>
      {before} <Highlight tone={tone}>{highlight}</Highlight>
      {after ? ` ${after}` : ""}
    </>
  );
}

export default function HomePage() {
  const { t } = useTranslation();
  const router = useRouter();
  const h = t.home;
  const desktop = useMinWidth(980, true);
  const tablet = useMinWidth(720, true);
  const title = useFluidSize(40, 4, 56);
  const big = useFluidSize(56, 8, 112);
  const sectionTitle = useFluidSize(32, 4, 56);
  const goToDemo = () => router.push("/wizard");
  const goToHow = () => document.getElementById("como")?.scrollIntoView({ behavior: "smooth" });
  const columns = (wide: string) => (desktop ? wide : "minmax(0, 1fr)");

  return (
    <>
      {/* Hero */}
      <Section surface="sidebar" flat paddingTop={40} paddingBottom={48}>
        <Box grid gridTemplateColumns={columns("minmax(0, 1.5fr) minmax(0, 1fr)")} gap={56} alignItems="center">
          <Box display="flex" flexDirection="column" alignItems="flex-start" gap={20}>
            <Text tag="h1" display="block" margin={0} fontSize={tablet ? title : 36} fontWeight={600} lineHeightRatio={1} letterSpacing={-(tablet ? title : 36) * 0.042}>
              {h.heroTitleBefore} <Highlight>{h.heroTitleHighlight}</Highlight> {h.heroTitleAfter}
            </Text>
            <Text tag="p" display="block" margin={0} maxWidth={560} fontSize={20} lineHeightRatio={1.5}>{h.heroLead}</Text>
            <Text tag="p" display="block" margin={0} fontSize={20} fontWeight={600} lineHeightRatio={1.4} letterSpacing={-0.24}>{h.heroTagline}</Text>
            <Box display="flex" flexDirection={tablet ? "row" : "column"} flexWrap="wrap" alignItems={tablet ? "center" : "stretch"} alignSelf={tablet ? undefined : "stretch"} gap={10}>
              <Button variant="primary" size="webLg" iconEnd={<Icon name="arrow" size={14} color="var(--kairo-color-on-accent)" />} onPress={goToDemo}>
                {h.heroCta}
              </Button>
              <Button variant="white" size="webLg" onPress={goToHow}>{h.heroCtaSecondary}</Button>
            </Box>
          </Box>
          <HeroStage />
        </Box>
      </Section>

      {/* Channels */}
      <Section surface="sidebar" flat paddingTop={8} paddingBottom={40}>
        <Box display="flex" flexDirection={desktop ? "row" : "column"} flexWrap="wrap" alignItems={desktop ? "center" : "stretch"} justifyContent="space-between" gap={16}>
          <Text tag="p" display="block" margin={0} flexGrow={desktop ? 1 : 0} flexBasis={desktop ? 420 : "auto"} fontSize={17} lineHeightRatio={1.5}>{h.channelsLead}</Text>
          <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexWrap="wrap" gap={8}>
            {[
              { name: h.channelEmail, state: h.channelAvailable, dot: "var(--kairo-color-ok)", ink: "var(--kairo-color-ok-ink)" },
              { name: h.channelWhatsApp, state: h.channelSoon, dot: "var(--kairo-color-line-strong)", ink: "var(--kairo-color-muted)" },
            ].map((channel) => (
              <Box tag="li" key={channel.name} display="flex" alignItems="center" gap={8} height={32} paddingHorizontal={14} borderRadius={999} backgroundColor="var(--kairo-surface-page)" fontSize={15}>
                <Box aria-hidden width={8} height={8} circle backgroundColor={channel.dot} />
                <Text>{channel.name} · <Text color={channel.ink}>{channel.state}</Text></Text>
              </Box>
            ))}
          </Box>
        </Box>
      </Section>

      {/* The problem */}
      <Section id="problema" flat>
        <Box display="flex" flexDirection="column" gap={32}>
          <SectionHeader title={<Title before={h.problemTitleBefore} highlight={h.problemTitleHighlight} />} body={h.problemBody} />
          <Box grid gridTemplateColumns={columns("minmax(0, 0.8fr) minmax(0, 1.2fr)")} gap={48} alignItems="center">
            <InboxPhone />
            <Box display="flex" flexDirection="column" gap={20}>
              <Text tag="h3" display="block" margin={0} fontSize={20} fontWeight={600} letterSpacing={-0.24} lineHeightRatio={1.3}>{h.problemQuestion}</Text>
              <SectionDots items={h.problemList} />
            </Box>
          </Box>
          <SectionResult lead={h.resultLead}>{h.problemResult}</SectionResult>
        </Box>
      </Section>

      {/* Meet Kairo */}
      <Section id="producto" surface="orange" flat>
        <Box grid gridTemplateColumns={columns("minmax(0, 0.9fr) minmax(0, 1.1fr)")} gap={56} alignItems="center">
          <Box display="flex" flexDirection="column" gap={22}>
            <Text tag="h2" display="block" margin={0} fontSize={tablet ? big : 48} fontWeight={600} lineHeightRatio={0.95} letterSpacing={-(tablet ? big : 48) * 0.05}>{h.productTitle}</Text>
            <Text tag="p" display="block" margin={0} maxWidth={520} fontSize={24} fontWeight={600} lineHeightRatio={1.25} letterSpacing={-0.43}>{h.productSubtitle}</Text>
            <Text tag="p" display="block" margin={0} maxWidth={540} fontSize={17} lineHeightRatio={1.6}>{h.productBody}</Text>
            <Text tag="h3" display="block" margin={0} marginTop={8} fontSize={20} fontWeight={600} letterSpacing={-0.2}>{h.productListTitle}</Text>
            <Box tag="ul" margin={0} padding={0} listStyle="none" display="flex" flexDirection="column" gap={10}>
              {h.productList.map((item) => (
                <Text key={item} tag="li" display="block" fontSize={17} fontWeight={600} lineHeightRatio={1.4}>{item}</Text>
              ))}
            </Box>
          </Box>
          <Box display="flex" flexDirection="column" gap={24} minWidth={0}>
            <TriageFrame />
            <MascotNote lead={h.productNoteLead}>{h.productNote}</MascotNote>
          </Box>
        </Box>
      </Section>

      {/* How it works */}
      <Section id="como" surface="sidebar" flat>
        <Box display="flex" flexDirection="column" gap={28}>
          <SectionHeader title={<Title before={h.howTitleBefore} highlight={h.howTitleHighlight} />} />
          <SectionSteps
            items={h.howSteps.map((step) => ({ title: step.title, text: step.text }))}
          />
          <SectionResult lead={h.resultLead} mascot maxWidth={1000}>{h.howResult}</SectionResult>
        </Box>
      </Section>

      {/* Features */}
      <Section id="funciones" flat>
        <Box display="flex" flexDirection="column" gap={28}>
          <SectionHeader title={<Title before={h.featuresTitleBefore} highlight={h.featuresTitleHighlight} />} />
          <Box grid gridTemplateColumns={columns("minmax(0, 1.45fr) minmax(0, 1fr)")} gap={48} alignItems="center">
            <TicketField />
            <SectionFeatures items={h.features.map((item, index) => ({ ...item, marker: FEATURE_MARKERS[index] }))} />
          </Box>
        </Box>
      </Section>

      {/* Benefits */}
      <Section id="beneficios" surface="violet" flat>
        <SectionHeader
          ink="var(--kairo-color-on-accent)"
          title={<Title before={h.benefitsTitleBefore} highlight={h.benefitsTitleHighlight} after={h.benefitsTitleAfter} tone="orange" />}
          body={h.benefitsBody}
        />
        <Box marginTop={16}>
          <SectionBenefits inverse items={h.benefits} />
        </Box>
      </Section>

      {/* Who it is for */}
      <Section id="para-quien" flat>
        <SectionHeader title={<Title before={h.audienceTitleBefore} highlight={h.audienceTitleHighlight} />} body={h.audienceBody} />
        <Box grid gridTemplateColumns={columns("repeat(2, minmax(0, 1fr))")} gap={16} marginBottom={28}>
          {h.personas.map((persona, index) => (
            <PersonaCard key={persona.title} title={persona.title} items={persona.items} inverted={index === 1} />
          ))}
        </Box>
        <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.6}>
          {h.audienceChannels}{" "}
          {h.audienceAddresses.map((address, index) => (
            <Text key={address} fontWeight={600}>{address}{index < h.audienceAddresses.length - 1 ? ", " : " "}</Text>
          ))}
          <Text color="var(--kairo-color-muted)">{h.audienceExamples}</Text>
        </Text>
      </Section>

      {/* Rollout */}
      <Section id="implementacion" surface="sidebar" flat>
        <Box display="flex" flexDirection="column" gap={32}>
          <SectionHeader title={<Title before={h.rolloutTitleBefore} highlight={h.rolloutTitleHighlight} after={h.rolloutTitleAfter} />} body={h.rolloutBody} />
          <Text tag="h3" display="block" margin={0} fontSize={20} fontWeight={600} letterSpacing={-0.24}>{h.rolloutQuestion}</Text>
          <SectionTiles items={h.rolloutTiles.map((tile) => ({ ...tile, tone: tile.tone as "blue" | "violet" | "white" }))} />
          <Box grid gridTemplateColumns={columns("minmax(0, 1fr) minmax(0, 1.15fr)")} columnGap={56} rowGap={32} alignItems="center">
            <Box display="flex" flexDirection="column" gap={12}>
              <Text tag="h3" display="block" margin={0} fontSize={24} fontWeight={600} lineHeightRatio={1.25} letterSpacing={-0.43}>{h.growthTitle}</Text>
              <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.6}>{h.growthBody}</Text>
            </Box>
            <Box role="img" aria-label={h.growthLabel} display="flex" flexWrap="wrap" alignItems="center" justifyContent="space-around" gap={24} paddingVertical={40} paddingHorizontal={32} borderRadius={28} backgroundColor="var(--kairo-surface-hover)">
              <Box display="flex" flexDirection="column" alignItems="center" gap={14}>
                <Avatar name="LM" seed="LM" size={60} />
                <Text fontSize={17} fontWeight={600}>{h.growthOne}</Text>
              </Box>
              <Box aria-hidden display="inline-flex" alignItems="center" justifyContent="center" width={46} height={46} circle backgroundColor="var(--kairo-color-text)">
                <Icon name="arrow" size={16} color="var(--kairo-surface-page)" />
              </Box>
              <Box display="flex" flexDirection="column" alignItems="center" gap={14}>
                <Box display="flex">
                  {TEAM_AVATARS.map((initials, index) => (
                    <Box key={initials} marginLeft={index === 0 ? 0 : -12} borderRadius={999} borderWidth={3} borderStyle="solid" borderColor="var(--kairo-surface-hover)">
                      <Avatar name={initials} seed={initials} size={60} />
                    </Box>
                  ))}
                </Box>
                <Text fontSize={17} fontWeight={600}>{h.growthTeam}</Text>
              </Box>
            </Box>
          </Box>
        </Box>
      </Section>

      {/* Security */}
      <Section id="seguridad" flat>
        <Box grid gridTemplateColumns={columns("minmax(0, 1.15fr) minmax(0, 1fr)")} gap={56}>
          <Box display="flex" flexDirection="column" gap={18}>
            <Text tag="h2" display="block" margin={0} fontSize={tablet ? sectionTitle : 29} fontWeight={600} lineHeightRatio={tablet ? 1.05 : 1.08} letterSpacing={-(tablet ? sectionTitle : 29) * 0.034}>{h.securityTitle}</Text>
            <Text tag="p" display="block" margin={0} fontSize={17} lineHeightRatio={1.6}>{h.securityBody}</Text>
            <AppLink href="/privacy" fontSize={17} color="var(--kairo-color-accent-ink)">{h.securityLink}</AppLink>
          </Box>
          <Box tag="ul" margin={0} padding={0} paddingTop={12} listStyle="none" grid gridTemplateColumns={tablet ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)"} columnGap={40} rowGap={32} alignContent="start">
            {h.security.map((item) => (
              <Box tag="li" key={item.title} display="flex" flexDirection="column" gap={6}>
                <Text fontSize={20} fontWeight={600} lineHeightRatio={1.25} letterSpacing={-0.24}>{item.title}</Text>
                <Text fontSize={17} lineHeightRatio={1.55}>{item.text}</Text>
              </Box>
            ))}
          </Box>
        </Box>
      </Section>

      {/* Closing */}
      <Section id="contacto" surface="blue" flat>
        <Box grid gridTemplateColumns={columns("minmax(0, 1.8fr) minmax(0, 1fr)")} gap={48} alignItems="center">
          <Box display="flex" flexDirection="column" alignItems="flex-start" gap={18}>
            <Text tag="h2" display="block" margin={0} fontSize={tablet ? title : 34} fontWeight={600} lineHeightRatio={1} letterSpacing={-(tablet ? title : 34) * 0.042}>
              <Title before={h.ctaTitleBefore} highlight={h.ctaTitleHighlight} tone="white" />
            </Text>
            <Text tag="p" display="block" margin={0} maxWidth={600} fontSize={20} lineHeightRatio={1.5}>{h.ctaLead}</Text>
            <Text tag="p" display="block" margin={0} fontSize={17} fontWeight={600}>{h.ctaSentence}</Text>
            <Box display="flex" flexDirection={tablet ? "row" : "column"} flexWrap="wrap" alignItems={tablet ? "center" : "stretch"} alignSelf={tablet ? undefined : "stretch"} gap={tablet ? 24 : 16}>
              <ClosingButton onPress={goToDemo}>{h.ctaButton}</ClosingButton>
              <Text maxWidth={340} fontSize={15} lineHeightRatio={1.5}>{h.ctaNote}</Text>
            </Box>
          </Box>
          {desktop && (
            <Box display="flex" justifyContent="center">
              <KairoCharacter size={400} />
            </Box>
          )}
        </Box>
      </Section>
    </>
  );
}
