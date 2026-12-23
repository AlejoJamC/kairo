import { afterAll, beforeAll, beforeEach, describe, expect, it, mock } from "bun:test";
import { CONSENT_COOKIE, consentPath, readConsentCookie } from "../../../lib/mailbox-consent";

// Both routes run for real; only the network is simulated.
const ENV = {
  NEXT_PUBLIC_SUPABASE_URL: "https://acme.com",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "test-key",
  NEXT_PUBLIC_APP_URL: "http://127.0.0.1:3000",
  SUPABASE_SECRET_KEY: "test-service-key",
  SKIP_ENV_VALIDATION: "1",
};
const previous = Object.fromEntries(Object.keys(ENV).map((key) => [key, process.env[key]]));
const originalFetch = globalThis.fetch;

// Module mocks outlive their file, so another one may have left a partial env: this one reads process.env.
mock.module("@/env", () => ({
  env: new Proxy({}, { get: (_target, key) => process.env[String(key)] }),
}));

let member = false;
let storedRefreshToken: string | null = null;
let calls: string[] = [];

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const jwt = ["{\"alg\":\"HS256\"}", JSON.stringify({ sub: "user-1", exp: Math.floor(Date.now() / 1000) + 3600 }), "signature"]
  .map((part) => Buffer.from(part).toString("base64url")).join(".");

const network = (async (input: RequestInfo | URL, init?: RequestInit) => {
  const request = input instanceof Request ? input : new Request(input, init);
  const { pathname } = new URL(request.url);
  calls.push(`${request.method} ${pathname}`);
  if (pathname === "/auth/v1/token") {
    return json({
      access_token: jwt, refresh_token: "session-refresh", token_type: "bearer", expires_in: 3600,
      provider_token: "google-access",
      user: { id: "user-1", email: "support@acme.com", aud: "authenticated", app_metadata: {}, user_metadata: {} },
    });
  }
  if (pathname === "/rest/v1/account_members") return json(member ? [{ account_id: "account-1", role: "owner" }] : []);
  if (pathname === "/rest/v1/rpc/provision_account_for_user") return json("account-1");
  if (pathname === "/rest/v1/oauth_credentials" && request.method === "POST") return json({ id: "credential-1", refresh_token_enc: storedRefreshToken }, 201);
  if (request.method === "GET") return json([]);
  return json({}, 201);
}) as typeof fetch;

beforeAll(() => {
  Object.assign(process.env, ENV);
});
beforeEach(() => {
  member = false;
  storedRefreshToken = null;
  calls = [];
  globalThis.fetch = network;
});
afterAll(() => {
  globalThis.fetch = originalFetch;
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

async function signIn(query = "") {
  const { GET } = await import("../../bff/auth/google/route");
  return GET(new Request(`http://127.0.0.1:3000/bff/auth/google${query}`, { headers: { host: "127.0.0.1:3000" } }));
}

/** Comes back from Google, carrying the cookies of a sign-in, as the browser does, and any extra one. */
async function comeBack(cookie = "") {
  const started = await signIn();
  const carried = started.cookies.getAll().filter((entry) => entry.value)
    .map((entry) => `${entry.name}=${encodeURIComponent(entry.value)}`);
  const { GET } = await import("./route");
  return GET(new Request("http://127.0.0.1:3000/auth/callback?code=test-code", {
    headers: { cookie: [...carried, cookie].filter(Boolean).join("; ") },
  }));
}

const destination = (response: Response) => {
  const url = new URL(response.headers.get("location")!);
  return `${url.pathname}${url.search}`;
};

describe("Google consent", () => {
  it("is not forced on an ordinary sign-in, and is when asked for", async () => {
    const ordinary = new URL((await signIn()).headers.get("location")!);
    expect(ordinary.searchParams.get("prompt")).toBeNull();
    expect(ordinary.searchParams.get("access_type")).toBe("offline");
    const asked = new URL((await signIn("?consent=1")).headers.get("location")!);
    expect(asked.searchParams.get("prompt")).toBe("consent");
  });

  it("clears an abandoned marker on an ordinary sign-in only", async () => {
    expect((await signIn()).cookies.get(CONSENT_COOKIE)?.value).toBe("");
    expect((await signIn("?consent=1")).cookies.get(CONSENT_COOKIE)).toBeUndefined();
  });

  it("repeats the sign-in when a new account has no refresh token stored", async () => {
    const response = await comeBack();
    expect(destination(response)).toBe("/bff/auth/google?consent=1");
    expect(response.cookies.get(CONSENT_COOKIE)?.value).toBe("new");
    expect(calls).not.toContain("POST /rest/v1/support_channels");
  });

  it("repeats it for a returning member whose mailbox lost the token", async () => {
    member = true;
    const response = await comeBack();
    expect(destination(response)).toBe("/bff/auth/google?consent=1");
    expect(response.cookies.get(CONSENT_COOKIE)?.value).toBe("returning");
  });

  it("goes straight through when a refresh token is stored", async () => {
    member = true;
    storedRefreshToken = "stored";
    expect(destination(await comeBack())).toBe("/auth/handoff");
    expect(calls).toContain("POST /rest/v1/support_channels");
  });

  it("sends a new account to the wizard after the consent screen", async () => {
    member = true;
    storedRefreshToken = "stored";
    const response = await comeBack(`${CONSENT_COOKIE}=new`);
    expect(destination(response)).toBe("/wizard/complete");
    expect(response.cookies.get(CONSENT_COOKIE)?.value).toBe("");
  });

  it("asks only once, even if Google still sends no refresh token", async () => {
    member = true;
    expect(destination(await comeBack(`${CONSENT_COOKIE}=returning`))).toBe("/auth/handoff");
  });

  it("keeps the desktop destination and reads only known markers", () => {
    expect(consentPath(true, 1234)).toBe("/bff/auth/google?consent=1&desktop=1&port=1234");
    expect(consentPath(false, 1234)).toBe("/bff/auth/google?consent=1");
    expect(readConsentCookie(`a=b; ${CONSENT_COOKIE}=new`)).toBe("new");
    expect(readConsentCookie(`${CONSENT_COOKIE}=other`)).toBeNull();
    expect(readConsentCookie(null)).toBeNull();
  });
});
