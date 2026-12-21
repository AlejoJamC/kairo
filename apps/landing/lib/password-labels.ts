import type { Translations } from "@/lib/i18n/locales/en";

/** The strings of the new password card. */
export function passwordLabels(p: Translations["setPassword"]) {
  return {
    forEmail: p.forEmail,
    password: p.passwordLabel,
    placeholder: p.passwordPlaceholder,
    confirm: p.confirmPasswordLabel,
    submit: p.submit,
    submitting: p.submitting,
    strength: p.strength,
    minLength: p.reqMinLength,
    letterAndNumber: p.reqLetterNumber,
    match: p.reqMatch,
  };
}
