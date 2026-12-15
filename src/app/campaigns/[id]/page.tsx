"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Edit3,
  ExternalLink,
  Eye,
  Heart,
  MessageSquare,
  Share2,
  Users,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import {
  computeCampaignRollup,
  computePlatformBreakdown,
  computeTimeSeriesFromContents,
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
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { CampaignFormModal } from "@/components/campaigns/CampaignFormModal";

export default function CampaignDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { store, updateCampaign } = useApp();
  const numMode = store.preferences.numberFormat;
  const [editOpen, setEditOpen] = useState(false);

  const campaign = store.campaigns.find((c) => c.id === params.id);

  const campaignContents = useMemo(
    () => store.contents.filter((c) => c.campaignId === params.id),
    [store.contents, params.id]
  );

  const campaignComments = useMemo(
    () => store.comments.filter((c) => c.campaignId === params.id),
    [store.comments, params.id]
  );

  const rollup = useMemo(
    () =>
      campaign
        ? computeCampaignRollup(campaign, store.contents)
        : null,
    [campaign, store.contents]
  );

  const platformDist = useMemo(
    () => computePlatformBreakdown(campaignContents),
    [campaignContents]
  );

  const timeSeries = useMemo(
    () => computeTimeSeriesFromContents(campaignContents),
    [campaignContents]
  );

  const campaignInfluencers = useMemo(() => {
    const infMap = new Map(store.influencers.map((i) => [i.id, i]));
    const grouped = new Map<
      string,
      { views: number; likes: number; comments: number; pieces: number; engagement: number }
    >();
    for (const item of campaignContents) {
      const cur = grouped.get(item.influencerId) ?? {
        views: 0,
        likes: 0,
        comments: 0,
        pieces: 0,
        engagement: 0,
      };
      cur.views += item.views;
      cur.likes += item.likes;
      cur.comments += item.comments;
      cur.pieces += 1;
      cur.engagement += calculateEngagement(item);
      grouped.set(item.influencerId, cur);
    }

    return Array.from(grouped.entries())
      .map(([infId, stats]) => {
        const inf = infMap.get(infId);
        if (!inf) return null;
        return {
          influencer: inf,
          ...stats,
          er: calculateEngagementRate(stats.engagement, stats.views),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => b.views - a.views);
  }, [campaignContents, store.influencers]);

  const sentimentSummary = useMemo(() => {
    const total = campaignComments.length;
    const pos = campaignComments.filter((c) => c.sentiment === "Positive").length;
    const neg = campaignComments.filter((c) => c.sentiment === "Negative").length;
    const neu = campaignComments.filter((c) => c.sentiment === "Neutral").length;
    return {
      total,
      posPct: total > 0 ? Math.round((pos / total) * 100) : 0,
      negPct: total > 0 ? Math.round((neg / total) * 100) : 0,
      neuPct: total > 0 ? Math.round((neu / total) * 100) : 0,
    };
  }, [campaignComments]);

  if (!campaign || !rollup) {
    return (
      <DashboardShell title="Campaign Not Found">
        <Card>
          <CardContent className="p-10 text-center space-y-4">
            <p className="text-sm text-slate-600">
              This campaign could not be found or was deleted.
            </p>
            <Button onClick={() => router.push("/campaigns")}>
              Back to Campaigns
            </Button>
          </CardContent>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title={campaign.name}
      subtitle={`${campaign.brandName} · ${formatDateShort(campaign.startDate)} – ${formatDateShort(campaign.endDate)}`}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/campaigns">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Campaigns</span>
            </Link>
          </Button>
          <Button size="sm" onClick={() => setEditOpen(true)}>
            <Edit3 className="h-3.5 w-3.5" />
            <span>Edit Campaign</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Campaign Overview Banner */}
        <Card>
          <CardContent className="p-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2.5 flex-wrap">
                <Badge
                  variant={
                    campaign.status === "Active"
                      ? "success"
                      : campaign.status === "Completed"
                        ? "blue"
                        : campaign.status === "Paused"
                          ? "warning"
                          : "secondary"
                  }
                >
                  {campaign.status}
                </Badge>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDateShort(campaign.startDate)} to{" "}
                  {formatDateShort(campaign.endDate)}
                </span>
                {typeof campaign.budget === "number" && campaign.budget > 0 && (
                  <span className="text-xs font-medium text-slate-600">
                    Budget: ${campaign.budget.toLocaleString()}
                  </span>
                )}
              </div>
              <p className="text-sm font-medium text-slate-800">
                {campaign.objective || "Influencer awareness and engagement campaign."}
              </p>
              {campaign.description && (
                <p className="text-xs text-slate-500">{campaign.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Eye className="h-3 w-3 text-indigo-500" /> Views
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatNumber(rollup.totalViews, numMode)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Heart className="h-3 w-3 text-rose-500" /> Engagement
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatNumber(rollup.totalEngagement, numMode)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Users className="h-3 w-3 text-violet-500" /> Creators
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {rollup.totalInfluencers}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Share2 className="h-3 w-3 text-blue-500" /> Avg. ER
                </span>
                <p className="mt-1 text-lg font-bold text-emerald-700">
                  {formatPercent(rollup.engagementRate)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Analytics & Platform Distribution */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Campaign Analytics Trend</CardTitle>
              <CardDescription>
                Daily views and likes across published campaign assets
              </CardDescription>
            </CardHeader>
            <CardContent>
              {timeSeries.length === 0 ? (
                <div className="flex h-64 items-center justify-center text-xs text-slate-400">
                  No content published for this campaign yet.
                </div>
              ) : (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timeSeries}>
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
                      />
                      <Line
                        type="monotone"
                        dataKey="views"
                        name="Views"
                        stroke="#4F46E5"
                        strokeWidth={2.5}
                      />
                      <Line
                        type="monotone"
                        dataKey="likes"
                        name="Likes"
                        stroke="#8B5CF6"
                        strokeWidth={2}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Platform Distribution</CardTitle>
              <CardDescription>Views & Sentiment Breakdown</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformDist}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis dataKey="platform" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis
                      tickFormatter={(v: number) => formatNumber(v, "compact")}
                      tick={{ fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [formatNumber(val, "full"), "Views"]}
                    />
                    <Bar dataKey="views" fill="#6366F1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Sentiment Summary */}
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                  <span className="inline-flex items-center gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-indigo-600" />
                    Sentiment Summary
                  </span>
                  <span className="text-[11px] font-normal text-slate-500">
                    {sentimentSummary.total} comments
                  </span>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="bg-emerald-500"
                    style={{ width: `${sentimentSummary.posPct}%` }}
                  />
                  <div
                    className="bg-slate-400"
                    style={{ width: `${sentimentSummary.neuPct}%` }}
                  />
                  <div
                    className="bg-rose-500"
                    style={{ width: `${sentimentSummary.negPct}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-medium">
                  <span className="text-emerald-700">
                    Positive {sentimentSummary.posPct}%
                  </span>
                  <span className="text-slate-600">
                    Neutral {sentimentSummary.neuPct}%
                  </span>
                  <span className="text-rose-600">
                    Negative {sentimentSummary.negPct}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Influencer List */}
        <Card>
          <CardHeader>
            <CardTitle>Participating Influencers ({campaignInfluencers.length})</CardTitle>
            <CardDescription>
              Creators contributing content to {campaign.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-4">Influencer</th>
                    <th className="py-2.5 px-4">Platform</th>
                    <th className="py-2.5 px-4">Category</th>
                    <th className="py-2.5 px-4 text-right">Pieces</th>
                    <th className="py-2.5 px-4 text-right">Views</th>
                    <th className="py-2.5 px-4 text-right">Likes</th>
                    <th className="py-2.5 pl-4 text-right">Eng. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {campaignInfluencers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-xs text-slate-400">
                        No influencers assigned yet. Import content via Excel/CSV to link creators.
                      </td>
                    </tr>
                  ) : (
                    campaignInfluencers.map((row) => (
                      <tr key={row.influencer.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 pr-4">
                          <Link
                            href={`/influencers/${row.influencer.id}`}
                            className="font-semibold text-slate-900 hover:text-indigo-600"
                          >
                            {row.influencer.name}
                          </Link>
                          <p className="text-xs font-mono text-slate-400">
                            {row.influencer.handle}
                          </p>
                        </td>
                        <td className="py-2.5 px-4">
                          <PlatformIcon platform={row.influencer.platform} size="sm" showLabel />
                        </td>
                        <td className="py-2.5 px-4">
                          <Badge variant="secondary">{row.influencer.category}</Badge>
                        </td>
                        <td className="py-2.5 px-4 text-right">{row.pieces}</td>
                        <td className="py-2.5 px-4 text-right font-semibold">
                          {formatNumber(row.views, numMode)}
                        </td>
                        <td className="py-2.5 px-4 text-right">
                          {formatNumber(row.likes, numMode)}
                        </td>
                        <td className="py-2.5 pl-4 text-right">
                          <Badge variant="success">{formatPercent(row.er)}</Badge>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Content Performance Table */}
        <Card>
          <CardHeader>
            <CardTitle>Content Performance ({campaignContents.length})</CardTitle>
            <CardDescription>
              All tracked deliverables for this campaign
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-4">Content</th>
                    <th className="py-2.5 px-4">Platform</th>
                    <th className="py-2.5 px-4">Format</th>
                    <th className="py-2.5 px-4 text-right">Views</th>
                    <th className="py-2.5 px-4 text-right">Likes</th>
                    <th className="py-2.5 px-4 text-right">Comments</th>
                    <th className="py-2.5 pl-4 text-right">Live URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {campaignContents.map((cnt) => (
                    <tr key={cnt.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-4 font-medium text-slate-900 max-w-xs truncate">
                        {cnt.title}
                      </td>
                      <td className="py-2.5 px-4">
                        <PlatformIcon platform={cnt.platform} size="sm" showLabel />
                      </td>
                      <td className="py-2.5 px-4">
                        <Badge variant="secondary">{cnt.contentFormat}</Badge>
                      </td>
                      <td className="py-2.5 px-4 text-right font-semibold">
                        {formatNumber(cnt.views, numMode)}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        {formatNumber(cnt.likes, numMode)}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        {formatNumber(cnt.comments, numMode)}
                      </td>
                      <td className="py-2.5 pl-4 text-right">
                        <a
                          href={cnt.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          <span>Open</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <CampaignFormModal
        open={editOpen}
        onOpenChange={setEditOpen}
        initialCampaign={campaign}
        onSave={(values) => updateCampaign(campaign.id, values)}
      />
    </DashboardShell>
  );
}
