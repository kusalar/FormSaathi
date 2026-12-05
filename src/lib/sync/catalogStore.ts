import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
import {
  UnifiedCategory,
  UnifiedDataSourceType,
  UnifiedOpportunity,
} from "@/lib/opportunities/unified/types";
import { ApplicationStatusLabel, WorkMode } from "@/types";

interface PublicOpportunityRow {
  id: string;
  is_demo: boolean;
  category: string;
  title_en: string;
  provider_en: string;
  amount_label_en: string;
  summary_en: string;
  verified_portal_url: string | null;
  organisation: string;
  description: string;
  eligibility_criteria: string;
  required_degrees: string[];
  required_branches: string[];
  eligible_years: string[];
  required_skills: string[];
  max_income_lakh: number | null;
  institution_types: string[];
  location: string;
  work_mode: string;
  stipend_or_salary: string;
  deadline: string | null;
  application_url: string | null;
  source_name: string;
  source_url: string | null;
  date_published: string | null;
  last_verified_at: string | null;
  status: "active" | "expired";
}

const VALID_CATEGORIES = new Set<UnifiedCategory>([
  "scholarship",
  "internship",
  "job",
  "hackathon",
  "competition",
  "ambassador",
  "fellowship",
  "research",
]);

const DB_CACHE_TTL_MS = 5 * 60 * 1000;
let cachedDbRows: UnifiedOpportunity[] = [];
let cachedDbAtMs = 0;

export function invalidateCatalogStoreCache() {
  cachedDbRows = [];
  cachedDbAtMs = 0;
}

function toSafeCategory(raw: string): UnifiedCategory {
  return VALID_CATEGORIES.has(raw as UnifiedCategory)
    ? (raw as UnifiedCategory)
    : "scholarship";
}

function toSafeWorkMode(raw: string): WorkMode {
  if (raw === "Hybrid" || raw === "On-site") return raw;
  return "Remote";
}

function deriveDataSourceType(row: PublicOpportunityRow): UnifiedDataSourceType {
  if (row.is_demo) return "DEMO";
  const src = `${row.source_name} ${row.source_url || ""}`.toLowerCase();
  if (src.includes("himalayas") || src.includes("remotive") || src.includes("devpost")) {
    return "LIVE API";
  }
  if (src.includes(".gov.in") || src.includes("official") || src.includes("aicte")) {
    return "OFFICIAL SOURCE";
  }
  return "OFFICIAL DIRECTORY";
}

function rowToUnifiedOpportunity(row: PublicOpportunityRow): UnifiedOpportunity {
  const statusLabel: ApplicationStatusLabel =
    row.status === "expired"
      ? "Closed"
      : row.deadline
      ? "Open"
      : "Unverified";

  const verifiedIso = (row.last_verified_at || new Date().toISOString()).slice(0, 10);

  return {
    id: row.id,
    sourceId: row.source_name || "Supabase Catalog",
    isDemo: row.is_demo,
    title: row.title_en,
    organisation: row.organisation || row.provider_en || "Verified Organisation",
    category: toSafeCategory(row.category),
    subCategory: row.category,
    description: row.description || row.summary_en,
    eligibilitySummary:
      row.eligibility_criteria || "Verify complete criteria on the official portal.",
    requiredDegrees: Array.isArray(row.required_degrees) ? row.required_degrees : [],
    requiredBranches: Array.isArray(row.required_branches) ? row.required_branches : [],
    eligibleYears: Array.isArray(row.eligible_years) ? row.eligible_years : [],
    requiredSkills: Array.isArray(row.required_skills) ? row.required_skills : [],
    maxIncomeLakh: row.max_income_lakh ?? null,
    institutionTypes: Array.isArray(row.institution_types) ? row.institution_types : [],
    location: row.location || "All India",
    workMode: toSafeWorkMode(row.work_mode),
    stipendOrReward: row.stipend_or_salary || row.amount_label_en || "See official portal",
    deadline: row.deadline || null,
    publishedDate: row.date_published ? row.date_published.slice(0, 10) : null,
    applicationUrl: row.application_url || row.verified_portal_url || null,
    officialSourceUrl: row.source_url || row.verified_portal_url || null,
    sourceName: row.source_name || "FormSaathi Catalog",
    dataSourceType: deriveDataSourceType(row),
    applicationStatusLabel: statusLabel,
    lastVerifiedAt: verifiedIso,
    lastFetchedAt: verifiedIso,
  };
}

