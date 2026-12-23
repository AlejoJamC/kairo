import { useAuth } from "@kairo/client-core/auth";

/** The name the account button shows; the sign-in address while the profile is not there. */
export function useAccountName(): { name: string; email: string | null } {
  const { profile, user } = useAuth();
  const email = profile?.email ?? user?.email ?? null;
  return { name: profile?.company_name ?? profile?.name ?? email ?? "Kairo", email };
}
