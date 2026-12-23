/**
 * Google sends a refresh token only with its consent screen. A sign-in that ends
 * with none stored for the mailbox is repeated once, asking for that screen.
 */
export const CONSENT_PARAM = "consent";

/** Set while the repeated sign-in runs; it keeps whether the account is new. */
export const CONSENT_COOKIE = "kairo_consent";

export type ConsentOrigin = "new" | "returning";

export function readConsentCookie(header: string | null | undefined): ConsentOrigin | null {
  const value = header?.split(";").map((part) => part.trim())
    .find((part) => part.startsWith(`${CONSENT_COOKIE}=`))?.slice(CONSENT_COOKIE.length + 1);
  return value === "new" || value === "returning" ? value : null;
}

/** Address that repeats the sign-in with the consent screen, keeping the desktop destination. */
export function consentPath(desktop: boolean, port: number | null): string {
  const params = new URLSearchParams({ [CONSENT_PARAM]: "1" });
  if (desktop) params.set("desktop", "1");
  if (desktop && port !== null) params.set("port", String(port));
  return `/bff/auth/google?${params.toString()}`;
}
