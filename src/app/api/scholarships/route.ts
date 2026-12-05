import { NextResponse } from "next/server";
import { fetchAllScholarships } from "@/lib/scholarships/providers/aggregator";
import {
  enforceApiRateLimit,
  NO_STORE_HEADERS,
  PUBLIC_CACHE_HEADERS,
} from "@/lib/security/rateLimit";

export async function GET(request: Request) {
  const limited = enforceApiRateLimit(request, {
    prefix: "api-scholarships",
    limit: 60,
    windowMs: 60_000,
  });
  if (limited) return limited;

  try {
    const result = await fetchAllScholarships();
    return NextResponse.json(result, {
      status: 200,
      headers: PUBLIC_CACHE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Failed to load scholarships.", scholarships: [], providers: [] },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
