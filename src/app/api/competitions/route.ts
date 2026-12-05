import { NextResponse } from "next/server";
import { fetchAllCompetitions } from "@/lib/opportunities/competitions/aggregator";
import {
  enforceApiRateLimit,
  NO_STORE_HEADERS,
  PUBLIC_CACHE_HEADERS,
} from "@/lib/security/rateLimit";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") || "all").slice(0, 40);
  const country = (searchParams.get("country") || "all").slice(0, 16);
  const mode = (searchParams.get("mode") || "all").slice(0, 24);
  const query = (searchParams.get("q") || "").trim().slice(0, 120);
  const page = Math.min(50, Math.max(1, Number(searchParams.get("page") || "1") || 1));
  const refresh = searchParams.get("refresh") === "1";

  const limited = enforceApiRateLimit(request, {
    prefix: refresh ? "api-comp-refresh" : "api-comp",
    limit: refresh ? 5 : 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const result = await fetchAllCompetitions({
      category,
      country,
      mode,
      query,
      page,
      refresh,
    });

    return NextResponse.json(result, {
      status: 200,
      headers: refresh ? NO_STORE_HEADERS : PUBLIC_CACHE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load competitions.", opportunities: [], providers: [] },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
