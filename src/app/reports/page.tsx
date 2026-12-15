"use client";

import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Download,
  FileSpreadsheet,
  FolderKanban,
  MessageSquareHeart,
  Users,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import {
  computeCampaignRollup,
  computeInfluencerRollup,
  computePlatformBreakdown,
} from "@/lib/services/analyticsService";
import { downloadCsvReport } from "@/lib/services/exportService";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

type ReportType = "campaign" | "influencer" | "platform" | "sentiment";

export default function ReportsPage() {
  const { store, showToast } = useApp();

  const [selectedCampaignId, setSelectedCampaignId] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [previewType, setPreviewType] = useState<ReportType>("campaign");

  const filteredContents = useMemo(() => {
    return store.contents.filter((c) => {
      if (selectedCampaignId !== "all" && c.campaignId !== selectedCampaignId) {
        return false;
      }
      if (startDate && c.publishedAt < startDate) return false;
      if (endDate && c.publishedAt > endDate) return false;
      return true;
    });
  }, [store.contents, selectedCampaignId, startDate, endDate]);

  const filteredComments = useMemo(() => {
    return store.comments.filter((c) => {
      if (selectedCampaignId !== "all" && c.campaignId !== selectedCampaignId) {
        return false;
      }
      if (startDate && c.createdAt < startDate) return false;
      if (endDate && c.createdAt > endDate) return false;
      return true;
    });
  }, [store.comments, selectedCampaignId, startDate, endDate]);

  const campaignRows = useMemo(() => {
    const targetCampaigns =
      selectedCampaignId === "all"
        ? store.campaigns
        : store.campaigns.filter((c) => c.id === selectedCampaignId);

    return targetCampaigns.map((cmp) => {
      const m = computeCampaignRollup(cmp, filteredContents);
      return {
        Campaign: cmp.name,
        Brand: cmp.brandName,
        Status: cmp.status,
        StartDate: cmp.startDate,
        EndDate: cmp.endDate,
        Influencers: m.totalInfluencers,
        ContentPieces: m.totalContentPieces,
        Views: m.totalViews,
        Likes: m.totalLikes,
        Comments: m.totalComments,
        Shares: m.totalShares,
        TotalEngagement: m.totalEngagement,
        EngagementRatePct: Number(m.engagementRate.toFixed(2)),
      };
    });
  }, [store.campaigns, selectedCampaignId, filteredContents]);

  const influencerRows = useMemo(() => {
    return store.influencers
      .map((inf) => {
        const m = computeInfluencerRollup(inf, filteredContents);
        return {
          Influencer: inf.name,
          Handle: inf.handle,
          Platform: inf.platform,
          Category: inf.category,
          Campaigns: m.campaignCount,
          ContentPieces: m.contentCount,
          Views: m.totalViews,
          Likes: m.totalLikes,
          Comments: m.totalComments,
          EngagementRatePct: Number(m.avgEngagementRate.toFixed(2)),
        };
      })
      .filter((r) => r.ContentPieces > 0);
  }, [store.influencers, filteredContents]);

  const platformRows = useMemo(() => {
    return computePlatformBreakdown(filteredContents).map((p) => ({
      Platform: p.platform,
      ContentPieces: p.contentCount,
      Views: p.views,
      Likes: p.likes,
      Comments: p.comments,
      Shares: p.shares,
      Reach: p.reach ?? "Not available",
      Impressions: p.impressions ?? "Not available",
      Reposts: p.reposts || "Not available",
      TotalEngagement: p.engagement,
      EngagementRatePct: Number(p.engagementRate.toFixed(2)),
    }));
  }, [filteredContents]);

  const sentimentRows = useMemo(() => {
    const cmpMap = new Map(store.campaigns.map((c) => [c.id, c.name]));
    const infMap = new Map(store.influencers.map((i) => [i.id, i.name]));
    return filteredComments.map((c) => ({
      Date: c.createdAt,
      Campaign: cmpMap.get(c.campaignId) ?? "—",
      Influencer: infMap.get(c.influencerId) ?? "—",
      Platform: c.platform,
      Author: c.authorHandle,
      Sentiment: c.sentiment,
      Topic: c.topic,
      Comment: c.text,
    }));
  }, [filteredComments, store.campaigns, store.influencers]);

  const reportDefinitions: Array<{
    type: ReportType;
    title: string;
    description: string;
    icon: React.ElementType;
    rows: Array<Record<string, string | number>>;
    filename: string;
  }> = [
    {
      type: "campaign",
      title: "Campaign Performance Report",
      description: "Campaign-level views, engagement rates, creator counts, and statuses.",
      icon: FolderKanban,
      rows: campaignRows,
      filename: "influenceiq_campaign_performance_report.csv",
    },
    {
      type: "influencer",
      title: "Influencer Performance Report",
      description: "Creator rankings, views, likes, comments, and engagement rate benchmarks.",
      icon: Users,
      rows: influencerRows,
      filename: "influenceiq_influencer_performance_report.csv",
    },
    {
      type: "platform",
      title: "Platform Performance Report",
      description: "Cross-platform comparison across Instagram, YouTube, and X.",
      icon: BarChart3,
      rows: platformRows,
      filename: "influenceiq_platform_performance_report.csv",
    },
    {
      type: "sentiment",
      title: "Sentiment Analysis Report",
      description: "Comment-level sentiment labels, detected topics, and campaign attributions.",
      icon: MessageSquareHeart,
      rows: sentimentRows,
      filename: "influenceiq_sentiment_analysis_report.csv",
    },
  ];

  const activePreview =
    reportDefinitions.find((r) => r.type === previewType) ?? reportDefinitions[0];
  const previewColumns =
    activePreview.rows.length > 0 ? Object.keys(activePreview.rows[0]) : [];

  const handleDownload = (
    filename: string,
    rows: Array<Record<string, string | number>>,
    label: string
  ) => {
    if (rows.length === 0) {
      showToast("No rows to export", "Adjust date or campaign filters.", "warning");
      return;
    }
    downloadCsvReport(filename, rows);
    showToast("Report downloaded", `${label} (${rows.length} rows) exported as CSV.`);
  };

  return (
    <DashboardShell
      title="Reports & CSV Exports"
      subtitle="Generate client-ready CSV reports filtered by campaign and date window"
    >
      <div className="space-y-6">
        {/* Report Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  Campaign Filter
                </label>
                <Select
                  value={selectedCampaignId}
                  onChange={(e) => setSelectedCampaignId(e.target.value)}
                >
                  <option value="all">All Campaigns</option>
                  {store.campaigns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  Start Date
                </label>
                <Input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-medium text-slate-500">
                  End Date
                </label>
                <Input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4 Report Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reportDefinitions.map((rep) => {
            const Icon = rep.icon;
            const isSelected = previewType === rep.type;
            return (
              <Card
                key={rep.type}
                className={
                  isSelected
                    ? "border-indigo-300 ring-2 ring-indigo-500/15"
                    : ""
                }
              >
                <CardHeader className="flex flex-row items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle>{rep.title}</CardTitle>
                      <CardDescription className="mt-1">
                        {rep.description}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge variant="secondary">{rep.rows.length} rows</Badge>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPreviewType(rep.type)}
                  >
                    <FileSpreadsheet className="h-3.5 w-3.5" />
                    Preview Data
                  </Button>
                  <Button
                    size="sm"
                    onClick={() =>
                      handleDownload(rep.filename, rep.rows, rep.title)
                    }
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download CSV
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Live Report Preview Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Preview: {activePreview.title}</CardTitle>
              <CardDescription>
                Showing up to 12 rows of the generated export
              </CardDescription>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                handleDownload(
                  activePreview.filename,
                  activePreview.rows,
                  activePreview.title
                )
              }
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {previewColumns.map((col) => (
                      <th key={col} className="py-3 px-4 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activePreview.rows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={Math.max(1, previewColumns.length)}
                        className="py-10 text-center text-slate-400"
                      >
                        No records match the selected report filters.
                      </td>
                    </tr>
                  ) : (
                    activePreview.rows.slice(0, 12).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70">
                        {previewColumns.map((col) => (
                          <td
                            key={col}
                            className="py-2.5 px-4 text-slate-700 max-w-xs truncate"
                          >
                            {String(row[col])}
                          </td>
                        ))}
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
