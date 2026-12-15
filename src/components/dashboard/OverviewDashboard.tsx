"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Eye,
  FileVideo,
  FolderKanban,
  Heart,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { useApp } from "@/components/providers/AppProvider";
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar";
import {
  computeCategoryBreakdown,
  computeDashboardKPIs,
  computeEngagementBreakdown,
  computePlatformBreakdown,
  computeTimeSeriesFromContents,
  filterContents,
} from "@/lib/services/analyticsService";
import {
  calculateEngagement,
  calculateEngagementRate,
  formatDateShort,
  formatNumber,
  formatPercent,
} from "@/lib/utils/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { Button } from "@/components/ui/button";

const CATEGORY_COLORS = [
  "#6366F1", // Indigo
  "#8B5CF6", // Violet
  "#3B82F6", // Blue
  "#0EA5E9", // Sky
  "#EC4899", // Pink
  "#F59E0B", // Amber
];

export function OverviewDashboard() {
  const { store, filters } = useApp();
  const numMode = store.preferences.numberFormat;

  const filteredContents = useMemo(
    () => filterContents(store.contents, store.influencers, filters),
    [store.contents, store.influencers, filters]
  );

  const kpis = useMemo(
    () => computeDashboardKPIs(filteredContents, store.campaigns, filters),
    [filteredContents, store.campaigns, filters]
  );

  const timeSeries = useMemo(
    () => computeTimeSeriesFromContents(filteredContents),
    [filteredContents]
  );

  const platformData = useMemo(
    () => computePlatformBreakdown(filteredContents),
    [filteredContents]
  );

  const categoryData = useMemo(
    () => computeCategoryBreakdown(filteredContents, store.influencers),
    [filteredContents, store.influencers]
  );

  const engagementBreakdown = useMemo(
    () => computeEngagementBreakdown(filteredContents),
    [filteredContents]
  );

  const topInfluencers = useMemo(() => {
    const infMap = new Map(store.influencers.map((i) => [i.id, i]));
    const cmpMap = new Map(store.campaigns.map((c) => [c.id, c.name]));
    const agg = new Map<
      string,
      {
        influencerId: string;
        views: number;
        likes: number;
        engagement: number;
        campaignNames: Set<string>;
      }
    >();

    for (const item of filteredContents) {
      const current = agg.get(item.influencerId) ?? {
        influencerId: item.influencerId,
        views: 0,
        likes: 0,
        engagement: 0,
        campaignNames: new Set<string>(),
      };
      current.views += item.views;
      current.likes += item.likes;
      current.engagement += calculateEngagement(item);
      const cname = cmpMap.get(item.campaignId);
      if (cname) current.campaignNames.add(cname);
      agg.set(item.influencerId, current);
    }

    return Array.from(agg.values())
      .map((entry) => {
        const inf = infMap.get(entry.influencerId);
        if (!inf) return null;
        return {
          id: inf.id,
          name: inf.name,
          handle: inf.handle,
          platform: inf.platform,
          category: inf.category,
          avatarColor: inf.avatarColor,
          campaignLabel:
            Array.from(entry.campaignNames).slice(0, 2).join(", ") +
            (entry.campaignNames.size > 2
              ? ` +${entry.campaignNames.size - 2}`
              : ""),
          totalViews: entry.views,
          likes: entry.likes,
          engagementRate: calculateEngagementRate(entry.engagement, entry.views),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.totalViews - a.totalViews)
      .slice(0, 8);
  }, [filteredContents, store.influencers, store.campaigns]);

  const kpiCards = [
    {
      label: "Total Campaigns",
      value: formatNumber(kpis.totalCampaigns, "full"),
      growth: kpis.growth.campaigns,
      icon: FolderKanban,
      accent: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Total Influencers",
      value: formatNumber(kpis.totalInfluencers, "full"),
      growth: kpis.growth.influencers,
      icon: Users,
      accent: "bg-violet-50 text-violet-600",
    },
    {
      label: "Total Content Pieces",
      value: formatNumber(kpis.totalContentPieces, "full"),
      growth: kpis.growth.contentPieces,
      icon: FileVideo,
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Views",
      value: formatNumber(kpis.totalViews, numMode),
      growth: kpis.growth.views,
      icon: Eye,
      accent: "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Engagement",
      value: formatNumber(kpis.totalEngagement, numMode),
      growth: kpis.growth.engagement,
      icon: Heart,
      accent: "bg-purple-50 text-purple-600",
    },
    {
      label: "Avg. Engagement Rate",
      value: formatPercent(kpis.avgEngagementRate),
      growth: kpis.growth.engagementRate,
      icon: Activity,
      accent: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Global Filters */}
      <GlobalFilterBar />

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">
                    {kpi.label}
                  </span>
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg ${kpi.accent}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <span className="text-2xl font-bold tracking-tight text-slate-900">
                    {kpi.value}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1 text-[11px]">
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-700">
                    <TrendingUp className="h-3 w-3" />+{kpi.growth.toFixed(1)}%
                  </span>
                  <span className="text-slate-400">vs prev period</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Row 1: A. Performance Over Time + B. Platform Performance */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Campaign Performance Over Time</CardTitle>
              <CardDescription>
                Published content views, likes, and comments across filtered dates
              </CardDescription>
            </div>
            <Badge variant="secondary">{timeSeries.length} active days</Badge>
          </CardHeader>
          <CardContent>
            {timeSeries.length === 0 ? (
              <div className="flex h-72 items-center justify-center text-xs text-slate-400">
                No content performance records match the current filters.
              </div>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={timeSeries}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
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
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 8px 24px rgba(15,23,42,0.08)",
                        fontSize: "12px",
                      }}
                      formatter={(val: number, name: string) => [
                        formatNumber(val, "full"),
                        name,
                      ]}
                      labelFormatter={(label: string) => formatDateShort(label)}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="views"
                      name="Views"
                      stroke="#4F46E5"
                      strokeWidth={2.5}
                      dot={{ r: 3, fill: "#4F46E5" }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="likes"
                      name="Likes"
                      stroke="#8B5CF6"
                      strokeWidth={2}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="comments"
                      name="Comments"
                      stroke="#0EA5E9"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* B. Platform Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Platform Performance</CardTitle>
            <CardDescription>
              Total views & engagement across Instagram, YouTube, and X
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={platformData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="platform"
                    tick={{ fontSize: 11, fill: "#475569" }}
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
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                    formatter={(val: number, name: string) => [
                      formatNumber(val, "full"),
                      name,
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                  <Bar
                    dataKey="views"
                    name="Views"
                    fill="#6366F1"
                    radius={[6, 6, 0, 0]}
                  />
                  <Bar
                    dataKey="engagement"
                    name="Engagement"
                    fill="#3B82F6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2: C. Category Performance + D. Engagement Breakdown */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Influencer Category Performance</CardTitle>
            <CardDescription>
              Share of views across creator niches (Meme Pages, Tech, Lifestyle, etc.)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <div className="flex h-64 items-center justify-center text-xs text-slate-400">
                No category data for selected filters.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="views"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={82}
                        paddingAngle={3}
                      >
                        {categoryData.map((entry, idx) => (
                          <Cell
                            key={entry.category}
                            fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number) => [formatNumber(val, "full"), "Views"]}
                        contentStyle={{
                          borderRadius: "10px",
                          border: "1px solid #E2E8F0",
                          fontSize: "12px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2.5">
                  {categoryData.map((cat, idx) => (
                    <div
                      key={cat.category}
                      className="flex items-center justify-between text-xs rounded-lg px-2.5 py-1.5 bg-slate-50/70"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full shrink-0"
                          style={{
                            backgroundColor:
                              CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
                          }}
                        />
                        <span className="font-medium text-slate-700 truncate">
                          {cat.category}
                        </span>
                      </div>
                      <div className="text-right shrink-0 ml-2">
                        <span className="font-semibold text-slate-900">
                          {formatNumber(cat.views, numMode)}
                        </span>
                        <span className="ml-1.5 text-[11px] text-slate-400">
                          ({cat.contentCount})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* D. Engagement Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Engagement Breakdown</CardTitle>
            <CardDescription>
              Distribution across Likes, Shares, Comments, and Reposts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={engagementBreakdown}
                  layout="vertical"
                  margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis
                    type="number"
                    tickFormatter={(v: number) => formatNumber(v, "compact")}
                    tick={{ fontSize: 11, fill: "#64748B" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={72}
                    tick={{ fontSize: 12, fill: "#334155", fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val: number) => [formatNumber(val, "full"), "Interactions"]}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #E2E8F0",
                      fontSize: "12px",
                    }}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                    {engagementBreakdown.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {engagementBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[11px] font-medium text-slate-500">
                      {item.name}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-slate-900">
                    {formatNumber(item.value, numMode)}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {item.percentage.toFixed(1)}% of total
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* E. Top Performing Influencers Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Top Performing Influencers</CardTitle>
            <CardDescription>
              Ranked by total views within the active filter selection
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/influencers">
              <span>View Directory</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="py-3 pr-4">Influencer</th>
                  <th className="py-3 px-4">Handle</th>
                  <th className="py-3 px-4">Platform</th>
                  <th className="py-3 px-4">Campaign</th>
                  <th className="py-3 px-4 text-right">Total Views</th>
                  <th className="py-3 px-4 text-right">Likes</th>
                  <th className="py-3 pl-4 text-right">Engagement Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {topInfluencers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="py-10 text-center text-xs text-slate-400"
                    >
                      No influencers match the selected filters.
                    </td>
                  </tr>
                ) : (
                  topInfluencers.map((inf, idx) => (
                    <tr
                      key={inf.id}
                      className="group transition-colors hover:bg-slate-50/80"
                    >
                      <td className="py-3 pr-4">
                        <Link
                          href={`/influencers/${inf.id}`}
                          className="flex items-center gap-3"
                        >
                          <span className="w-5 text-xs font-semibold text-slate-400">
                            #{idx + 1}
                          </span>
                          <div
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                            style={{ backgroundColor: inf.avatarColor }}
                          >
                            {inf.name
                              .split(" ")
                              .map((p) => p[0])
                              .join("")
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {inf.name}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              {inf.category}
                            </p>
                          </div>
                        </Link>
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-slate-600">
                        {inf.handle}
                      </td>
                      <td className="py-3 px-4">
                        <PlatformIcon platform={inf.platform} size="sm" showLabel />
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 max-w-[200px] truncate">
                        {inf.campaignLabel || "—"}
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-slate-900">
                        {formatNumber(inf.totalViews, numMode)}
                      </td>
                      <td className="py-3 px-4 text-right text-slate-700">
                        {formatNumber(inf.likes, numMode)}
                      </td>
                      <td className="py-3 pl-4 text-right">
                        <Badge variant="success">
                          {formatPercent(inf.engagementRate)}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
