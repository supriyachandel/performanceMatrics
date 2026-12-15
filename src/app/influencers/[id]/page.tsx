"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ExternalLink,
  Eye,
  Heart,
  MapPin,
  MessageSquare,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import { computeInfluencerRollup } from "@/lib/services/analyticsService";
import {
  calculateEngagement,
  calculateEngagementRate,
  formatDateShort,
  formatNumber,
  formatPercent,
  getInitials,
} from "@/lib/utils/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/ui/platform-icon";

export default function InfluencerDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { store } = useApp();
  const numMode = store.preferences.numberFormat;

  const influencer = store.influencers.find((i) => i.id === params.id);

  const creatorContents = useMemo(
    () => store.contents.filter((c) => c.influencerId === params.id),
    [store.contents, params.id]
  );

  const creatorComments = useMemo(
    () => store.comments.filter((c) => c.influencerId === params.id),
    [store.comments, params.id]
  );

  const rollup = useMemo(
    () =>
      influencer
        ? computeInfluencerRollup(influencer, store.contents)
        : null,
    [influencer, store.contents]
  );

  const associatedCampaigns = useMemo(() => {
    const cmpMap = new Map(store.campaigns.map((c) => [c.id, c]));
    const grouped = new Map<
      string,
      { pieces: number; views: number; likes: number; engagement: number }
    >();
    for (const item of creatorContents) {
      const cur = grouped.get(item.campaignId) ?? {
        pieces: 0,
        views: 0,
        likes: 0,
        engagement: 0,
      };
      cur.pieces += 1;
      cur.views += item.views;
      cur.likes += item.likes;
      cur.engagement += calculateEngagement(item);
      grouped.set(item.campaignId, cur);
    }

    return Array.from(grouped.entries())
      .map(([cmpId, stats]) => {
        const cmp = cmpMap.get(cmpId);
        if (!cmp) return null;
        return {
          campaign: cmp,
          ...stats,
          er: calculateEngagementRate(stats.engagement, stats.views),
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [creatorContents, store.campaigns]);

  if (!influencer || !rollup) {
    return (
      <DashboardShell title="Influencer Not Found">
        <Card>
          <CardContent className="p-10 text-center space-y-4">
            <p className="text-sm text-slate-600">
              This influencer profile could not be found.
            </p>
            <Button onClick={() => router.push("/influencers")}>
              Back to Directory
            </Button>
          </CardContent>
        </Card>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title={influencer.name}
      subtitle={`${influencer.handle} · ${influencer.platform} · ${influencer.category}`}
      actions={
        <Button variant="outline" size="sm" asChild>
          <Link href="/influencers">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Influencers</span>
          </Link>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Profile Header Card */}
        <Card>
          <CardContent className="p-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-card"
                style={{ backgroundColor: influencer.avatarColor }}
              >
                {getInitials(influencer.name)}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    {influencer.name}
                  </h2>
                  <PlatformIcon platform={influencer.platform} size="sm" showLabel />
                  <Badge variant="purple">{influencer.category}</Badge>
                </div>
                <p className="text-xs font-mono text-slate-500">
                  {influencer.handle} ·{" "}
                  <span className="inline-flex items-center gap-1 font-sans">
                    <Users className="h-3 w-3" />{" "}
                    {formatNumber(influencer.followers, numMode)} followers
                  </span>
                  {influencer.location && (
                    <span className="ml-2 inline-flex items-center gap-1 font-sans">
                      <MapPin className="h-3 w-3" /> {influencer.location}
                    </span>
                  )}
                </p>
                {influencer.bio && (
                  <p className="text-xs text-slate-600 max-w-xl">{influencer.bio}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Eye className="h-3 w-3 text-indigo-500" /> Total Views
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatNumber(rollup.totalViews, numMode)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Heart className="h-3 w-3 text-rose-500" /> Total Likes
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatNumber(rollup.totalLikes, numMode)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <MessageSquare className="h-3 w-3 text-blue-500" /> Comments
                </span>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatNumber(rollup.totalComments, numMode)}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                <span className="text-[11px] text-slate-500">Avg. Eng. Rate</span>
                <p className="mt-1 text-lg font-bold text-emerald-700">
                  {formatPercent(rollup.avgEngagementRate)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Associated Campaigns */}
        <Card>
          <CardHeader>
            <CardTitle>
              Associated Campaigns ({associatedCampaigns.length})
            </CardTitle>
            <CardDescription>
              Campaigns featuring {influencer.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-4">Campaign</th>
                    <th className="py-2.5 px-4">Brand</th>
                    <th className="py-2.5 px-4">Status</th>
                    <th className="py-2.5 px-4 text-right">Pieces</th>
                    <th className="py-2.5 px-4 text-right">Views</th>
                    <th className="py-2.5 px-4 text-right">Likes</th>
                    <th className="py-2.5 pl-4 text-right">Eng. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {associatedCampaigns.map((row) => (
                    <tr key={row.campaign.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-4">
                        <Link
                          href={`/campaigns/${row.campaign.id}`}
                          className="font-semibold text-slate-900 hover:text-indigo-600"
                        >
                          {row.campaign.name}
                        </Link>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-600">
                        {row.campaign.brandName}
                      </td>
                      <td className="py-2.5 px-4">
                        <Badge variant="secondary">{row.campaign.status}</Badge>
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
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Content Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Content Performance ({creatorContents.length})</CardTitle>
            <CardDescription>
              All tracked posts, videos, reels, and threads by {influencer.name}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-4">Content Title</th>
                    <th className="py-2.5 px-4">Format</th>
                    <th className="py-2.5 px-4">Published</th>
                    <th className="py-2.5 px-4 text-right">Views</th>
                    <th className="py-2.5 px-4 text-right">Likes</th>
                    <th className="py-2.5 px-4 text-right">Comments</th>
                    <th className="py-2.5 px-4 text-right">Shares</th>
                    <th className="py-2.5 pl-4 text-right">Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {creatorContents.map((cnt) => (
                    <tr key={cnt.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-4 font-medium text-slate-900 max-w-xs truncate">
                        {cnt.title}
                      </td>
                      <td className="py-2.5 px-4">
                        <Badge variant="secondary">{cnt.contentFormat}</Badge>
                      </td>
                      <td className="py-2.5 px-4 text-xs text-slate-500">
                        {formatDateShort(cnt.publishedAt)}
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
                      <td className="py-2.5 px-4 text-right">
                        {formatNumber(cnt.shares, numMode)}
                      </td>
                      <td className="py-2.5 pl-4 text-right">
                        <a
                          href={cnt.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-800"
                        >
                          Open <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Creator Audience Sentiment Sample */}
        {creatorComments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Audience Comments ({creatorComments.length})</CardTitle>
              <CardDescription>
                Sample comments analyzed on {influencer.name}&apos;s campaign posts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {creatorComments.slice(0, 6).map((cmt) => (
                <div
                  key={cmt.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-semibold text-slate-700">
                      {cmt.authorHandle}
                    </span>
                    <p className="mt-0.5 text-slate-700">{cmt.text}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="secondary">{cmt.topic}</Badge>
                    <Badge
                      variant={
                        cmt.sentiment === "Positive"
                          ? "success"
                          : cmt.sentiment === "Negative"
                            ? "danger"
                            : "secondary"
                      }
                    >
                      {cmt.sentiment}
                    </Badge>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
