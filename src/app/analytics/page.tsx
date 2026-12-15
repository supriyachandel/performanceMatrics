"use client";

import React, { useMemo, useState } from "react";
import {
  Info,
  RefreshCw,
  TrendingUp,
  History,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar";
import { useApp } from "@/components/providers/AppProvider";
import {
  computeCampaignRollup,
  computePlatformBreakdown,
  filterContents,
  filterSnapshots,
} from "@/lib/services/analyticsService";
import { formatDateShort, formatDateTime, formatNumber, formatPercent } from "@/lib/utils/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function AnalyticsPage() {
  const { store, filters, isRefreshing, refreshAllData } = useApp();
  const numMode = store.preferences.numberFormat;

  const [historyRange, setHistoryRange] = useState<
    "7d" | "30d" | "90d" | "custom"
  >("30d");
  const [histStart, setHistStart] = useState("");
  const [histEnd, setHistEnd] = useState("");

  const filteredContents = useMemo(
    () => filterContents(store.contents, store.influencers, filters),
    [store.contents, store.influencers, filters]
  );

  const platformStats = useMemo(
    () => computePlatformBreakdown(filteredContents),
    [filteredContents]
  );

  const campaignComparison = useMemo(() => {
    return store.campaigns
      .map((cmp) => {
        const rollup = computeCampaignRollup(cmp, filteredContents);
        return {
          name: cmp.name.length > 20 ? `${cmp.name.slice(0, 18)}…` : cmp.name,
          fullName: cmp.name,
          views: rollup.totalViews,
          engagement: rollup.totalEngagement,
          engagementRate: Number(rollup.engagementRate.toFixed(2)),
        };
      })
      .filter((row) => row.views > 0);
  }, [store.campaigns, filteredContents]);

  const historicalSeries = useMemo(
    () =>
      filterSnapshots(store.snapshots, historyRange, histStart, histEnd),
    [store.snapshots, historyRange, histStart, histEnd]
  );

  const ig = platformStats.find((p) => p.platform === "Instagram")!;
  const yt = platformStats.find((p) => p.platform === "YouTube")!;
  const xPlatform = platformStats.find((p) => p.platform === "X")!;

  return (
    <DashboardShell
      title="Platform & Historical Analytics"
      subtitle="Deep-dive platform metrics, campaign comparisons, and historical performance snapshots"
    >
      <div className="space-y-6">
        <GlobalFilterBar />

        {/* Prototype Metrics Disclaimer */}
        <div className="flex items-start gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-950">
          <Info className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
          <div>
            <strong>Prototype Sample Data Notice:</strong> All platform metrics
            below are calculated from sample or imported prototype data. Real
            social media APIs (Meta Graph, YouTube Data, X API v2) are not
            connected yet. Where platform-specific metrics are unavailable in the
            current slice, <code className="font-semibold">Not available</code> is
            explicitly shown rather than fabricated.
          </div>
        </div>

        {/* Dedicated Platform Metric Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Instagram Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2.5">
                <PlatformIcon platform="Instagram" size="md" />
                <div>
                  <CardTitle>Instagram</CardTitle>
                  <CardDescription>{ig.contentCount} content pieces</CardDescription>
                </div>
              </div>
              <Badge variant="success">{formatPercent(ig.engagementRate)} ER</Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Views</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(ig.views, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Reach</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {ig.reach !== null
                    ? formatNumber(ig.reach, numMode)
                    : "Not available"}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Likes</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(ig.likes, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Comments</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(ig.comments, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Shares</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(ig.shares, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Saves</span>
                <p className="mt-0.5 text-sm font-medium text-slate-400">
                  Not available
                </p>
              </div>
            </CardContent>
          </Card>

          {/* YouTube Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2.5">
                <PlatformIcon platform="YouTube" size="md" />
                <div>
                  <CardTitle>YouTube</CardTitle>
                  <CardDescription>{yt.contentCount} videos & shorts</CardDescription>
                </div>
              </div>
              <Badge variant="success">{formatPercent(yt.engagementRate)} ER</Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Views</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(yt.views, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Likes</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(yt.likes, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Comments</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(yt.comments, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Shares (where available)</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {yt.shares > 0
                    ? formatNumber(yt.shares, numMode)
                    : "Not available"}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Avg. Watch Time</span>
                <p className="mt-0.5 text-sm font-medium text-slate-400">
                  Not available
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Engagement Rate</span>
                <p className="mt-0.5 text-sm font-bold text-emerald-700">
                  {formatPercent(yt.engagementRate)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* X Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <div className="flex items-center gap-2.5">
                <PlatformIcon platform="X" size="md" />
                <div>
                  <CardTitle>X (Twitter)</CardTitle>
                  <CardDescription>
                    {xPlatform.contentCount} posts & threads
                  </CardDescription>
                </div>
              </div>
              <Badge variant="success">
                {formatPercent(xPlatform.engagementRate)} ER
              </Badge>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Views</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(xPlatform.views, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Impressions (where avail.)</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {xPlatform.impressions !== null
                    ? formatNumber(xPlatform.impressions, numMode)
                    : "Not available"}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Likes</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {formatNumber(xPlatform.likes, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Reposts</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {xPlatform.reposts > 0
                    ? formatNumber(xPlatform.reposts, numMode)
                    : "Not available"}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Replies</span>
                <p className="mt-0.5 text-sm font-bold text-slate-900">
                  {xPlatform.replies > 0
                    ? formatNumber(xPlatform.replies, numMode)
                    : formatNumber(xPlatform.comments, numMode)}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-2.5">
                <span className="text-slate-500">Engagement Rate</span>
                <p className="mt-0.5 text-sm font-bold text-emerald-700">
                  {formatPercent(xPlatform.engagementRate)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Platform Comparison & Campaign-Level Comparison Charts */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Platform Comparison</CardTitle>
              <CardDescription>
                Likes, Comments, and Shares side-by-side across networks
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="platform" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v: number) => formatNumber(v, "compact")}
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number, name: string) => [
                        formatNumber(val, "full"),
                        name,
                      ]}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="likes" name="Likes" fill="#6366F1" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="shares" name="Shares" fill="#3B82F6" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="comments" name="Comments" fill="#8B5CF6" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Campaign-Level Comparison</CardTitle>
              <CardDescription>
                Views and Engagement volume across active & completed campaigns
              </CardDescription>
            </CardHeader>
            <CardContent>
              {campaignComparison.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-xs text-slate-400">
                  No campaigns match the active global filters.
                </div>
              ) : (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={campaignComparison}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis
                        tickFormatter={(v: number) => formatNumber(v, "compact")}
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(val: number, name: string) => [
                          formatNumber(val, "full"),
                          name,
                        ]}
                      />
                      <Legend wrapperStyle={{ fontSize: "12px" }} />
                      <Bar dataKey="views" name="Views" fill="#4F46E5" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="engagement" name="Engagement" fill="#0EA5E9" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Historical Performance Tracking Section */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <History className="h-4 w-4 text-indigo-600" />
                Historical Performance Tracking
              </CardTitle>
              <CardDescription>
                Daily cumulative snapshots. Triggering Demo Refresh appends a new
                snapshot without overwriting history.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-40">
                <Select
                  value={historyRange}
                  onChange={(e) =>
                    setHistoryRange(e.target.value as typeof historyRange)
                  }
                >
                  <option value="7d">Last 7 days</option>
                  <option value="30d">Last 30 days</option>
                  <option value="90d">Last 90 days</option>
                  <option value="custom">Custom range</option>
                </Select>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refreshAllData()}
                disabled={isRefreshing}
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                />
                Append New Snapshot
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-5">
            {historyRange === "custom" && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3 border border-slate-100">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-600">From:</span>
                  <Input
                    type="date"
                    className="h-8 w-40 text-xs"
                    value={histStart}
                    onChange={(e) => setHistStart(e.target.value)}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-600">To:</span>
                  <Input
                    type="date"
                    className="h-8 w-40 text-xs"
                    value={histEnd}
                    onChange={(e) => setHistEnd(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={historicalSeries}
                  margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#4F46E5" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="engGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(v: string) => formatDateShort(v).replace(/, \d{4}/, "")}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tickFormatter={(v: number) => formatNumber(v, "compact")}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: number, name: string) => [
                      formatNumber(val, "full"),
                      name,
                    ]}
                    labelFormatter={(label: string) => formatDateShort(label)}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Area
                    type="monotone"
                    dataKey="views"
                    name="Views"
                    stroke="#4F46E5"
                    strokeWidth={2.2}
                    fillOpacity={1}
                    fill="url(#viewsGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="engagement"
                    name="Engagement"
                    stroke="#0EA5E9"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#engGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="likes"
                    name="Likes"
                    stroke="#8B5CF6"
                    strokeWidth={1.8}
                    fillOpacity={0}
                  />
                  <Area
                    type="monotone"
                    dataKey="comments"
                    name="Comments"
                    stroke="#10B981"
                    strokeWidth={1.8}
                    fillOpacity={0}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Recent Snapshot Audit Log */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <TrendingUp className="h-3.5 w-3.5 text-indigo-600" />
                  Saved Snapshots ({store.snapshots.length} total recorded)
                </h4>
                <span className="text-[11px] text-slate-400">
                  Showing latest 5 snapshots
                </span>
              </div>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                      <th className="py-2 px-3">Recorded At</th>
                      <th className="py-2 px-3">Source</th>
                      <th className="py-2 px-3 text-right">Views</th>
                      <th className="py-2 px-3 text-right">Likes</th>
                      <th className="py-2 px-3 text-right">Comments</th>
                      <th className="py-2 px-3 text-right">Total Engagement</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {[...store.snapshots]
                      .reverse()
                      .slice(0, 5)
                      .map((snap) => (
                        <tr key={snap.id}>
                          <td className="py-2 px-3 font-medium text-slate-700">
                            {formatDateTime(snap.timestamp)}
                          </td>
                          <td className="py-2 px-3">
                            <Badge
                              variant={
                                snap.source === "manual_refresh"
                                  ? "purple"
                                  : "secondary"
                              }
                              className="text-[10px]"
                            >
                              {snap.source === "manual_refresh"
                                ? "Demo Refresh"
                                : "Seed Snapshot"}
                            </Badge>
                          </td>
                          <td className="py-2 px-3 text-right font-semibold">
                            {formatNumber(snap.views, numMode)}
                          </td>
                          <td className="py-2 px-3 text-right">
                            {formatNumber(snap.likes, numMode)}
                          </td>
                          <td className="py-2 px-3 text-right">
                            {formatNumber(snap.comments, numMode)}
                          </td>
                          <td className="py-2 px-3 text-right font-semibold text-indigo-700">
                            {formatNumber(snap.engagement, numMode)}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
