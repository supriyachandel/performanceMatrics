"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpDown,
  Edit3,
  Eye,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { useApp } from "@/components/providers/AppProvider";
import { computeCampaignRollup } from "@/lib/services/analyticsService";
import { formatDateShort, formatNumber, formatPercent } from "@/lib/utils/format";
import { Campaign, CampaignStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CampaignFormModal } from "@/components/campaigns/CampaignFormModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function statusBadgeVariant(status: CampaignStatus) {
  switch (status) {
    case "Active":
      return "success";
    case "Completed":
      return "blue";
    case "Paused":
      return "warning";
    case "Draft":
    default:
      return "secondary";
  }
}

export default function CampaignsPage() {
  const { store, createCampaign, updateCampaign, deleteCampaign } = useApp();
  const numMode = store.preferences.numberFormat;

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | CampaignStatus>("all");
  const [sortBy, setSortBy] = useState<
    "startDate_desc" | "startDate_asc" | "views_desc" | "engagement_desc"
  >("startDate_desc");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Campaign | null>(null);

  const enrichedCampaigns = useMemo(() => {
    return store.campaigns
      .map((campaign) => ({
        campaign,
        metrics: computeCampaignRollup(campaign, store.contents),
      }))
      .filter(({ campaign }) => {
        if (statusFilter !== "all" && campaign.status !== statusFilter) {
          return false;
        }
        if (search.trim()) {
          const q = search.trim().toLowerCase();
          return (
            campaign.name.toLowerCase().includes(q) ||
            campaign.brandName.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "startDate_desc") {
          return b.campaign.startDate.localeCompare(a.campaign.startDate);
        }
        if (sortBy === "startDate_asc") {
          return a.campaign.startDate.localeCompare(b.campaign.startDate);
        }
        if (sortBy === "views_desc") {
          return b.metrics.totalViews - a.metrics.totalViews;
        }
        return b.metrics.totalEngagement - a.metrics.totalEngagement;
      });
  }, [store.campaigns, store.contents, search, statusFilter, sortBy]);

  return (
    <DashboardShell
      title="Campaigns"
      subtitle="Manage influencer campaigns, track deliverables, and inspect per-campaign ROI"
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" asChild className="hidden sm:inline-flex">
            <Link href="/upload">
              <Upload className="h-3.5 w-3.5" />
              <span>Bulk Import</span>
            </Link>
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setEditingCampaign(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>New Campaign</span>
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        {/* Search & Filter Toolbar */}
        <Card>
          <CardContent className="p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative lg:col-span-2">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <Input
                  placeholder="Search campaigns by name or brand..."
                  className="pl-9"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <Select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | CampaignStatus)
                }
              >
                <option value="all">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Paused">Paused</option>
                <option value="Completed">Completed</option>
              </Select>

              <div className="flex items-center gap-2">
                <ArrowUpDown className="h-4 w-4 text-slate-400 shrink-0" />
                <Select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as typeof sortBy)
                  }
                >
                  <option value="startDate_desc">Newest Start Date</option>
                  <option value="startDate_asc">Oldest Start Date</option>
                  <option value="views_desc">Highest Views</option>
                  <option value="engagement_desc">Highest Engagement</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Campaigns Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3.5 pl-5 pr-4">Campaign & Brand</th>
                    <th className="py-3.5 px-4">Timeline</th>
                    <th className="py-3.5 px-4 text-center">Status</th>
                    <th className="py-3.5 px-4 text-right">Influencers</th>
                    <th className="py-3.5 px-4 text-right">Content</th>
                    <th className="py-3.5 px-4 text-right">Total Views</th>
                    <th className="py-3.5 px-4 text-right">Total Engagement</th>
                    <th className="py-3.5 pl-4 pr-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {enrichedCampaigns.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="py-12 text-center text-xs text-slate-400"
                      >
                        No campaigns found matching your search or status filter.
                      </td>
                    </tr>
                  ) : (
                    enrichedCampaigns.map(({ campaign, metrics }) => (
                      <tr
                        key={campaign.id}
                        className="group transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3.5 pl-5 pr-4">
                          <Link
                            href={`/campaigns/${campaign.id}`}
                            className="block"
                          >
                            <p className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">
                              {campaign.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {campaign.brandName}
                            </p>
                          </Link>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                          {formatDateShort(campaign.startDate)} –{" "}
                          {formatDateShort(campaign.endDate)}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <Badge variant={statusBadgeVariant(campaign.status)}>
                            {campaign.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-800">
                          {metrics.totalInfluencers}
                        </td>
                        <td className="py-3.5 px-4 text-right font-medium text-slate-800">
                          {metrics.totalContentPieces}
                        </td>
                        <td className="py-3.5 px-4 text-right font-semibold text-slate-900">
                          {formatNumber(metrics.totalViews, numMode)}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-semibold text-slate-900">
                            {formatNumber(metrics.totalEngagement, numMode)}
                          </span>
                          <span className="ml-1.5 text-[11px] text-slate-400">
                            ({formatPercent(metrics.engagementRate, 1)})
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 pr-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <Button variant="ghost" size="icon" asChild title="View Details">
                              <Link href={`/campaigns/${campaign.id}`}>
                                <Eye className="h-4 w-4 text-slate-500" />
                              </Link>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Edit Campaign"
                              onClick={() => {
                                setEditingCampaign(campaign);
                                setModalOpen(true);
                              }}
                            >
                              <Edit3 className="h-4 w-4 text-slate-500" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Delete Campaign"
                              onClick={() => setDeleteTarget(campaign)}
                            >
                              <Trash2 className="h-4 w-4 text-rose-500" />
                            </Button>
                          </div>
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

      {/* Create / Edit Campaign Modal */}
      <CampaignFormModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialCampaign={editingCampaign}
        onSave={(values) => {
          if (editingCampaign) {
            updateCampaign(editingCampaign.id, values);
          } else {
            createCampaign(values);
          }
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete Campaign</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete{" "}
              <strong className="text-slate-800">{deleteTarget?.name}</strong>? This
              will also remove its linked content and comment records from your local
              workspace.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-3">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  deleteCampaign(deleteTarget.id);
                  setDeleteTarget(null);
                }
              }}
            >
              Delete Campaign
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardShell>
  );
}
