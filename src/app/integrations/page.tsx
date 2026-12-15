"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  KeyRound,
  RefreshCw,
  Server,
  ShieldAlert,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import { instagramServiceSpec } from "@/lib/services/instagramService";
import { youtubeServiceSpec } from "@/lib/services/youtubeService";
import { xServiceSpec } from "@/lib/services/xService";
import { formatDateTime } from "@/lib/utils/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { Platform } from "@/types";

const PLATFORM_SPECS = {
  Instagram: instagramServiceSpec,
  YouTube: youtubeServiceSpec,
  X: xServiceSpec,
} as const;

export default function IntegrationsPage() {
  const {
    store,
    isRefreshing,
    refreshAllData,
    refreshSingleContent,
    toggleIntegration,
  } = useApp();

  const [retryingId, setRetryingId] = useState<string | null>(null);

  const failedContents = useMemo(
    () => store.contents.filter((c) => c.syncStatus === "Failed"),
    [store.contents]
  );

  const handleRetryRecord = async (id: string) => {
    setRetryingId(id);
    await refreshSingleContent(id);
    setRetryingId(null);
  };

  return (
    <DashboardShell
      title="Integrations & Automated Sync"
      subtitle="Simulated social platform connectors, API permission blueprints, and refresh controls"
      actions={
        <Button
          size="sm"
          onClick={() => void refreshAllData()}
          disabled={isRefreshing}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
          />
          <span>{isRefreshing ? "Refreshing..." : "Refresh All Data"}</span>
        </Button>
      }
    >
      <div className="space-y-6">
        {/* Demo Mode Warning Banner */}
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
          <div>
            <strong>Demo Mode – API credentials required for live data.</strong>{" "}
            Account connections and metric refreshes on this page are simulated
            locally. No real OAuth tokens or social platform APIs are connected.
          </div>
        </div>

        {/* 3 Platform Integration Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {(["Instagram", "YouTube", "X"] as Platform[]).map((platform) => {
            const state = store.integrations.find(
              (i) => i.platform === platform
            );
            const spec = PLATFORM_SPECS[platform];
            const isConnected = state?.connected ?? false;

            return (
              <Card key={platform} className="flex flex-col justify-between">
                <div>
                  <CardHeader className="flex flex-row items-start justify-between gap-2 pb-3">
                    <div className="flex items-center gap-3">
                      <PlatformIcon platform={platform} size="lg" />
                      <div>
                        <CardTitle className="text-base">
                          {platform === "X" ? "X (Twitter)" : platform}
                        </CardTitle>
                        <CardDescription>{spec.apiName}</CardDescription>
                      </div>
                    </div>
                    <Badge variant={isConnected ? "purple" : "secondary"}>
                      {isConnected ? "Simulated Active" : "Disconnected"}
                    </Badge>
                  </CardHeader>

                  <CardContent className="space-y-4 text-xs">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3 space-y-1.5">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Status:</span>
                        <span className="font-medium text-slate-800">
                          {isConnected
                            ? `Demo (${state?.accountHandle})`
                            : "Not Connected"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Last Synchronized:</span>
                        <span className="font-medium text-slate-800">
                          {formatDateTime(state?.lastSyncedAt ?? null)}
                        </span>
                      </div>
                      <p className="pt-1 text-[11px] text-amber-700 font-medium">
                        Demo Mode – API credentials required for live data.
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <span className="font-semibold text-slate-800 block">
                        Available Metrics
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {spec.availableMetrics.map((m) => (
                          <Badge key={m} variant="secondary" className="text-[10px]">
                            {m}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <span className="font-semibold text-slate-800 flex items-center gap-1">
                        <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
                        Authentication & Required Scopes
                      </span>
                      <p className="text-[11px] text-slate-500">{spec.authType}</p>
                      <div className="flex flex-wrap gap-1">
                        {spec.requiredScopes.map((scope) => (
                          <code
                            key={scope}
                            className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-700"
                          >
                            {scope}
                          </code>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </div>

                <div className="p-5 pt-0">
                  <Button
                    variant={isConnected ? "outline" : "default"}
                    className="w-full"
                    onClick={() => toggleIntegration(platform)}
                  >
                    {isConnected
                      ? "Disconnect Demo Account"
                      : "Connect Account (Simulate)"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Automated Refresh & Sync Control Center */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4 text-indigo-600" />
                  Sync & Refresh Control Center
                </CardTitle>
                <CardDescription>
                  Simulated refresh status, failed records queue, and snapshot history
                </CardDescription>
              </div>
              <Badge
                variant={
                  store.syncMeta.failedCount > 0
                    ? "warning"
                    : store.syncMeta.status === "Syncing"
                      ? "default"
                      : "success"
                }
              >
                {store.syncMeta.status}
              </Badge>
            </CardHeader>

            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <span className="text-slate-500 flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    Last Synced At
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {formatDateTime(store.syncMeta.lastSyncedAt)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-indigo-600" />
                    Next Scheduled Sync
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {formatDateTime(store.syncMeta.nextScheduledSync)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                  <span className="text-slate-500 flex items-center gap-1">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                    Failed Sync Records
                  </span>
                  <p className="mt-1 font-semibold text-slate-900">
                    {failedContents.length} records
                  </p>
                </div>
              </div>

              {/* Failed Sync Records List */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-slate-800">
                  Failed Sync Records ({failedContents.length})
                </h4>
                {failedContents.length === 0 ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    All tracked content URLs are synced cleanly.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {failedContents.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <PlatformIcon platform={item.platform} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-rose-700">
                              {item.syncError || "Simulated sync failure"}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={retryingId === item.id}
                          onClick={() => void handleRetryRecord(item.id)}
                          className="shrink-0"
                        >
                          <RefreshCw
                            className={`h-3.5 w-3.5 ${
                              retryingId === item.id ? "animate-spin" : ""
                            }`}
                          />
                          Retry Sync
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Production 24-Hour Cron Architecture Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-4 w-4 text-indigo-600" />
                Production 24-Hour Sync
              </CardTitle>
              <CardDescription>
                How automated daily refresh runs in production
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                This prototype does <strong>not</strong> run a fake background
                scheduler in your browser. Instead, refreshes are user-triggered
                simulations.
              </p>
              <div className="rounded-xl bg-slate-900 p-3 text-[11px] font-mono text-slate-200 space-y-1">
                <div className="text-indigo-300">{`// vercel.json`}</div>
                <div>{`"crons": [{ "path": "/api/cron/sync", "schedule": "0 2 * * *" }]`}</div>
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[11px]">
                <li>
                  Vercel Cron invokes <code className="text-slate-800">/api/cron/sync</code>{" "}
                  every 24 hours with a bearer <code className="text-slate-800">CRON_SECRET</code>.
                </li>
                <li>
                  Server handler queries Meta Graph, YouTube Data, and X APIs using
                  server-only secrets.
                </li>
                <li>
                  Writes updated counts & new daily snapshots to PostgreSQL / Supabase.
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardShell>
  );
}
