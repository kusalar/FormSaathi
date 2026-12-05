import { NextResponse } from "next/server";
import { getLastSuccessfulHimalayasJobFetch } from "@/lib/opportunities/providers/himalayasJobs";
import { fetchAllJobs } from "@/lib/opportunities/providers/jobAggregator";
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
    prefix: refresh ? "api-jobs-refresh" : "api-jobs",
    limit: refresh ? 5 : 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const aggregated = await fetchAllJobs({
      query,
      country,
      page,
      refresh,
    });

    const liveProvidersOk = aggregated.providers.some(
      (p) => (p.id === "himalayas-jobs" || p.id === "remotive-jobs") && p.ok
    );

    return NextResponse.json(
      {
        ok: aggregated.ok,
        isLive: liveProvidersOk,
        providerName: "Multi-Provider Jobs (Himalayas + Remotive + Official Indian Portals)",
        fetchedAt: aggregated.fetchedAt,
        lastSuccessfulFetchAt: getLastSuccessfulHimalayasJobFetch() || aggregated.fetchedAt,
        totalCount: aggregated.totalLiveCount,
        page: aggregated.page,
        providers: aggregated.providers,
        opportunities: aggregated.opportunities,
      },
      { status: 200, headers: refresh ? NO_STORE_HEADERS : PUBLIC_CACHE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load jobs.", opportunities: [], providers: [] },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
