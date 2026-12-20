// Runs audit/probe.mjs against the Supabase project in .env.local / CI secrets.
// The probe tries seven attacks with the public anon key and undoes anything that gets through.
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

const configured = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

describe.skipIf(!configured)("database access rules", () => {
  it("blocks all seven attacks from the checkup", () => {
    let out = "";
    try {
      out = execFileSync(process.execPath, ["audit/probe.mjs"], { encoding: "utf8", env: process.env });
    } catch (e) {
      out = (e as { stdout?: string }).stdout ?? String(e);
    }
    expect(out).toContain("7 of 7 attacks blocked");
    expect(out).not.toContain("FAIL");
  });
});
