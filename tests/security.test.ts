import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimit } from "../src/lib/security/rateLimit";
import { getSupabaseConfig } from "../src/lib/supabase/config";

describe("Security, Rate Limit & Config Guard Suite", () => {
  it("1. Enforces sliding window rate limit and resets after window expires", () => {
    const t0 = 1_700_000_000_000;
    const key = "test-bucket-alpha";

    const first = checkRateLimit(key, 3, 60_000, t0);
    const second = checkRateLimit(key, 3, 60_000, t0 + 1000);
    const third = checkRateLimit(key, 3, 60_000, t0 + 2000);
    const fourth = checkRateLimit(key, 3, 60_000, t0 + 3000);

    assert.equal(first.allowed, true);
    assert.equal(first.remaining, 2);
    assert.equal(second.allowed, true);
    assert.equal(third.allowed, true);
    assert.equal(third.remaining, 0);
    assert.equal(fourth.allowed, false);
    assert.ok(fourth.retryAfterSeconds >= 57);

    const reset = checkRateLimit(key, 3, 60_000, t0 + 61_000);
    assert.equal(reset.allowed, true);
    assert.equal(reset.remaining, 2);
  });

  it("2. Allows https Supabase URLs and localhost http, rejects insecure remote http URLs", () => {
    const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const prevKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    try {
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_test_key";

      process.env.NEXT_PUBLIC_SUPABASE_URL = "https://demo.supabase.co";
      assert.equal(getSupabaseConfig().isConfigured, true);

      process.env.NEXT_PUBLIC_SUPABASE_URL = "http://localhost:54321";
      assert.equal(getSupabaseConfig().isConfigured, true);

      process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:54321";
      assert.equal(getSupabaseConfig().isConfigured, true);

      process.env.NEXT_PUBLIC_SUPABASE_URL = "http://evil-remote.example.com";
      assert.equal(getSupabaseConfig().isConfigured, false);
    } finally {
      if (prevUrl === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_URL;
      else process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;

      if (prevKey === undefined) delete process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      else process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = prevKey;
    }
  });
});
