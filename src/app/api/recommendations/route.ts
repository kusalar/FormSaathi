import { NextRequest, NextResponse } from "next/server";
import { fetchUnifiedOpportunities } from "@/lib/opportunities/unified/aggregate";
import {
  enforceApiRateLimit,
  NO_STORE_HEADERS,
  PUBLIC_CACHE_HEADERS,
} from "@/lib/security/rateLimit";

export async function GET(request: NextRequest) {
  const refresh =
    request.nextUrl.searchParams.get("refresh") === "1" ||
    request.nextUrl.searchParams.get("refresh") === "true";

  const limited = enforceApiRateLimit(request, {
    prefix: refresh ? "api-rec-refresh" : "api-rec",
    limit: refresh ? 5 : 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const data = await fetchUnifiedOpportunities({ refresh });

    return NextResponse.json(data, {
      status: 200,
      headers: refresh ? NO_STORE_HEADERS : PUBLIC_CACHE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Failed to aggregate recommendations",
        items: [],
        providers: [],
        partialFailures: ["Unexpected server error"],
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
