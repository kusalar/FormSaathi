import {
  fetchUnifiedOpportunities,
  invalidateUnifiedOpportunitiesCache,
} from "@/lib/opportunities/unified/aggregate";
import { UnifiedOpportunity } from "@/lib/opportunities/unified/types";
import { syncCatalogToSupabase } from "./catalogStore";
import {
  analyzePortalWithGemini,
  checkPortalUrl,
  PortalCheckResult,
} from "./portalWatcher";

export interface PortalWatchAuditItem {
  url: string;
  relatedIds: string[];
  title: string;
  ok: boolean;
  httpStatus: number | null;
  blockedByWaf: boolean;
  contentHash: string | null;
  detectedOpenSignal: boolean;
  detectedClosedSignal: boolean;
  detectedDeadlines: string[];
  aiSummary?: string;
  error?: string;
}

export interface OpportunitySyncReport {
  ok: boolean;
  ranAt: string;
  todayIso: string;
  totalOpportunities: number;
  autoExpiredInMemory: number;
  portalsChecked: number;
  portalsHealthy: number;
  portalsBlockedByWaf: number;
  brokenLinks: PortalWatchAuditItem[];
  noticeUpdates: PortalWatchAuditItem[];
  dbSync: {
    enabled: boolean;
    upsertedCount: number;
    autoExpiredCount: number;
    error?: string;
  };
  webhookNotified: boolean;
}

export interface SyncRunOptions {
  checkPortals?: boolean;
  useAi?: boolean;
  dryRun?: boolean;
  portalConcurrency?: number;
  portalLimit?: number;
}

async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const idx = cursor;
      cursor += 1;
      results[idx] = await fn(items[idx]);
    }
  }

  const workerCount = Math.max(1, Math.min(limit, items.length));
  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}

