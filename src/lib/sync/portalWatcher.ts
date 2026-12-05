import crypto from "node:crypto";

const BROWSER_USER_AGENT =
  "Mozilla/5.0 (compatible; FormSaathiBot/1.0; +https://github.com/kusalar/FormSaathi)";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

const MONTHS: Record<string, string> = {
  jan: "01",
  january: "01",
  feb: "02",
  february: "02",
  mar: "03",
  march: "03",
  apr: "04",
  april: "04",
  may: "05",
  jun: "06",
  june: "06",
  jul: "07",
  july: "07",
  aug: "08",
  august: "08",
  sep: "09",
  sept: "09",
  september: "09",
  oct: "10",
  october: "10",
  nov: "11",
  november: "11",
  dec: "12",
  december: "12",
};

export interface NoticeSignals {
  detectedOpenSignal: boolean;
  detectedClosedSignal: boolean;
  candidateDeadlines: string[]; // sorted YYYY-MM-DD
  snippetMatchesDateCue: boolean;
}

export interface PortalCheckResult {
  url: string;
  ok: boolean;
  httpStatus: number | null;
  blockedByWaf: boolean;
  contentHash: string | null;
  snippet: string;
  signals: NoticeSignals;
  error?: string;
}

export interface GeminiPortalExtraction {
  detectedStatus: "OPEN" | "CLOSED" | "UNKNOWN";
  detectedDeadlineIso: string | null;
  evidenceSummary: string;
}

export function htmlToPlainText(html: string, maxChars: number = 6000): string {
  const withoutBlocks = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]+>/g, " ");

  const decoded = withoutBlocks
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();

  return decoded.length > maxChars ? decoded.slice(0, maxChars) : decoded;
}

export function computeTextHash(text: string): string {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function isValidIsoCalendarDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function extractNoticeSignals(
  plainText: string,
  todayIso: string = new Date().toISOString().slice(0, 10)
): NoticeSignals {
  const foundDates = new Set<string>();
  const lower = plainText.toLowerCase();

  // 1. YYYY-MM-DD
  for (const match of plainText.matchAll(/\b(202[4-9]|203\d)-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])\b/g)) {
    const iso = match[0];
    if (isValidIsoCalendarDate(iso)) foundDates.add(iso);
  }

  // 2. DD/MM/YYYY or DD-MM-YYYY
  for (const match of plainText.matchAll(/\b(0?[1-9]|[12]\d|3[01])[\/\-](0?[1-9]|1[0-2])[\/\-](202[4-9]|203\d)\b/g)) {
    const dd = match[1].padStart(2, "0");
    const mm = match[2].padStart(2, "0");
    const yyyy = match[3];
    const iso = `${yyyy}-${mm}-${dd}`;
    if (isValidIsoCalendarDate(iso)) foundDates.add(iso);
  }

  // 3. DD Month YYYY (e.g., 31 October 2026)
  for (const match of plainText.matchAll(
    /\b(0?[1-9]|[12]\d|3[01])\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?),?\s+(202[4-9]|203\d)\b/gi
  )) {
    const dd = match[1].padStart(2, "0");
    const mm = MONTHS[match[2].toLowerCase()];
    const yyyy = match[3];
    if (mm) {
      const iso = `${yyyy}-${mm}-${dd}`;
      if (isValidIsoCalendarDate(iso)) foundDates.add(iso);
    }
  }

  const candidateDeadlines = Array.from(foundDates)
    .filter((d) => d >= todayIso)
    .sort();

  const snippetMatchesDateCue =
    /\b(last\s+date|deadline|closing\s+date|extended\s+up\s*to|apply\s+before|submissions?\s+close)\b/i.test(
      plainText
    );

  const detectedOpenSignal =
    /\b(applications?\s+(are\s+)?open|invites?\s+applications|registration\s+open|apply\s+now|last\s+date\s+extended)\b/i.test(
      lower
    );

  const detectedClosedSignal =
    /\b(applications?\s+(are\s+)?closed|portal\s+(is\s+)?closed|submissions?\s+closed|window\s+closed|no\s+longer\s+accepting)\b/i.test(
      lower
    );

  return {
    detectedOpenSignal,
    detectedClosedSignal,
    candidateDeadlines,
    snippetMatchesDateCue,
  };
}

