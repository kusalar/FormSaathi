import { NextResponse } from "next/server";
import { fetchAllInternships } from "@/lib/opportunities/providers/aggregator";
import { getLastSuccessfulHimalayasFetch } from "@/lib/opportunities/providers/himalayas";
import {
  enforceApiRateLimit,
  NO_STORE_HEADERS,
  PUBLIC_CACHE_HEADERS,
} from "@/lib/security/rateLimit";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = (searchParams.get("q") || "").trim().slice(0, 120);
  const rawCountry = searchParams.get("country") ?? "IN";
  const country = rawCountry.toLowerCase() === "all" ? "" : rawCountry.slice(0, 16);
  const page = Math.min(50, Math.max(1, Number(searchParams.get("page") || "1") || 1));
  const refresh = searchParams.get("refresh") === "1";

  const limited = enforceApiRateLimit(request, {
    prefix: refresh ? "api-int-refresh" : "api-int",
    limit: refresh ? 5 : 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const aggregated = await fetchAllInternships({
      query,
      country,
      page,
      refresh,
    });

    const liveProvidersOk = aggregated.providers.some(
      (p) => (p.id === "himalayas" || p.id === "remotive") && p.ok
    );

    return NextResponse.json(
      {
        ok: aggregated.ok,
        isLive: liveProvidersOk,
        providerName: "Multi-Provider (Himalayas + Remotive + Official Indian Portals)",
        fetchedAt: aggregated.fetchedAt,
        lastSuccessfulFetchAt: getLastSuccessfulHimalayasFetch() || aggregated.fetchedAt,
        totalCount: aggregated.totalLiveCount,
        page: aggregated.page,
        providers: aggregated.providers,
        opportunities: aggregated.opportunities,
      },
      { status: 200, headers: refresh ? NO_STORE_HEADERS : PUBLIC_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load internships.", opportunities: [], providers: [] },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
