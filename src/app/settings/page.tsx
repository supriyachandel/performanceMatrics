"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Bell,
  Database,
  Download,
  RotateCcw,
  Settings2,
  ShieldCheck,
  User,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import { profileSchema, ProfileFormValues } from "@/lib/validations/schemas";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function SettingsPage() {
  const {
    store,
    updateProfile,
    updatePreferences,
    resetDemoData,
    showToast,
  } = useApp();

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: store.profile.name,
      email: store.profile.email,
      role: store.profile.role,
      agencyName: store.profile.agencyName,
    },
  });

  useEffect(() => {
    reset({
      name: store.profile.name,
      email: store.profile.email,
      role: store.profile.role,
      agencyName: store.profile.agencyName,
    });
  }, [store.profile, reset]);

  const onSaveProfile = (values: ProfileFormValues) => {
    const initials = values.name
      .trim()
      .split(/\s+/)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    updateProfile({
      ...values,
      avatarInitials: initials || "IQ",
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(store, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `influenceiq_workspace_backup_${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Backup exported", "Workspace JSON downloaded to your computer.");
  };

  return (
    <DashboardShell
      title="Settings"
      subtitle="Manage profile, workspace preferences, notifications, and prototype data"
    >
      <Tabs defaultValue="profile" className="space-y-5">
        <TabsList className="flex-wrap h-auto gap-1">
          <TabsTrigger value="profile" className="gap-1.5">
            <User className="h-3.5 w-3.5" /> Profile
          </TabsTrigger>
          <TabsTrigger value="preferences" className="gap-1.5">
            <Settings2 className="h-3.5 w-3.5" /> Account Preferences
          </TabsTrigger>
          <TabsTrigger value="notifications" className="gap-1.5">
            <Bell className="h-3.5 w-3.5" /> Notifications
          </TabsTrigger>
          <TabsTrigger value="data" className="gap-1.5">
            <Database className="h-3.5 w-3.5" /> Data Management
          </TabsTrigger>
          <TabsTrigger value="demo" className="gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" /> Demo Mode
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Profile Settings</CardTitle>
              <CardDescription>
                Update your workspace identity and agency details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSaveProfile)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Full Name
                    </label>
                    <Input {...register("name")} />
                    {errors.name && (
                      <p className="text-xs text-rose-600">{errors.name.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Email Address
                    </label>
                    <Input type="email" {...register("email")} />
                    {errors.email && (
                      <p className="text-xs text-rose-600">{errors.email.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Role / Title
                    </label>
                    <Input {...register("role")} />
                    {errors.role && (
                      <p className="text-xs text-rose-600">{errors.role.message}</p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-700">
                      Agency / Brand Name
                    </label>
                    <Input {...register("agencyName")} />
                    {errors.agencyName && (
                      <p className="text-xs text-rose-600">
                        {errors.agencyName.message}
                      </p>
                    )}
                  </div>
                </div>
                <Button type="submit" disabled={isSubmitting}>
                  Save Profile Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Preferences Tab */}
        <TabsContent value="preferences">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Account & Display Preferences</CardTitle>
              <CardDescription>
                Configure number formatting, timezone, and default analytics window
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Number Display Format
                  </label>
                  <Select
                    value={store.preferences.numberFormat}
                    onChange={(e) =>
                      updatePreferences({
                        numberFormat: e.target.value as "compact" | "full",
                      })
                    }
                  >
                    <option value="compact">Compact (e.g. 1.45M, 42.3K)</option>
                    <option value="full">Full Precision (e.g. 1,450,000)</option>
                  </Select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700">
                    Default Date Range Filter
                  </label>
                  <Select
                    value={store.preferences.defaultDateRange}
                    onChange={(e) =>
                      updatePreferences({
                        defaultDateRange: e.target.value as
                          | "7d"
                          | "30d"
                          | "90d"
                          | "all",
                      })
                    }
                  >
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="all">All Time</option>
                  </Select>
                </div>

                <div className="space-y-1 sm:col-span-2">
                  <label className="text-xs font-medium text-slate-700">
                    Reporting Timezone
                  </label>
                  <Select
                    value={store.preferences.timezone}
                    onChange={(e) =>
                      updatePreferences({ timezone: e.target.value })
                    }
                  >
                    <option value="America/New_York">
                      Eastern Time (America/New_York)
                    </option>
                    <option value="America/Los_Angeles">
                      Pacific Time (America/Los_Angeles)
                    </option>
                    <option value="Europe/London">London (UTC+0)</option>
                    <option value="Asia/Kolkata">India Standard Time (IST)</option>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose which campaign & sync events generate workspace alerts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                {
                  key: "syncAlerts" as const,
                  title: "Sync & Failed URL Alerts",
                  desc: "Notify when a creator URL fails during simulated sync.",
                },
                {
                  key: "campaignMilestones" as const,
                  title: "Campaign View Milestones",
                  desc: "Alert when a campaign crosses 1M+ cumulative views.",
                },
                {
                  key: "sentimentSpikes" as const,
                  title: "Audience Sentiment Shifts",
                  desc: "Highlight surges in negative or critical audience feedback.",
                },
                {
                  key: "weeklyDigest" as const,
                  title: "Weekly Executive Digest",
                  desc: "Prepare weekly summary export reminder.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-slate-500">{item.desc}</p>
                  </div>
                  <Switch
                    checked={store.preferences.notifications[item.key]}
                    onCheckedChange={(checked) =>
                      updatePreferences({
                        notifications: {
                          ...store.preferences.notifications,
                          [item.key]: checked,
                        },
                      })
                    }
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Management Tab */}
        <TabsContent value="data">
          <Card className="max-w-2xl">
            <CardHeader>
              <CardTitle>Data Management</CardTitle>
              <CardDescription>
                Export local workspace backups or reset all demo records to factory
                sample data
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600 space-y-2">
                <p>
                  <strong>Current LocalStorage Footprint:</strong>{" "}
                  {store.campaigns.length} campaigns · {store.influencers.length}{" "}
                  influencers · {store.contents.length} content records ·{" "}
                  {store.comments.length} comments · {store.snapshots.length}{" "}
                  historical snapshots.
                </p>
                <p className="text-[11px] text-slate-500">
                  Browser LocalStorage persists across reloads on this device only
                  and is not shared across users or browsers.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button variant="outline" onClick={handleExportJson}>
                  <Download className="h-4 w-4" />
                  Export Workspace JSON Backup
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => setResetConfirmOpen(true)}
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset Demo Data
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Demo Mode Architecture Tab */}
        <TabsContent value="demo">
          <Card className="max-w-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Demo Mode & Production Upgrade Path</CardTitle>
                  <CardDescription>
                    Architecture separation between prototype simulation and
                    multi-user SaaS production
                  </CardDescription>
                </div>
                <Badge variant="purple">Prototype Active</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <div className="rounded-xl border border-indigo-100 bg-indigo-50/50 p-3.5">
                <p className="font-semibold text-indigo-950">
                  LocalStorage Prototype Persistence
                </p>
                <p className="mt-1">
                  All campaigns, uploaded Excel/CSV records, and simulated refreshes
                  are stored in browser <code className="text-indigo-900">localStorage</code>.
                  Data is local to your current browser and is not shared across
                  devices or teammates.
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="font-semibold text-slate-900">
                  Recommended Production Architecture
                </p>
                <ul className="mt-1.5 list-disc pl-4 space-y-1">
                  <li>
                    <strong>Database:</strong> Connect Supabase / PostgreSQL via
                    Prisma or Drizzle ORM for multi-user relational persistence.
                  </li>
                  <li>
                    <strong>Authentication:</strong> Replace demo auth in{" "}
                    <code>authService.ts</code> with NextAuth.js / Supabase Auth.
                  </li>
                  <li>
                    <strong>AI Sentiment:</strong> Route{" "}
                    <code>aiSentimentService.ts</code> to a server-side API route
                    using <code>OPENAI_API_KEY</code>.
                  </li>
                  <li>
                    <strong>24h Automated Sync:</strong> Schedule{" "}
                    <code>/api/cron/sync</code> with Vercel Cron &amp;{" "}
                    <code>CRON_SECRET</code>.
                  </li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reset Confirmation Modal */}
      <Dialog open={resetConfirmOpen} onOpenChange={setResetConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Reset Demo Data?</DialogTitle>
            <DialogDescription>
              This will restore the default 6 campaigns, 22 influencers, 44 content
              records, 110 comments, and 35 historical snapshots. Any custom campaigns
              or imported spreadsheets will be cleared.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-3">
            <Button
              variant="outline"
              onClick={() => setResetConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                resetDemoData();
                setResetConfirmOpen(false);
              }}
            >
              Confirm Reset
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
