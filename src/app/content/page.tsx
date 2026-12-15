"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  BarChart2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  RefreshCw,
  Search,
  Upload,
  XCircle,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar";
import { useApp } from "@/components/providers/AppProvider";
import { filterContents } from "@/lib/services/analyticsService";
import {
  calculateEngagement,
  calculateEngagementRate,
  formatDateShort,
  formatDateTime,
  formatNumber,
  formatPercent,
} from "@/lib/utils/format";
import { ContentRecord, SyncStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils/cn";

const PAGE_SIZE = 10;

export default function ContentLibraryPage() {
  const { store, filters, refreshSingleContent } = useApp();
  const numMode = store.preferences.numberFormat;

  const [search, setSearch] = useState("");
  const [syncFilter, setSyncFilter] = useState<"all" | SyncStatus>("all");
  const [sortBy, setSortBy] = useState<
    "views_desc" | "likes_desc" | "er_desc" | "recent_desc"
  >("views_desc");
  const [page, setPage] = useState(1);
  const [refreshingId, setRefreshingId] = useState<string | null>(null);
  const [selectedContent, setSelectedContent] = useState<ContentRecord | null>(
    null
  );

  const campaignMap = useMemo(
    () => new Map(store.campaigns.map((c) => [c.id, c])),
    [store.campaigns]
  );
  const influencerMap = useMemo(
    () => new Map(store.influencers.map((i) => [i.id, i])),
    [store.influencers]
  );

  const filteredList = useMemo(() => {
    const base = filterContents(store.contents, store.influencers, filters);
    return base
      .filter((item) => {
        if (syncFilter !== "all" && item.syncStatus !== syncFilter) {
          return false;
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          const cmpName = campaignMap.get(item.campaignId)?.name.toLowerCase() ?? "";
          const inf = influencerMap.get(item.influencerId);
          const infName = inf?.name.toLowerCase() ?? "";
          const infHandle = inf?.handle.toLowerCase() ?? "";
          return (
            item.title.toLowerCase().includes(q) ||
            item.url.toLowerCase().includes(q) ||
            cmpName.includes(q) ||
            infName.includes(q) ||
            infHandle.includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "likes_desc") return b.likes - a.likes;
        if (sortBy === "er_desc") {
          return (
            calculateEngagementRate(calculateEngagement(b), b.views) -
            calculateEngagementRate(calculateEngagement(a), a.views)
          );
        }
        if (sortBy === "recent_desc") {
          return b.publishedAt.localeCompare(a.publishedAt);
        }
        return b.views - a.views;
      });
  }, [
    store.contents,
    store.influencers,
    filters,
    syncFilter,
    search,
    sortBy,
    campaignMap,
    influencerMap,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredList.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleManualRefresh = async (id: string) => {
    setRefreshingId(id);
    await refreshSingleContent(id);
    setRefreshingId(null);
  };

  const selectedComments = useMemo(() => {
    if (!selectedContent) return [];
    return store.comments.filter((c) => c.contentId === selectedContent.id);
  }, [selectedContent, store.comments]);

  return (
    <DashboardShell
      title="Content Library"
      subtitle="Inspect all tracked creator URLs, engagement metrics, and simulated sync status"
      actions={
        <Button size="sm" asChild className="hidden sm:inline-flex">
          <Link href="/upload">
            <Upload className="h-3.5 w-3.5" />
            <span>Import Content</span>
          </Link>
        </Button>
      }
    >
      <div className="space-y-5">
        <GlobalFilterBar />

        {/* Local Search, Sync Filter & Sorting */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search content title, URL, campaign, or influencer..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                />
              </div>

              <Select
                value={syncFilter}
                onChange={(e) => {
                  setSyncFilter(e.target.value as "all" | SyncStatus);
                  setPage(1);
                }}
              >
                <option value="all">All Sync Statuses</option>
                <option value="Synced">Synced</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </Select>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                >
                  <option value="views_desc">Sort: Views (High–Low)</option>
                  <option value="likes_desc">Sort: Likes (High–Low)</option>
                  <option value="er_desc">Sort: Engagement Rate</option>
                  <option value="recent_desc">Sort: Most Recent</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Content Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 pl-5 pr-3">Content</th>
                    <th className="py-3.5 px-3">Campaign</th>
                    <th className="py-3.5 px-3">Influencer</th>
                    <th className="py-3.5 px-3">Format</th>
                    <th className="py-3.5 px-3 text-right">Views</th>
                    <th className="py-3.5 px-3 text-right">Likes</th>
                    <th className="py-3.5 px-3 text-right">Comments</th>
                    <th className="py-3.5 px-3 text-right">Shares</th>
                    <th className="py-3.5 px-3 text-right">Eng. Rate</th>
                    <th className="py-3.5 px-3">Last Updated</th>
                    <th className="py-3.5 px-3">Sync</th>
                    <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {paginatedRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12}
                        className="py-12 text-center text-slate-400"
                      >
                        No content records match your current filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedRows.map((item) => {
                      const cmp = campaignMap.get(item.campaignId);
                      const inf = influencerMap.get(item.influencerId);
                      const er = calculateEngagementRate(
                        calculateEngagement(item),
                        item.views
                      );

                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-slate-50/80"
                        >
                          <td className="py-3 pl-5 pr-3">
                            <div className="flex items-center gap-2.5 max-w-[240px]">
                              <PlatformIcon platform={item.platform} size="md" />
                              <div className="min-w-0">
                                <p className="truncate font-semibold text-slate-900">
                                  {item.title}
                                </p>
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 truncate max-w-[180px] font-mono text-[11px] text-indigo-600 hover:underline"
                                >
                                  {item.url.replace(/^https?:\/\//, "")}
                                </a>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-700 max-w-[150px] truncate">
                            {cmp ? (
                              <Link
                                href={`/campaigns/${cmp.id}`}
                                className="hover:text-indigo-600 font-medium"
                              >
                                {cmp.name}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            {inf ? (
                              <Link
                                href={`/influencers/${inf.id}`}
                                className="font-medium text-slate-800 hover:text-indigo-600"
                              >
                                {inf.name}
                              </Link>
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <Badge variant="secondary" className="text-[10px]">
                              {item.contentFormat}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 text-right font-semibold text-slate-900">
                            {formatNumber(item.views, numMode)}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-700">
                            {formatNumber(item.likes, numMode)}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-700">
                            {formatNumber(item.comments, numMode)}
                          </td>
                          <td className="py-3 px-3 text-right text-slate-700">
                            {formatNumber(item.shares, numMode)}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <Badge variant="success" className="text-[10px]">
                              {formatPercent(er)}
                            </Badge>
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap text-[11px] text-slate-500">
                            {formatDateShort(item.publishedAt)}
                          </td>
                          <td className="py-3 px-3">
                            {item.syncStatus === "Synced" && (
                              <Badge variant="success" className="text-[10px]">
                                <CheckCircle2 className="h-3 w-3" /> Synced
                              </Badge>
                            )}
                            {item.syncStatus === "Pending" && (
                              <Badge variant="warning" className="text-[10px]">
                                <Clock className="h-3 w-3" /> Pending
                              </Badge>
                            )}
                            {item.syncStatus === "Failed" && (
                              <Badge
                                variant="danger"
                                className="text-[10px]"
                                title={item.syncError}
                              >
                                <XCircle className="h-3 w-3" /> Failed
                              </Badge>
                            )}
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                title="View Performance Details"
                                onClick={() => setSelectedContent(item)}
                              >
                                <BarChart2 className="h-3.5 w-3.5 text-indigo-600" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                title="Simulate Refresh"
                                disabled={refreshingId === item.id}
                                onClick={() => void handleManualRefresh(item.id)}
                              >
                                <RefreshCw
                                  className={cn(
                                    "h-3.5 w-3.5 text-slate-500",
                                    refreshingId === item.id && "animate-spin text-indigo-600"
                                  )}
                                />
                              </Button>
                              <Button variant="ghost" size="icon" asChild title="Open Original URL">
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noreferrer"
                                >
                                  <ExternalLink className="h-3.5 w-3.5 text-slate-500" />
                                </a>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              <span>
                Showing{" "}
                <strong className="text-slate-800">
                  {filteredList.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}
                </strong>{" "}
                –{" "}
                <strong className="text-slate-800">
                  {Math.min(safePage * PAGE_SIZE, filteredList.length)}
                </strong>{" "}
                of <strong className="text-slate-800">{filteredList.length}</strong>{" "}
                content pieces
              </span>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <span className="px-2 font-medium text-slate-700">
                  Page {safePage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Content Performance Detail Modal */}
      <Dialog
        open={Boolean(selectedContent)}
        onOpenChange={(open) => {
          if (!open) setSelectedContent(null);
        }}
      >
        <DialogContent className="max-w-xl">
          {selectedContent && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-2.5">
                  <PlatformIcon platform={selectedContent.platform} size="md" />
                  <div>
                    <DialogTitle className="text-base">
                      {selectedContent.title}
                    </DialogTitle>
                    <DialogDescription className="text-xs mt-1">
                      {campaignMap.get(selectedContent.campaignId)?.name} ·{" "}
                      {influencerMap.get(selectedContent.influencerId)?.name} (
                      {selectedContent.contentFormat})
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <span className="text-[11px] text-slate-500">Views</span>
                    <p className="text-base font-bold text-slate-900">
                      {formatNumber(selectedContent.views, "full")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <span className="text-[11px] text-slate-500">Likes</span>
                    <p className="text-base font-bold text-slate-900">
                      {formatNumber(selectedContent.likes, "full")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <span className="text-[11px] text-slate-500">Comments</span>
                    <p className="text-base font-bold text-slate-900">
                      {formatNumber(selectedContent.comments, "full")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <span className="text-[11px] text-slate-500">Shares</span>
                    <p className="text-base font-bold text-slate-900">
                      {formatNumber(selectedContent.shares, "full")}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <span className="text-[11px] text-slate-500">
                      {selectedContent.platform === "Instagram"
                        ? "Reach"
                        : selectedContent.platform === "X"
                          ? "Impressions"
                          : "Watch Retention"}
                    </span>
                    <p className="text-base font-bold text-slate-900">
                      {selectedContent.platform === "Instagram"
                        ? selectedContent.reach
                          ? formatNumber(selectedContent.reach, "full")
                          : "Not available"
                        : selectedContent.platform === "X"
                          ? selectedContent.impressions
                            ? formatNumber(selectedContent.impressions, "full")
                            : "Not available"
                          : "Not available"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
                    <span className="text-[11px] text-emerald-700">
                      Engagement Rate
                    </span>
                    <p className="text-base font-bold text-emerald-800">
                      {formatPercent(
                        calculateEngagementRate(
                          calculateEngagement(selectedContent),
                          selectedContent.views
                        )
                      )}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Last Updated:</span>
                    <span className="font-medium text-slate-800">
                      {formatDateTime(selectedContent.lastUpdated)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sync Status:</span>
                    <span className="font-medium text-slate-800">
                      {selectedContent.syncStatus}
                      {selectedContent.syncError
                        ? ` (${selectedContent.syncError})`
                        : ""}
                    </span>
                  </div>
                </div>

                {selectedComments.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-800">
                      Sample Tracked Comments ({selectedComments.length})
                    </p>
                    <div className="max-h-36 space-y-1.5 overflow-y-auto">
                      {selectedComments.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="text-slate-700 truncate">{c.text}</span>
                          <Badge
                            variant={
                              c.sentiment === "Positive"
                                ? "success"
                                : c.sentiment === "Negative"
                                  ? "danger"
                                  : "secondary"
                            }
                            className="text-[10px] shrink-0"
                          >
                            {c.sentiment}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleManualRefresh(selectedContent.id)}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Simulate Refresh
                  </Button>
                  <Button size="sm" asChild>
                    <a
                      href={selectedContent.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open Original Post
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
