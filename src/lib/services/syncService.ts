import { ContentRecord, HistoricalSnapshot } from "@/types";
import { calculateEngagement } from "@/lib/utils/format";

/**
 * Simulated Sync & Historical Snapshot Service
 * --------------------------------------------
 * Prototype behavior:
 *   - User-triggered refresh simulates slight metric growth, updates `lastUpdated`,
 *     clears simulated failed states, and appends a new HistoricalSnapshot without
 *     overwriting previous historical records.
 *
 * Production 24-Hour Automated Refresh Architecture:
 *   1. Configure a Vercel Cron Job in `vercel.json`:
 *        { "crons": [{ "path": "/api/cron/sync", "schedule": "0 2 * * *" }] }
 *   2. Implement `src/app/api/cron/sync/route.ts` verified with `CRON_SECRET`:
 *        Authorization: Bearer ${process.env.CRON_SECRET}
 *   3. Server route fetches updated metrics from Meta Graph, YouTube Data, and X APIs,
 *      writes updated ContentRecord metrics to PostgreSQL/Supabase, and inserts a new
 *      daily HistoricalSnapshot row.
 */

export function simulateContentRefresh(record: ContentRecord): ContentRecord {
  const bumpFactor = 1.015 + Math.random() * 0.025; // +1.5% to +4%
  const views = Math.round(record.views * bumpFactor);
  const likes = Math.round(record.likes * (1.012 + Math.random() * 0.025));
  const comments = Math.round(record.comments * (1.01 + Math.random() * 0.02));
  const shares = Math.round(record.shares * (1.01 + Math.random() * 0.03));

  return {
    ...record,
    views,
    likes,
    comments,
    shares,
    reposts:
      typeof record.reposts === "number"
        ? Math.round(record.reposts * (1.01 + Math.random() * 0.025))
        : undefined,
    replies: typeof record.replies === "number" ? comments : undefined,
    reach:
      typeof record.reach === "number"
        ? Math.round(record.reach * bumpFactor)
        : undefined,
    impressions:
      typeof record.impressions === "number"
        ? Math.round(record.impressions * bumpFactor)
        : undefined,
    lastUpdated: new Date().toISOString(),
    syncStatus: "Synced",
    syncError: undefined,
  };
}

export function createSnapshotFromContents(
  contents: ContentRecord[],
  source: "manual_refresh" | "seed" = "manual_refresh"
): HistoricalSnapshot {
  const now = new Date();
  const views = contents.reduce((s, c) => s + c.views, 0);
  const likes = contents.reduce((s, c) => s + c.likes, 0);
  const comments = contents.reduce((s, c) => s + c.comments, 0);
  const shares = contents.reduce((s, c) => s + c.shares, 0);
  const engagement = contents.reduce((s, c) => s + calculateEngagement(c), 0);

  return {
    id: `snap-${Date.now()}`,
    date: now.toISOString().split("T")[0],
    timestamp: now.toISOString(),
    views,
    likes,
    comments,
    shares,
    engagement,
    source,
  };
}