function toDbUpsertRecord(item: UnifiedOpportunity, todayIso: string) {
  const isExpired =
    item.applicationStatusLabel === "Closed" ||
    Boolean(item.deadline && item.deadline < todayIso);

  const safeIsoTimestamp = (val: string | null | undefined): string | null => {
    if (!val) return null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return `${val}T00:00:00.000Z`;
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? null : new Date(parsed).toISOString();
  };

  return {
    id: item.id,
    is_demo: item.isDemo,
    category: item.category,
    title_en: item.title,
    title_hi: item.title,
    title_bn: item.title,
    provider_en: item.organisation,
    amount_label_en: item.stipendOrReward,
    summary_en: item.description.slice(0, 1000),
    verified_portal_url: item.officialSourceUrl || item.applicationUrl,
    organisation: item.organisation,
    description: item.description,
    eligibility_criteria: item.eligibilitySummary,
    required_degrees: item.requiredDegrees,
    required_branches: item.requiredBranches,
    eligible_years: item.eligibleYears,
    required_skills: item.requiredSkills,
    max_income_lakh: item.maxIncomeLakh,
    institution_types: item.institutionTypes,
    location: item.location,
    work_mode: item.workMode,
    stipend_or_salary: item.stipendOrReward,
    deadline: item.deadline && /^\d{4}-\d{2}-\d{2}$/.test(item.deadline) ? item.deadline : null,
    application_url: item.applicationUrl,
    source_name: item.sourceName,
    source_url: item.officialSourceUrl,
    date_published: safeIsoTimestamp(item.publishedDate),
    last_verified_at: safeIsoTimestamp(item.lastVerifiedAt) || new Date().toISOString(),
    status: (isExpired ? "expired" : "active") as "active" | "expired",
  };
}

/**
 * Reads persisted public_opportunities from Supabase using public anon access.
 * Gracefully returns [] if env vars are missing, empty table, or unreachable.
 */
export async function readPublicOpportunitiesFromSupabase(): Promise<UnifiedOpportunity[]> {
  const now = Date.now();
  if (cachedDbRows.length > 0 && now - cachedDbAtMs < DB_CACHE_TTL_MS) {
    return cachedDbRows;
  }

  const { url, publishableKey, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return [];

  try {
    const supabase = createClient(url, publishableKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase
      .from("public_opportunities")
      .select(
        "id, is_demo, category, title_en, provider_en, amount_label_en, summary_en, verified_portal_url, organisation, description, eligibility_criteria, required_degrees, required_branches, eligible_years, required_skills, max_income_lakh, institution_types, location, work_mode, stipend_or_salary, deadline, application_url, source_name, source_url, date_published, last_verified_at, status"
      )
      .order("last_verified_at", { ascending: false, nullsFirst: false })
      .limit(400);

    if (error || !Array.isArray(data) || data.length === 0) {
      return [];
    }

    const mapped = (data as PublicOpportunityRow[]).map(rowToUnifiedOpportunity);
    cachedDbRows = mapped;
    cachedDbAtMs = now;
    return mapped;
  } catch {
    return [];
  }
}

/**
 * Uses SUPABASE_SERVICE_ROLE_KEY (server-only) to auto-expire stale rows
 * and upsert refreshed opportunities into existing public.public_opportunities.
 */
export async function syncCatalogToSupabase(
  items: UnifiedOpportunity[],
  todayIso: string
): Promise<{
  enabled: boolean;
  upsertedCount: number;
  autoExpiredCount: number;
  error?: string;
}> {
  const { url, isConfigured } = getSupabaseConfig();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!isConfigured || !serviceRoleKey) {
    return {
      enabled: false,
      upsertedCount: 0,
      autoExpiredCount: 0,
    };
  }

  try {
    const admin = createClient(url, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // 1. Auto-expire previously stored rows whose deadline has passed
    const { data: expiredRows, error: expireErr } = await admin
      .from("public_opportunities")
      .update({ status: "expired" })
      .lt("deadline", todayIso)
      .eq("status", "active")
      .select("id");

    if (expireErr) {
      return {
        enabled: true,
        upsertedCount: 0,
        autoExpiredCount: 0,
        error: `Auto-expire error: ${expireErr.message}`,
      };
    }

    const records = items.map((item) => toDbUpsertRecord(item, todayIso));
    const chunkSize = 100;
    let upsertedCount = 0;

    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      const { error: upsertErr } = await admin
        .from("public_opportunities")
        .upsert(chunk, { onConflict: "id" });

      if (upsertErr) {
        return {
          enabled: true,
          upsertedCount,
          autoExpiredCount: expiredRows?.length ?? 0,
          error: `Upsert error at batch ${i}: ${upsertErr.message}`,
        };
      }
      upsertedCount += chunk.length;
    }

    invalidateCatalogStoreCache();

    return {
      enabled: true,
      upsertedCount,
      autoExpiredCount: expiredRows?.length ?? 0,
    };
  } catch (err) {
    return {
      enabled: true,
      upsertedCount: 0,
      autoExpiredCount: 0,
      error: err instanceof Error ? err.message : "Unknown Supabase sync failure",
    };
  }
}
