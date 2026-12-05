import { NextRequest, NextResponse } from "next/server";
import { extractCronToken, verifyCronToken } from "@/lib/security/cronAuth";
import { enforceApiRateLimit, NO_STORE_HEADERS } from "@/lib/security/rateLimit";
import { runFullOpportunitySync } from "@/lib/sync/opportunitiesSync";

async function handleSyncRequest(request: NextRequest) {
  const limited = enforceApiRateLimit(request, {
    prefix: "api-cron-sync",
    limit: 6,
    windowMs: 60_000,
  });
  if (limited) return limited;

  const expectedSecret = process.env.CRON_SECRET?.trim() || "";
  if (!expectedSecret) {
    return NextResponse.json(
      { ok: false, error: "CRON_SECRET is not configured on the server." },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  const token = extractCronToken(request);
  if (!verifyCronToken(token, expectedSecret)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized cron invocation." },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const checkPortals = request.nextUrl.searchParams.get("portals") !== "0";
  const dryRun = request.nextUrl.searchParams.get("dryRun") === "1";

  try {
    const report = await runFullOpportunitySync({
      checkPortals,
      dryRun,
      portalConcurrency: 3,
      portalLimit: 30,
    });
    return NextResponse.json(report, {
      status: report.ok ? 200 : 207,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Opportunity sync failed unexpectedly." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleSyncRequest(request);
}

export async function POST(request: NextRequest) {
  return handleSyncRequest(request);
}
