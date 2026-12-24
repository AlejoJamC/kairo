import { createBufferedRouteClient } from "../../../../lib/supabase/server";
import { NextResponse } from "next/server";
import { env } from "../../../../env";
import { DESKTOP_COOKIE, callbackPath, desktopCookieValue, parsePort } from "../../../../lib/desktop-signin";
import { CONSENT_COOKIE, CONSENT_PARAM } from "../../../../lib/mailbox-consent";

export async function GET(request: Request) {
  // The desktop app starts the sign-in with ?desktop=1 so it ends in a kairo:// link.
  const requestUrl = new URL(request.url);
  const canonicalUrl = new URL(env.NEXT_PUBLIC_APP_URL);
  // request.url reports the dev server's bind hostname, so the browser's host is read from the header.
  if (request.headers.get("host") !== canonicalUrl.host) {
    canonicalUrl.pathname = requestUrl.pathname;
    canonicalUrl.search = requestUrl.search;
    return NextResponse.redirect(canonicalUrl);
  }
  const params = requestUrl.searchParams;
  const desktop = params.get("desktop") === "1";
  const port = parsePort(params.get("port"));
  const consent = params.get(CONSENT_PARAM) === "1";
  try {
    const { client: supabase, attach } = createBufferedRouteClient(request);

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        // KAI-114: gmail.send is the minimum scope that unlocks outbound replies
        // (ADR-023 §2 — gmail.modify rejected as over-broad).
        scopes: "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send",
        redirectTo: `${env.NEXT_PUBLIC_APP_URL}${callbackPath(desktop, port)}`,
        queryParams: {
          // Offline access yields a refresh token only along with the consent screen, which
          // Google shows the first time; the callback asks for it again when none is stored.
          access_type: "offline",
          ...(consent ? { prompt: "consent" } : {}),
        },
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    const response = NextResponse.redirect(data.url);
    // A marker left by an abandoned consent must not silence the next one.
    if (!consent) response.cookies.set(CONSENT_COOKIE, "", { maxAge: 0, path: "/" });
    const locale = params.get("locale");
    if (locale === "en" || locale === "es") {
      response.cookies.set("kairo-language", locale, {
        path: "/", sameSite: "lax", maxAge: 31536000, secure: canonicalUrl.protocol === "https:",
      });
    }
    if (desktop) {
      // Remembered in the browser too, in case the redirect URL loses its query on the way back.
      response.cookies.set(DESKTOP_COOKIE, desktopCookieValue(port), { httpOnly: true, sameSite: "lax", maxAge: 600, path: "/" });
    }
    return attach(response);
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
