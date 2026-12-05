import { runFullOpportunitySync } from "@/lib/sync/opportunitiesSync";

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const skipPortals = args.has("--no-portals");

  console.log(
    `[FormSaathi Sync] Starting backend opportunity sync (dryRun=${dryRun}, checkPortals=${!skipPortals})...`
  );

  const report = await runFullOpportunitySync({
    checkPortals: !skipPortals,
    dryRun,
    portalConcurrency: 3,
    portalLimit: 50,
  });

  console.log(
    JSON.stringify(
      {
        ok: report.ok,
        ranAt: report.ranAt,
        totalOpportunities: report.totalOpportunities,
        autoExpiredInMemory: report.autoExpiredInMemory,
        portalsChecked: report.portalsChecked,
        portalsHealthy: report.portalsHealthy,
        portalsBlockedByWaf: report.portalsBlockedByWaf,
        noticeUpdatesCount: report.noticeUpdates.length,
        brokenLinksCount: report.brokenLinks.length,
        dbSync: report.dbSync,
        webhookNotified: report.webhookNotified,
      },
      null,
      2
    )
  );

  if (report.noticeUpdates.length > 0) {
    console.log("\n[Notice Signals Detected]");
    for (const item of report.noticeUpdates) {
      console.log(
        `- ${item.title} (${item.url}): deadlines=[${item.detectedDeadlines.join(", ")}] open=${item.detectedOpenSignal} closed=${item.detectedClosedSignal}${item.aiSummary ? ` | AI: ${item.aiSummary}` : ""}`
      );
    }
  }

  if (report.brokenLinks.length > 0) {
    console.log("\n[Broken / Unreachable URLs]");
    for (const item of report.brokenLinks) {
      console.log(`- ${item.title}: ${item.url} (${item.error || item.httpStatus})`);
    }
  }

  if (!report.ok) {
    console.error("[FormSaathi Sync] Completed with database error:", report.dbSync.error);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[FormSaathi Sync] Fatal error:", err);
  process.exit(1);
});
