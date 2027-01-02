import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ColorField } from './section'
import { ConfidenceRing } from './confidence-ring'
import { Icon } from './icon'
import { KairoCharacter } from './kairo-character'
import { Box, Text } from './layout'
import { useMinWidth } from './lib/use-min-width'
import { PriorityGlyph } from './priority-glyph'
import { SentimentFace } from './sentiment-face'

type HeroStageProps = {
  /** Similar cases, best match first. */
  similar: readonly { code: string; score: string; subject: string }[]
  signalsLabel: string
  signals: { priority: string; confidence: string; mood: string; moodValue: string; sla: string; slaValue: string; escalation: string; escalationValue: string }
}

const LIMBS_ASPECT = 616 / 556;
const SURFACE = "var(--kairo-color-surface)";
const LINE = "var(--kairo-color-line)";

/** The hero stage, in four layers from back to front: the blue field, the similar-cases card, the character and the ticket-signals card. */
function HeroStage({ similar, signalsLabel, signals }: HeroStageProps) {
  const wide = useMinWidth(720, true);
  const offset = wide ? -28 : 8;
  const stage = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(454);

  // The character is 66% of the stage wide, at most 420px; its height follows the artwork.
  useEffect(() => {
    const node = stage.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // The cards are drawn for a 432px stage; on a narrower one they shrink with it so they never cover the character.
  const scale = wide ? Math.min(1, width / 432) : 1;
  const characterHeight = Math.round(Math.min(420, width * 0.66) / LIMBS_ASPECT);

  return (
    <Box position="relative" minHeight={520} ref={stage}>
      <ColorField field="blue" minHeight={520} />

      <Box
        position="absolute"
        top={-28}
        left={offset}
        width={296}
        transform={`scale(${scale})`}
        transformOrigin="top left"
        padding={8}
        display="flex"
        flexDirection="column"
        gap={6}
        borderRadius={12}
        backgroundColor={SURFACE}
        borderWidth={1}
        borderStyle="solid"
        borderColor={LINE}
        boxShadow="var(--kairo-shadow-pop)"
      >
        {similar.map((item, index) => (
          <Box key={item.code} display="flex" flexDirection="column" gap={3} paddingVertical={10} paddingHorizontal={12} borderRadius={9} borderWidth={1} borderStyle="solid" borderColor={LINE} backgroundColor="var(--kairo-surface-page)">
            <Box display="flex" justifyContent="space-between">
              <Text font="mono" fontSize={11} color="var(--kairo-color-faint)">{item.code}</Text>
              <Text font="mono" fontSize={11} color={index < 2 ? "var(--kairo-color-ok-ink)" : "var(--kairo-color-muted)"}>{item.score}</Text>
            </Box>
            <Text fontSize={13} fontWeight={500}>{item.subject}</Text>
          </Box>
        ))}
      </Box>

      <Box aria-hidden position="absolute" top={0} right={0} bottom={0} left={0} display="flex" alignItems="center" justifyContent="center" pointerEvents="none">
        <KairoCharacter limbs size={characterHeight} />
      </Box>

      <Box
        tag="ul"
        aria-label={signalsLabel}
        position="absolute"
        bottom={-28}
        right={offset}
        width={300}
        transform={`scale(${scale})`}
        transformOrigin="bottom right"
        margin={0}
        paddingVertical={6}
        paddingHorizontal={16}
        listStyle="none"
        borderRadius={12}
        backgroundColor={SURFACE}
        borderWidth={1}
        borderStyle="solid"
        borderColor={LINE}
        boxShadow="var(--kairo-shadow-pop)"
      >
        <Signal icon={<PriorityGlyph priority="P1" label={false} />} label={signals.priority} value="P1" />
        <Signal icon={<ConfidenceRing value={0.94} label={signals.confidence} />} label={signals.confidence} value="0.94" />
        <Signal icon={<SentimentFace sentiment="frustrated" label={`${signals.mood}: ${signals.moodValue}`} />} label={signals.mood} value={signals.moodValue} />
        <Signal icon={<Icon name="clock" size={14} color="var(--kairo-color-bad-ink)" />} label={signals.sla} value={signals.slaValue} />
        <Signal icon={<Icon name="escalate" size={13} />} label={signals.escalation} value={signals.escalationValue} last />
      </Box>
    </Box>
  );
}

function Signal({ icon, label, value, last }: { icon: ReactNode; label: string; value: string; last?: boolean }) {
  return (
    <Box tag="li" display="flex" alignItems="center" gap={10} minHeight={38} fontSize={13} borderBottomWidth={last ? 0 : 1} borderStyle="solid" borderBottomColor={LINE}>
      {icon}
      <Text flexGrow={1}>{label}</Text>
      <Text font="mono" fontSize={11.5} color="var(--kairo-color-faint)">{value}</Text>
    </Box>
  );
}

export { HeroStage }
