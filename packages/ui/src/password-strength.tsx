import { tokens } from '@kairo/tokens'
import { Icon } from './icon'
import { Box, Text } from './layout'

// Strength of a password as four bars and a mono label, with the list of
// requirements. A met requirement shows a check; a pending one a dot; a failed
// match an x.

type Requirement = {
  label: string
  met: boolean
  /** The requirement is violated (for example the confirmation differs). */
  failed?: boolean
}

type PasswordStrengthProps = {
  /** 0 (nothing typed) to 4. */
  score: 0 | 1 | 2 | 3 | 4
  /** Word for the score: —, weak, fair, good, strong. */
  scoreLabel: string
  requirements: readonly Requirement[]
  /** id of the element listing the requirements, for aria-describedby on the field. */
  id?: string
  /** web: the access pages, with larger requirements. */
  size?: 'app' | 'web'
}

type PasswordCheck = {
  length: boolean;
  letterAndNumber: boolean;
  match: boolean;
  /** 0 (nothing typed) to 4. */
  score: 0 | 1 | 2 | 3 | 4;
  ready: boolean;
};

/** The requirements and strength of a new password and its confirmation. */
function checkPassword(password: string, confirmation: string): PasswordCheck {
  const length = password.length >= 8;
  const letterAndNumber = /[A-Za-z]/.test(password) && /[0-9]/.test(password);
  const match = password.length > 0 && password === confirmation;
  let score: PasswordCheck["score"] = 0;
  if (password.length > 0) score = 1;
  if (length) score = 2;
  if (length && letterAndNumber) score = 3;
  if (length && letterAndNumber && password.length >= 12) score = 4;
  return { length, letterAndNumber, match, score, ready: length && letterAndNumber && match };
}

function barColor(score: number, index: number): string {
  if (index >= score) return tokens['border.strong']
  if (score === 1) return tokens['color.bad']
  if (score === 2) return tokens['color.warn']
  return tokens['color.ok']
}

function PasswordStrength({ score, scoreLabel, requirements, id, size = 'app' }: PasswordStrengthProps) {
  const web = size === 'web'
  return (
    <Box id={id}>
      <Box display="flex" flexDirection="row" alignItems="center" gap={web ? 12 : 8}>
        <Box display="flex" flexDirection="row" gap={4} flexGrow={1} flexShrink={1} flexBasis="0%" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <Box key={i} flexGrow={1} flexShrink={1} flexBasis="0%" height={4} borderRadius={999} backgroundColor={barColor(score, i)} />
          ))}
        </Box>
        <Text font={web ? undefined : 'mono'} fontSize={web ? 13 : 11} minWidth={web ? 64 : undefined} textAlign="right" color={web ? tokens['text.secondary'] : tokens['text.tertiary']}>
          {scoreLabel}
        </Text>
      </Box>
      <Box tag="ul" marginTop={web ? 20 : 10} marginBottom={0} padding={0} listStyle="none" display="flex" flexDirection="column" gap={web ? 8 : 6}>
        {requirements.map((requirement) => (
          <Box tag="li" key={requirement.label} display="flex" alignItems="center" gap={8}>
            {requirement.failed ? (
              <Icon name="x" size={13} color={tokens['color.bad-ink']} />
            ) : requirement.met ? (
              <Icon name="check" size={13} color={tokens['color.ok']} />
            ) : (
              <Box width={13} height={13} display="flex" alignItems="center" justifyContent="center">
                <Box width={5} height={5} borderRadius={999} backgroundColor={tokens['text.tertiary']} />
              </Box>
            )}
            <Text fontSize={web ? 15 : 12.5} color={requirement.failed ? tokens['color.bad-ink'] : requirement.met ? tokens['text.primary'] : tokens['text.tertiary']}>
              {requirement.label}
            </Text>
          </Box>
        ))}
      </Box>
    </Box>
  )
}

export { PasswordStrength, checkPassword }
export type { PasswordStrengthProps, Requirement, PasswordCheck }
