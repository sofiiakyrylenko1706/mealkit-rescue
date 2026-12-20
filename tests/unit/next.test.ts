import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({ supabaseServer: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
const { safeNext } = await import("@/app/login/actions");

describe("login ?next= redirect", () => {
  it.each(["/account", "/admin", "/product/lentil-dal?x=1"])("keeps same-site path %s", async (p) => {
    expect(await safeNext(p)).toBe(p);
  });
  it.each(["https://evil.example", "//evil.example", "/\\evil.example", "", undefined, 42])("rejects %s", async (p) => {
    expect(await safeNext(p)).toBe("/account");
  });
});
