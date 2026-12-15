"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  MessageSquareHeart,
  Search,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { GlobalFilterBar } from "@/components/filters/GlobalFilterBar";
import { useApp } from "@/components/providers/AppProvider";
import { filterComments } from "@/lib/services/analyticsService";
import { generateSentimentInsights } from "@/lib/services/aiSentimentService";
import { AISentimentInsight, SentimentLabel } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatDateTime } from "@/lib/utils/format";

const SENTIMENT_COLORS = {
  Positive: "#10B981",
  Neutral: "#94A3B8",
  Negative: "#EF4444",
};

export default function SentimentPage() {
  const { store, filters, showToast } = useApp();

  const [sentimentFilter, setSentimentFilter] = useState<"all" | SentimentLabel>(
    "all"
  );
  const [search, setSearch] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsights, setAiInsights] = useState<AISentimentInsight | null>(null);

  const campaignMap = useMemo(
    () => new Map(store.campaigns.map((c) => [c.id, c.name])),
    [store.campaigns]
  );
  const influencerMap = useMemo(
    () => new Map(store.influencers.map((i) => [i.id, i])),
    [store.influencers]
  );

  const filteredComments = useMemo(
    () =>
      filterComments(
        store.comments,
        store.influencers,
        store.contents,
        filters
      ),
    [store.comments, store.influencers, store.contents, filters]
  );

  const stats = useMemo(() => {
    const total = filteredComments.length;
    const positive = filteredComments.filter((c) => c.sentiment === "Positive").length;
    const negative = filteredComments.filter((c) => c.sentiment === "Negative").length;
    const neutral = filteredComments.filter((c) => c.sentiment === "Neutral").length;

    const posPct = total > 0 ? Math.round((positive / total) * 100) : 0;
    const negPct = total > 0 ? Math.round((negative / total) * 100) : 0;
    const neuPct = total > 0 ? Math.max(0, 100 - posPct - negPct) : 0;

    return {
      total,
      positive,
      negative,
      neutral,
      posPct,
      negPct,
      neuPct,
      chartData: [
        { name: "Positive", value: positive, color: SENTIMENT_COLORS.Positive },
        { name: "Neutral", value: neutral, color: SENTIMENT_COLORS.Neutral },
        { name: "Negative", value: negative, color: SENTIMENT_COLORS.Negative },
      ].filter((d) => d.value > 0),
    };
  }, [filteredComments]);

  const displayedComments = useMemo(() => {
    return filteredComments.filter((c) => {
      if (sentimentFilter !== "all" && c.sentiment !== sentimentFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const cmpName = campaignMap.get(c.campaignId)?.toLowerCase() ?? "";
        const infName = influencerMap.get(c.influencerId)?.name.toLowerCase() ?? "";
        return (
          c.text.toLowerCase().includes(q) ||
          c.topic.toLowerCase().includes(q) ||
          cmpName.includes(q) ||
          infName.includes(q)
        );
      }
      return true;
    });
  }, [filteredComments, sentimentFilter, search, campaignMap, influencerMap]);

  const handleGenerateInsights = async (silent = false) => {
    setAiLoading(true);
    const result = await generateSentimentInsights(
      filteredComments,
      store.campaigns
    );
    setAiInsights(result);
    setAiLoading(false);
    if (!silent) {
      showToast(
        "AI Insights Generated (Demo)",
        `Synthesized sentiment themes across ${filteredComments.length} filtered comments.`
      );
    }
  };

  useEffect(() => {
    void handleGenerateInsights(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredComments.length]);

  return (
    <DashboardShell
      title="AI Sentiment Analysis"
      subtitle="Simulated NLP classification, topic clustering, and audience sentiment insights"
      actions={
        <Button
          size="sm"
          onClick={() => void handleGenerateInsights(false)}
          disabled={aiLoading}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>{aiLoading ? "Analyzing..." : "Generate AI Insights"}</span>
        </Button>
      }
    >
      <div className="space-y-6">
        <GlobalFilterBar />

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-4">
              <span className="text-xs font-medium text-slate-500">
                Total Comments Analyzed
              </span>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {stats.total}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                Simulated sample comments matching filters
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <span className="text-xs font-medium text-slate-500">
                Positive Sentiment
              </span>
              <p className="mt-2 text-2xl font-bold text-emerald-600">
                {stats.posPct}%
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {stats.positive} favorable comments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <span className="text-xs font-medium text-slate-500">
                Neutral Sentiment
              </span>
              <p className="mt-2 text-2xl font-bold text-slate-700">
                {stats.neuPct}%
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {stats.neutral} questions & neutral remarks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <span className="text-xs font-medium text-slate-500">
                Negative Sentiment
              </span>
              <p className="mt-2 text-2xl font-bold text-rose-600">
                {stats.negPct}%
              </p>
              <p className="mt-1 text-[11px] text-slate-400">
                {stats.negative} critical comments
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Donut Chart + AI Generated Summary Card */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Sentiment Distribution</CardTitle>
              <CardDescription>
                Positive, Neutral, and Negative audience split
              </CardDescription>
            </CardHeader>
            <CardContent>
              {stats.chartData.length === 0 ? (
                <div className="flex h-60 items-center justify-center text-xs text-slate-400">
                  No comments match the active filters.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="h-52 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.chartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={52}
                          outerRadius={80}
                          paddingAngle={3}
                        >
                          {stats.chartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-lg bg-emerald-50 p-2">
                      <span className="block font-bold text-emerald-700">
                        {stats.posPct}%
                      </span>
                      <span className="text-[11px] text-emerald-600">Positive</span>
                    </div>
                    <div className="rounded-lg bg-slate-100 p-2">
                      <span className="block font-bold text-slate-700">
                        {stats.neuPct}%
                      </span>
                      <span className="text-[11px] text-slate-500">Neutral</span>
                    </div>
                    <div className="rounded-lg bg-rose-50 p-2">
                      <span className="block font-bold text-rose-700">
                        {stats.negPct}%
                      </span>
                      <span className="text-[11px] text-rose-600">Negative</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Generated Summary Card */}
          <Card className="lg:col-span-2 border-indigo-200/80 bg-gradient-to-br from-white via-white to-indigo-50/40">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-indigo-950">
                    <MessageSquareHeart className="h-4 w-4 text-indigo-600" />
                    AI Audience Intelligence Summary
                  </CardTitle>
                  <Badge variant="purple" className="text-[10px]">
                    Mock AI Service
                  </Badge>
                </div>
                <CardDescription>
                  Modular sentiment synthesis ready for server-side OpenAI integration
                </CardDescription>
              </div>
              <Button
                size="sm"
                onClick={() => void handleGenerateInsights(false)}
                disabled={aiLoading}
              >
                <Sparkles className="h-3.5 w-3.5" />
                {aiLoading ? "Generating..." : "Generate AI Insights"}
              </Button>
            </CardHeader>

            <CardContent className="space-y-4">
              {aiInsights ? (
                <>
                  <div className="rounded-xl border border-indigo-100 bg-white p-4 shadow-soft">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
                        Overall Audience Sentiment
                      </span>
                      <Badge variant="default">
                        Health Score: {aiInsights.sentimentScore}/100
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {aiInsights.overallSentimentSummary}
                    </p>
                    <p className="mt-2 text-[10px] text-slate-400">
                      Generated {formatDateTime(aiInsights.generatedAt)} · Processed
                      client-side via modular mock service (no API keys exposed)
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5 space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
                        <ThumbsUp className="h-3.5 w-3.5" />
                        Most Appreciated Features
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {aiInsights.mostAppreciatedFeatures.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-3.5 space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800">
                        <AlertCircle className="h-3.5 w-3.5" />
                        Common Complaints
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {aiInsights.commonComplaints.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-500 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3.5 space-y-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800">
                        <HelpCircle className="h-3.5 w-3.5" />
                        Recurring Audience Questions
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {aiInsights.recurringQuestions.map((item, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-500 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </div>

        {/* Campaign-Level & Platform-Wise Sentiment Comparison */}
        {aiInsights && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Campaign-Level Sentiment Summary</CardTitle>
                <CardDescription>
                  Net positive vs. critical sentiment per campaign
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {aiInsights.campaignSummaries.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No campaign sentiment data in current filter scope.
                  </p>
                ) : (
                  aiInsights.campaignSummaries.map((cs) => (
                    <div
                      key={cs.campaignName}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          {cs.campaignName}
                        </span>
                        <span className="text-[11px] font-medium text-emerald-700">
                          {cs.positivePct}% Positive
                        </span>
                      </div>
                      <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="bg-emerald-500"
                          style={{ width: `${cs.positivePct}%` }}
                        />
                        <div
                          className="bg-slate-400"
                          style={{ width: `${cs.neutralPct}%` }}
                        />
                        <div
                          className="bg-rose-500"
                          style={{ width: `${cs.negativePct}%` }}
                        />
                      </div>
                      <p className="text-[11px] text-slate-600">{cs.takeaway}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Platform-Wise Sentiment Comparison</CardTitle>
                <CardDescription>
                  Dominant audience themes across Instagram, YouTube, and X
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {aiInsights.platformComparison.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No platform sentiment data in current filter scope.
                  </p>
                ) : (
                  aiInsights.platformComparison.map((pc) => (
                    <div
                      key={pc.platform}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <PlatformIcon platform={pc.platform} size="sm" showLabel />
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px]">
                            {pc.dominantTopic}
                          </Badge>
                          <Badge variant="success" className="text-[10px]">
                            {pc.positivePct}% Positive
                          </Badge>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-600">{pc.takeaway}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Comments Explorer Table */}
        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Analyzed Comments ({displayedComments.length})</CardTitle>
              <CardDescription>
                Filter audience comments by sentiment polarity or search keywords
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-60">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
                <Input
                  placeholder="Search comments or topics..."
                  className="pl-8 h-9 text-xs"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="w-40">
                <Select
                  value={sentimentFilter}
                  onChange={(e) =>
                    setSentimentFilter(e.target.value as "all" | SentimentLabel)
                  }
                >
                  <option value="all">All Sentiments</option>
                  <option value="Positive">Positive Only</option>
                  <option value="Neutral">Neutral Only</option>
                  <option value="Negative">Negative Only</option>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 pl-5 pr-4">Comment Text</th>
                    <th className="py-3 px-4">Influencer</th>
                    <th className="py-3 px-4">Platform</th>
                    <th className="py-3 px-4">Campaign</th>
                    <th className="py-3 px-4">Sentiment</th>
                    <th className="py-3 pl-4 pr-5">Detected Topic</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {displayedComments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="py-10 text-center text-slate-400"
                      >
                        No comments match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    displayedComments.slice(0, 40).map((cmt) => {
                      const inf = influencerMap.get(cmt.influencerId);
                      const cmpName = campaignMap.get(cmt.campaignId);
                      return (
                        <tr key={cmt.id} className="hover:bg-slate-50/80">
                          <td className="py-3 pl-5 pr-4 max-w-md">
                            <p className="text-slate-800">{cmt.text}</p>
                            <span className="text-[10px] font-mono text-slate-400">
                              {cmt.authorHandle} · {cmt.createdAt}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-slate-800 whitespace-nowrap">
                            {inf?.name ?? "—"}
                          </td>
                          <td className="py-3 px-4">
                            <PlatformIcon platform={cmt.platform} size="sm" showLabel />
                          </td>
                          <td className="py-3 px-4 text-slate-600 max-w-[160px] truncate">
                            {cmpName ?? "—"}
                          </td>
                          <td className="py-3 px-4">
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
                          </td>
                          <td className="py-3 pl-4 pr-5 text-slate-600 whitespace-nowrap">
                            {cmt.topic}
                          </td>
                        </tr>
                      );
                    })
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