export function isWafOrCaptchaResponse(status: number, body: string): boolean {
  if (status === 403 || status === 429) return true;
  const lower = body.toLowerCase();
  return (
    lower.includes("cf-turnstile") ||
    lower.includes("g-recaptcha") ||
    lower.includes("hcaptcha") ||
    lower.includes("verify you are human") ||
    lower.includes("attention required! | cloudflare")
  );
}

export async function checkPortalUrl(
  url: string,
  options?: { timeoutMs?: number; todayIso?: string }
): Promise<PortalCheckResult> {
  const timeoutMs = options?.timeoutMs ?? 8000;
  const todayIso = options?.todayIso ?? new Date().toISOString().slice(0, 10);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": BROWSER_USER_AGENT,
        Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      },
    });

    const rawText = await res.text();
    const blockedByWaf = isWafOrCaptchaResponse(res.status, rawText.slice(0, 8000));
    if (blockedByWaf) {
      return {
        url,
        ok: false,
        httpStatus: res.status,
        blockedByWaf: true,
        contentHash: null,
        snippet: "",
        signals: {
          detectedOpenSignal: false,
          detectedClosedSignal: false,
          candidateDeadlines: [],
          snippetMatchesDateCue: false,
        },
        error: `Portal protected by WAF/CAPTCHA (HTTP ${res.status})`,
      };
    }

    const snippet = htmlToPlainText(rawText, 6000);
    const contentHash = snippet ? computeTextHash(snippet) : null;
    const signals = extractNoticeSignals(snippet, todayIso);

    return {
      url,
      ok: res.ok,
      httpStatus: res.status,
      blockedByWaf: false,
      contentHash,
      snippet,
      signals,
      error: res.ok ? undefined : `HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      url,
      ok: false,
      httpStatus: null,
      blockedByWaf: false,
      contentHash: null,
      snippet: "",
      signals: {
        detectedOpenSignal: false,
        detectedClosedSignal: false,
        candidateDeadlines: [],
        snippetMatchesDateCue: false,
      },
      error: err instanceof Error ? err.message : "Network fetch error",
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function analyzePortalWithGemini(params: {
  title: string;
  portalName: string;
  url: string;
  snippet: string;
  todayIso: string;
  apiKey?: string;
}): Promise<GeminiPortalExtraction | null> {
  const apiKey = params.apiKey || process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || !params.snippet) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 7000);

  try {
    const prompt = [
      `Today's date (UTC): ${params.todayIso}.`,
      `Opportunity: ${params.title}`,
      `Official Source: ${params.portalName} (${params.url})`,
      `Analyze ONLY the portal text below. NEVER invent deadlines or guess dates not explicitly written for this scheme.`,
      `Return JSON with keys: detectedStatus ("OPEN" | "CLOSED" | "UNKNOWN"), detectedDeadlineIso ("YYYY-MM-DD" or null), evidenceSummary (one short sentence).`,
      `Portal text snippet:\n${params.snippet.slice(0, 4000)}`,
    ].join("\n\n");

    const res = await fetch(`${GEMINI_API_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 200,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!res.ok) return null;
    const payload = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawJson = payload.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawJson) return null;

    const parsed = JSON.parse(rawJson) as {
      detectedStatus?: string;
      detectedDeadlineIso?: string | null;
      evidenceSummary?: string;
    };

    const status =
      parsed.detectedStatus === "OPEN" || parsed.detectedStatus === "CLOSED"
        ? parsed.detectedStatus
        : "UNKNOWN";
    const deadlineIso =
      typeof parsed.detectedDeadlineIso === "string" &&
      isValidIsoCalendarDate(parsed.detectedDeadlineIso)
        ? parsed.detectedDeadlineIso
        : null;

    return {
      detectedStatus: status,
      detectedDeadlineIso: deadlineIso,
      evidenceSummary:
        typeof parsed.evidenceSummary === "string"
          ? parsed.evidenceSummary.slice(0, 200)
          : "",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
