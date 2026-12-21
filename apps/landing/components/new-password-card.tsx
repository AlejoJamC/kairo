'use client';

import { useState } from 'react';
import { AuthCard, Box, Field, FieldInput, PasswordStrength, Text } from '@kairo/ui';
import { useTranslation } from '@/lib/i18n';
import { checkPassword } from '@/lib/password-rules';

/** The "create / choose a password" card, shared by the password page and the invitation. */
export function NewPasswordCard({ title, email, error, loading, onSubmit, footer }: {
  title: string;
  email: string;
  error?: string;
  loading: boolean;
  onSubmit: (password: string) => void;
  footer?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const p = t.setPassword;
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const check = checkPassword(password, confirmation);
  const requirement = (met: boolean, label: string) => ({ met, label });

  return (
    <AuthCard
      sheet
      title={title}
      subtitle={
        <>
          {p.forEmail}{' '}
          <Text fontSize={15} fontWeight={600} color="var(--kairo-color-text)">
            {email}
          </Text>
        </>
      }
      error={error}
      submitLabel={p.submit}
      loading={loading}
      loadingLabel={p.submitting}
      submitDisabled={!check.ready}
      onSubmit={() => onSubmit(password)}
      footer={footer}
    >
      <Box display="flex" flexDirection="column" gap={12}>
        <Field label={p.passwordLabel} size="webLg">
          <FieldInput secureTextEntry value={password} onChangeText={setPassword} placeholder={p.passwordPlaceholder} autoComplete="new-password" readOnly={loading} />
        </Field>
        <PasswordStrength
          size="web"
          score={check.score}
          scoreLabel={p.strength[check.score]!}
          requirements={[
            requirement(check.length, p.reqMinLength),
            requirement(check.letterAndNumber, p.reqLetterNumber),
            requirement(check.match, p.reqMatch),
          ]}
        />
      </Box>
      <Field label={p.confirmPasswordLabel} size="webLg">
        <FieldInput secureTextEntry value={confirmation} onChangeText={setConfirmation} autoComplete="new-password" readOnly={loading} />
      </Field>
    </AuthCard>
  );
}
