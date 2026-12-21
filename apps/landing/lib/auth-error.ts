export type AuthErrorReason = "accessDenied" | "linkExpired" | "duplicate" | "unknown";

/** Which message the error page shows, and the code it prints, from what the callback sends. */
export function authErrorReason(type: string | null, description: string | null): { reason: AuthErrorReason; code: string } {
  if (type === "duplicate_email") return { reason: "duplicate", code: type };
  const detail = (description ?? "").toLowerCase();
  if (type === "oauth_error" && /expired|otp/.test(detail)) return { reason: "linkExpired", code: "link_expired" };
  if (type === "oauth_error" && /access.denied/.test(detail)) return { reason: "accessDenied", code: "access_denied" };
  return { reason: "unknown", code: type ?? "unknown" };
}
