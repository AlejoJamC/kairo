import { createServerClient } from "@supabase/auth-helpers-nextjs";
import { createClient as createBaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { env } from "../../env";

/**
 * Authenticates a request by checking the Authorization: Bearer header first,
 * then falling back to cookie-based auth. This supports the dashboard (which stores
 * the Supabase session in localStorage and sends it as a Bearer token) as well
 * as server-rendered pages (which use cookies).
 */
export async function getUserFromRequest(
  request: Request,
  supabase: SupabaseClient<Database>
) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : null;
  if (token) {
    return supabase.auth.getUser(token);
  }
  return supabase.auth.getUser();
}

/**
 * Creates a Supabase client whose queries run under the caller's identity.
 *
 * Priority:
 *  1. Authorization: Bearer <jwt> header (dashboard SPA — session in localStorage)
 *  2. Cookie-based session (Next.js server components / SSR flows)
 *
 * Using a plain supabase-js client with the JWT in `global.headers` ensures
 * PostgREST receives the token in every query, so RLS `auth.uid()` resolves
 * to the correct user instead of NULL.
 */
export async function createClientForRequest(request: Request) {
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (token) {
    return createBaseClient<Database>(
      env.NEXT_PUBLIC_SUPABASE_URL,
      env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
      {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: { persistSession: false },
      }
    );
  }

  return createClient();
}

/**
 * Service-role admin client — bypasses RLS.
 * Use ONLY in server-side route handlers where elevated privileges are required
 * (e.g., deleting a duplicate auth.user in the OAuth callback).
 * Never call this from a client component or expose the result to the client.
 */
export function createAdminClient() {
  return createBaseClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

export function createBufferedRouteClient(request: Request) {
  const requestCookies = new Map<string, string>();
  for (const pair of (request.headers.get("cookie") ?? "").split(/;\s*/)) {
    const separator = pair.indexOf("=");
    if (separator < 0) continue;
    requestCookies.set(pair.slice(0, separator), decodeURIComponent(pair.slice(separator + 1)));
  }
  const pending: Array<{ name: string; value: string; options: Parameters<typeof NextResponse.prototype.cookies.set>[2] }> = [];
  const client = createServerClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => Array.from(requestCookies, ([name, value]) => ({ name, value })),
      setAll: (items) => {
        for (const item of items) {
          requestCookies.set(item.name, item.value);
          pending.push(item);
        }
      },
    },
  });
  return {
    client,
    attach(response: NextResponse): NextResponse {
      for (const item of pending) response.cookies.set(item.name, item.value, item.options);
      return response;
    },
  };
}

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // setAll can fail in Server Components — safe to ignore
          }
        },
      },
    }
  );
}