async function sendSyncDigestWebhook(report: OpportunitySyncReport): Promise<boolean> {
  const webhookUrl = process.env.SYNC_WEBHOOK_URL?.trim();
  if (!webhookUrl) return false;

  const hasAlerts =
    report.brokenLinks.length > 0 ||
    report.noticeUpdates.length > 0 ||
    report.dbSync.autoExpiredCount > 0 ||
    Boolean(report.dbSync.error);

  if (!hasAlerts) return false;

  const lines = [
    `FormSaathi Opportunity Sync (${report.todayIso})`,
    `Total: ${report.totalOpportunities} | Portals Checked: ${report.portalsChecked} (${report.portalsHealthy} OK, ${report.portalsBlockedByWaf} WAF)`,
    `DB Upserted: ${report.dbSync.upsertedCount} | Auto-Expired: ${report.dbSync.autoExpiredCount}`,
  ];

  if (report.noticeUpdates.length > 0) {
    lines.push(
      `Notice Signals (${report.noticeUpdates.length}): ` +
        report.noticeUpdates
          .slice(0, 5)
          .map(
            (n) =>
              `${n.title} [${n.detectedDeadlines.join(", ") || (n.detectedClosedSignal ? "Closed cue" : "Open cue")}]`
          )
          .join("; ")
    );
  }

  if (report.brokenLinks.length > 0) {
    lines.push(
      `Broken / Unreachable URLs (${report.brokenLinks.length}): ` +
        report.brokenLinks
          .slice(0, 5)
          .map((b) => `${b.url} (${b.error || b.httpStatus})`)
          .join("; ")
    );
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: lines.join("\n"),
        content: lines.join("\n"),
        report: {
          ranAt: report.ranAt,
          totalOpportunities: report.totalOpportunities,
          brokenLinksCount: report.brokenLinks.length,
          noticeUpdatesCount: report.noticeUpdates.length,
          dbSync: report.dbSync,
        },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function runFullOpportunitySync(
  options?: SyncRunOptions
): Promise<OpportunitySyncReport> {
  const checkPortals = options?.checkPortals ?? true;
  const useAi = options?.useAi ?? Boolean(process.env.GEMINI_API_KEY?.trim());
  const dryRun = options?.dryRun ?? false;
  const portalConcurrency = options?.portalConcurrency ?? 3;
  const portalLimit = options?.portalLimit ?? 40;

  const now = new Date();
  const ranAt = now.toISOString();
  const todayIso = ranAt.slice(0, 10);

  invalidateUnifiedOpportunitiesCache();
  const unified = await fetchUnifiedOpportunities({ refresh: true });

  // 1. Group unique non-demo static directory/official portal URLs for verification
  const urlGroups = new Map<
    string,
    { url: string; items: UnifiedOpportunity[]; primaryTitle: string; sourceName: string }
  >();

  for (const item of unified.items) {
    if (item.isDemo || item.dataSourceType === "LIVE API") continue;
    const targetUrl = item.officialSourceUrl || item.applicationUrl;
    if (!targetUrl || !targetUrl.startsWith("http")) continue;

    const existing = urlGroups.get(targetUrl);
    if (existing) {
      existing.items.push(item);
    } else {
      urlGroups.set(targetUrl, {
        url: targetUrl,
        items: [item],
        primaryTitle: item.title,
        sourceName: item.sourceName,
      });
    }
  }

  const checkByUrl = new Map<string, PortalCheckResult>();
  const auditEntries: PortalWatchAuditItem[] = [];

  if (checkPortals && urlGroups.size > 0) {
    const targets = Array.from(urlGroups.values()).slice(0, portalLimit);
    const results = await mapWithConcurrency(
      targets,
      portalConcurrency,
      async (group) => {
        const result = await checkPortalUrl(group.url, { todayIso });
        checkByUrl.set(group.url, result);

        let aiSummary: string | undefined;
        let aiDeadline: string | null = null;
        let aiClosed = false;
        let aiOpen = false;

        if (
          useAi &&
          result.ok &&
          result.snippet &&
          (result.signals.snippetMatchesDateCue || result.signals.candidateDeadlines.length > 0)
        ) {
          const ai = await analyzePortalWithGemini({
            title: group.primaryTitle,
            portalName: group.sourceName,
            url: group.url,
            snippet: result.snippet,
            todayIso,
          });
          if (ai) {
            aiSummary = ai.evidenceSummary;
            aiDeadline = ai.detectedDeadlineIso;
            aiClosed = ai.detectedStatus === "CLOSED";
            aiOpen = ai.detectedStatus === "OPEN";
          }
        }

        const deadlines = aiDeadline
          ? Array.from(new Set([aiDeadline, ...result.signals.candidateDeadlines])).sort()
          : result.signals.candidateDeadlines;

        return {
          url: group.url,
          relatedIds: group.items.map((i) => i.id),
          title: group.primaryTitle,
          ok: result.ok,
          httpStatus: result.httpStatus,
          blockedByWaf: result.blockedByWaf,
          contentHash: result.contentHash,
          detectedOpenSignal: aiOpen || result.signals.detectedOpenSignal,
          detectedClosedSignal: aiClosed || result.signals.detectedClosedSignal,
          detectedDeadlines: deadlines,
          aiSummary,
          error: result.error,
        } satisfies PortalWatchAuditItem;
      }
    );

    auditEntries.push(...results);
  }

  const auditByUrl = new Map(auditEntries.map((a) => [a.url, a]));

  // 2. Enrich items with portal verification timestamps & auto-expire past deadlines
  let autoExpiredInMemory = 0;
  const refreshedItems: UnifiedOpportunity[] = unified.items.map((item) => {
    const targetUrl = item.officialSourceUrl || item.applicationUrl || "";
    const audit = auditByUrl.get(targetUrl);

    let nextDeadline = item.deadline;
    let nextStatus = item.applicationStatusLabel;
    let nextVerifiedAt = item.lastVerifiedAt;

    if (audit?.ok) {
      nextVerifiedAt = todayIso;
      if (!nextDeadline && audit.detectedDeadlines.length === 1) {
        nextDeadline = audit.detectedDeadlines[0];
      }
      if (audit.detectedClosedSignal && !audit.detectedOpenSignal) {
        nextStatus = "Closed";
      } else if (audit.detectedOpenSignal && nextStatus === "Unverified") {
        nextStatus = "Open";
      }
    }

    if (nextDeadline && nextDeadline < todayIso) {
      nextStatus = "Closed";
      autoExpiredInMemory += 1;
    }

    return {
      ...item,
      deadline: nextDeadline,
      applicationStatusLabel: nextStatus,
      lastVerifiedAt: nextVerifiedAt,
      lastFetchedAt: todayIso,
    };
  });

  // 3. Persist updated catalog to Supabase public.public_opportunities (if service key is set)
  const dbSync = dryRun
    ? { enabled: false, upsertedCount: 0, autoExpiredCount: 0 }
    : await syncCatalogToSupabase(refreshedItems, todayIso);

  if (!dryRun && dbSync.enabled && !dbSync.error) {
    invalidateUnifiedOpportunitiesCache();
  }

  const brokenLinks = auditEntries.filter((a) => !a.ok && !a.blockedByWaf);
  const noticeUpdates = auditEntries.filter(
    (a) =>
      a.ok &&
      (a.detectedDeadlines.length > 0 ||
        a.detectedClosedSignal ||
        a.detectedOpenSignal ||
        Boolean(a.aiSummary))
  );

  const report: OpportunitySyncReport = {
    ok: !dbSync.error,
    ranAt,
    todayIso,
    totalOpportunities: refreshedItems.length,
    autoExpiredInMemory,
    portalsChecked: auditEntries.length,
    portalsHealthy: auditEntries.filter((a) => a.ok).length,
    portalsBlockedByWaf: auditEntries.filter((a) => a.blockedByWaf).length,
    brokenLinks,
    noticeUpdates,
    dbSync,
    webhookNotified: false,
  };

  if (!dryRun) {
    report.webhookNotified = await sendSyncDigestWebhook(report);
  }

  return report;
}
