import { afterAll, describe, expect, it } from "bun:test";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { localSupabaseTarget } from "../test-support/local-supabase.js";

// The prefix a new account starts with is derived in the database when the account is
// provisioned. These cases run only against the local stack, on explicit opt-in:
// RUN_SUPABASE_INTEGRATION=1 with SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY pointing at it.

const target = localSupabaseTarget();
const describeLocal = target ? describe : describe.skip;
const admin = target ? createClient(target.url, target.serviceRoleKey, { auth: { persistSession: false } }) : (null as never);

async function derive(name: string | null): Promise<string> {
  const { data, error } = await admin.rpc("derive_ticket_prefix", { p_name: name });
  if (error) throw new Error(error.message);
  return data as string;
}

describeLocal("derive_ticket_prefix", () => {
  it("keeps a first word of exactly five letters whole", async () => {
    expect(await derive("Zetas")).toBe("ZETAS");
    expect(await derive("Zetas Lab")).toBe("ZETAS");
    expect(await derive("Lumen Works")).toBe("LUMEN");
  });

  it("takes the first three letters of any other first word", async () => {
    expect(await derive("Acme Corp")).toBe("ACM");
    expect(await derive("Brightway Labs")).toBe("BRI");
    expect(await derive("Lola")).toBe("LOL");
  });

  it("keeps a short word as it is", async () => {
    expect(await derive("Ab")).toBe("AB");
  });

  it("reads letters only, in upper case, with Spanish accents folded", async () => {
    expect(await derive("  zeta  ")).toBe("ZET");
    expect(await derive("Él Ñandú SA")).toBe("EL");
    expect(await derive("Ñandú")).toBe("NANDU");
    expect(await derive("3M Company")).toBe("M");
  });

  it("is empty when there is no name or no letter to use", async () => {
    expect(await derive("")).toBe("");
    expect(await derive("123")).toBe("");
    expect(await derive(null)).toBe("");
  });
});

describeLocal("accounts.ticket_prefix", () => {
  const slugs: string[] = [];

  async function write(prefix: string) {
    const { data: plan } = await admin.from("plans").select("id").limit(1).single();
    const slug = `prefix-check-${randomUUID().slice(0, 8)}`;
    slugs.push(slug);
    return admin.from("accounts").insert({ name: "Prefix check", slug, plan_id: plan!.id, ticket_prefix: prefix });
  }

  afterAll(async () => {
    for (const slug of slugs) await admin.from("accounts").delete().eq("slug", slug);
  });

  it("accepts up to five letters in either case, and none", async () => {
    for (const prefix of ["", "a", "ACM", "aBcDe"]) expect((await write(prefix)).error).toBeNull();
  });

  it("rejects whatever writes it when it holds anything else", async () => {
    for (const prefix of ["a b", "AB1", "ab-c", "[AB]", "Ñandú", "ABCDEF"]) {
      const { error } = await write(prefix);
      expect(error?.code).toBe("23514");
    }
  });
});

