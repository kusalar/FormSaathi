import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { verifyCronToken } from "../src/lib/security/cronAuth";
import {
  computeTextHash,
  extractNoticeSignals,
  htmlToPlainText,
  isWafOrCaptchaResponse,
} from "../src/lib/sync/portalWatcher";

describe("Automated Backend Opportunity Sync Suite", () => {
  it("1. Strips HTML tags, scripts, styles, and collapses whitespace cleanly", () => {
    const html = `
      <html>
        <head><style>body{color:red}</style><script>alert(1)</script></head>
        <body><h1>NSP Portal &amp; Schemes</h1><p>Last date extended&nbsp;up to 31/12/2026.</p></body>
      </html>
    `;
    const plain = htmlToPlainText(html);
    assert.ok(!plain.includes("alert(1)"));
    assert.ok(!plain.includes("color:red"));
    assert.match(plain, /NSP Portal & Schemes/);
    assert.match(plain, /Last date extended up to 31\/12\/2026/);
  });

  it("2. Generates stable SHA-256 content hashes for change detection", () => {
    const h1 = computeTextHash("Applications open until 31 October 2026");
    const h2 = computeTextHash("Applications open until 31 October 2026");
    const h3 = computeTextHash("Applications closed on 01 November 2026");
    assert.equal(h1, h2);
    assert.notEqual(h1, h3);
    assert.equal(h1.length, 64);
  });

  it("3. Extracts ISO, DD/MM/YYYY, and Month-name deadlines while ignoring past dates", () => {
    const snippet =
      "Applications open now! Previous window closed 15/01/2025. Last date extended up to 30 November 2026 and portal verification until 2027-02-15.";
    const signals = extractNoticeSignals(snippet, "2026-06-01");

    assert.equal(signals.detectedOpenSignal, true);
    assert.equal(signals.snippetMatchesDateCue, true);
    assert.deepEqual(signals.candidateDeadlines, ["2026-11-30", "2027-02-15"]);
  });

  it("4. Flags WAF/CAPTCHA challenges gracefully instead of misreading HTML", () => {
    assert.equal(isWafOrCaptchaResponse(403, "Access Denied"), true);
    assert.equal(isWafOrCaptchaResponse(200, '<div class="cf-turnstile"></div>'), true);
    assert.equal(isWafOrCaptchaResponse(200, "<h1>Official Scholarship Portal</h1>"), false);
  });

  it("5. Uses constant-time cron secret verification and rejects mismatches", () => {
    assert.equal(verifyCronToken("super-secret-123", "super-secret-123"), true);
    assert.equal(verifyCronToken("super-secret-124", "super-secret-123"), false);
    assert.equal(verifyCronToken("short", "super-secret-123"), false);
    assert.equal(verifyCronToken("", "super-secret-123"), false);
  });
});
