"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Search, Users } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import { ALL_CATEGORIES, ALL_PLATFORMS } from "@/data/seedData";
import { computeInfluencerRollup } from "@/lib/services/analyticsService";
import { formatNumber, formatPercent, getInitials } from "@/lib/utils/format";
import { InfluencerCategory, Platform } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";

export default function InfluencersPage() {
  const { store } = useApp();
  const numMode = store.preferences.numberFormat;

  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState<"all" | Platform>("all");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | InfluencerCategory
  >("all");
  const [sortBy, setSortBy] = useState<
    "views_desc" | "er_desc" | "likes_desc" | "campaigns_desc" | "name_asc"
  >("views_desc");

  const rows = useMemo(() => {
    return store.influencers
      .map((inf) => ({
        influencer: inf,
        metrics: computeInfluencerRollup(inf, store.contents),
      }))
      .filter(({ influencer }) => {
        if (platformFilter !== "all" && influencer.platform !== platformFilter) {
          return false;
        }
        if (categoryFilter !== "all" && influencer.category !== categoryFilter) {
          return false;
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          return (
            influencer.name.toLowerCase().includes(q) ||
            influencer.handle.toLowerCase().includes(q) ||
            influencer.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case "er_desc":
            return b.metrics.avgEngagementRate - a.metrics.avgEngagementRate;
          case "likes_desc":
            return b.metrics.totalLikes - a.metrics.totalLikes;
          case "campaigns_desc":
            return b.metrics.campaignCount - a.metrics.campaignCount;
          case "name_asc":
            return a.influencer.name.localeCompare(b.influencer.name);
          case "views_desc":
          default:
            return b.metrics.totalViews - a.metrics.totalViews;
        }
      });
  }, [store.influencers, store.contents, search, platformFilter, categoryFilter, sortBy]);

  return (
    <DashboardShell
      title="Influencers Directory"
      subtitle="Compare creator reach, campaign participation, and average engagement rates"
      actions={
        <Badge variant="default" className="hidden sm:inline-flex">
          <Users className="h-3 w-3" />
          {store.influencers.length} Creators
        </Badge>
      }
    >
      <div className="space-y-5">
        {/* Search & Filter Controls */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search by creator name, @handle, or niche..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Select
                value={platformFilter}
                onChange={(e) =>
                  setPlatformFilter(e.target.value as "all" | Platform)
                }
              >
                <option value="all">All Platforms</option>
                {ALL_PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>

              <Select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as "all" | InfluencerCategory)
                }
              >
                <option value="all">All Categories</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
                <Select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                >
                  <option value="views_desc">Sort: Highest Views</option>
                  <option value="er_desc">Sort: Engagement Rate</option>
                  <option value="likes_desc">Sort: Total Likes</option>
                  <option value="campaigns_desc">Sort: Most Campaigns</option>
                  <option value="name_asc">Sort: Name (A–Z)</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Directory Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 pl-5 pr-4">Influencer</th>
                    <th className="py-3.5 px-4">Platform</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4 text-right">Campaigns</th>
                    <th className="py-3.5 px-4 text-right">Content</th>
                    <th className="py-3.5 px-4 text-right">Total Views</th>
                    <th className="py-3.5 px-4 text-right">Total Likes</th>
                    <th className="py-3.5 px-4 text-right">Comments</th>
                    <th className="py-3.5 pl-4 pr-5 text-right">Avg. Eng. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={9}
                        className="py-12 text-center text-xs text-slate-400"
                      >
                        No creators match your active search or filters.
                      </td>
                    </tr>
                  ) : (
                    rows.map(({ influencer, metrics }) => (
                      <tr
                        key={influencer.id}
                        className="group transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3.5 pl-5 pr-4">
                          <Link
                            href={`/influencers/${influencer.id}`}
                            className="flex items-center gap-3"
                          >
                            <div
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-soft"
                              style={{ backgroundColor: influencer.avatarColor }}
                            >
                              {getInitials(influencer.name)}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                                {influencer.name}
                              </p>
                              <p className="text-xs font-mono text-slate-400">
                                {influencer.handle}
                              </p>
                            </div>
                          </Link>
                        </td>
                        <td className="py-3.5 px-4">
                          <PlatformIcon platform={influencer.platform} size="sm" showLabel />
                        </td>
                        <td className="py-3.5 px-4">
                          <Badge variant="secondary">{influencer.category}</Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-800">
                          {metrics.campaignCount}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-800">
                          {metrics.contentCount}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                          {formatNumber(metrics.totalViews, numMode)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-700">
                          {formatNumber(metrics.totalLikes, numMode)}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-700">
                          {formatNumber(metrics.totalComments, numMode)}
                        </td>
                        <td className="py-3.5 pl-4 pr-5 text-right">
                          <Badge variant="success">
                            {formatPercent(metrics.avgEngagementRate)}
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
    </DashboardShell>
  );
}
