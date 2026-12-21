import { describe, expect, it } from "bun:test";
import { authErrorReason } from "./auth-error";
import { checkPassword } from "./password-rules";
import { desktopTarget } from "./desktop-signin";

describe("authErrorReason", () => {
  it("maps what the callback sends to the page message", () => {
    expect(authErrorReason("oauth_error", "access_denied").reason).toBe("accessDenied");
    expect(authErrorReason("oauth_error", "Email link is invalid or has expired").reason).toBe("linkExpired");
    expect(authErrorReason("duplicate_email", null).reason).toBe("duplicate");
    expect(authErrorReason("session_error", "x")).toEqual({ reason: "unknown", code: "session_error" });
    expect(authErrorReason(null, null).code).toBe("unknown");
  });
});

describe("checkPassword", () => {
  it("needs eight characters, a letter, a number and a matching confirmation", () => {
    expect(checkPassword("abcdefgh", "abcdefgh").ready).toBe(false);
    expect(checkPassword("abcdefg1", "abcdefg2").ready).toBe(false);
    expect(checkPassword("abcdefg1", "abcdefg1")).toMatchObject({ ready: true, score: 3 });
    expect(checkPassword("abcdefghij12", "").score).toBe(4);
    expect(checkPassword("", "").score).toBe(0);
  });
});

describe("desktopTarget", () => {
  const session = { access_token: "a", refresh_token: "b" };
  it("tells the loopback page which language to use", () => {
    expect(desktopTarget(4010, session, "es")).toBe("http://127.0.0.1:4010/auth?access_token=a&refresh_token=b&lang=es");
    expect(desktopTarget(null, session, "es")).toBe("kairo://auth?access_token=a&refresh_token=b");
  });
});
