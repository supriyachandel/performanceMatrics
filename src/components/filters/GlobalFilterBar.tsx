"use client";

import React from "react";
import { Filter, RotateCcw } from "lucide-react";
import { useApp, DEFAULT_FILTERS } from "@/components/providers/AppProvider";
import { ALL_CATEGORIES, ALL_FORMATS, ALL_PLATFORMS } from "@/data/seedData";
import { Select } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ContentFormat, GlobalFilters, InfluencerCategory, Platform } from "@/types";

export function GlobalFilterBar({
  hideFormat = false,
}: {
  hideFormat?: boolean;
}) {
  const { store, filters, setFilters, resetFilters } = useApp();

  const activeCount = [
    filters.campaignId !== "all",
    filters.platform !== "all",
    filters.category !== "all",
    filters.influencerId !== "all",
    !hideFormat && filters.contentFormat !== "all",
    filters.dateRange !== DEFAULT_FILTERS.dateRange,
  ].filter(Boolean).length;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-soft space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-indigo-600" />
          <span className="text-xs font-semibold text-slate-800">
            Global Interactive Filters
          </span>
          {activeCount > 0 && (
            <Badge variant="default" className="text-[10px]">
              {activeCount} modified
            </Badge>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={resetFilters}
          className="h-7 px-2.5 text-xs text-slate-500 hover:text-indigo-700"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All Filters
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            Campaign
          </label>
          <Select
            value={filters.campaignId}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, campaignId: e.target.value }))
            }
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
            Platform
          </label>
          <Select
            value={filters.platform}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                platform: e.target.value as "all" | Platform,
              }))
            }
          >
            <option value="all">All Platforms</option>
            {ALL_PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            Influencer Category
          </label>
          <Select
            value={filters.category}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                category: e.target.value as "all" | InfluencerCategory,
              }))
            }
          >
            <option value="all">All Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            Influencer Name
          </label>
          <Select
            value={filters.influencerId}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, influencerId: e.target.value }))
            }
          >
            <option value="all">All Influencers</option>
            {store.influencers.map((inf) => (
              <option key={inf.id} value={inf.id}>
                {inf.name} ({inf.platform})
              </option>
            ))}
          </Select>
        </div>

        {!hideFormat && (
          <div>
            <label className="mb-1 block text-[11px] font-medium text-slate-500">
              Content Format
            </label>
            <Select
              value={filters.contentFormat}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  contentFormat: e.target.value as "all" | ContentFormat,
                }))
              }
            >
              <option value="all">All Formats</option>
              {ALL_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div>
          <label className="mb-1 block text-[11px] font-medium text-slate-500">
            Date Range
          </label>
          <Select
            value={filters.dateRange}
            onChange={(e) =>
              setFilters((prev) => ({
                ...prev,
                dateRange: e.target.value as GlobalFilters["dateRange"],
              }))
            }
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="all">All Time</option>
            <option value="custom">Custom Range</option>
          </Select>
        </div>
      </div>

      {filters.dateRange === "custom" && (
        <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">From:</span>
            <Input
              type="date"
              className="h-8 w-40 text-xs"
              value={filters.customStartDate ?? ""}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  customStartDate: e.target.value,
                }))
              }
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">To:</span>
            <Input
              type="date"
              className="h-8 w-40 text-xs"
              value={filters.customEndDate ?? ""}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  customEndDate: e.target.value,
                }))
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
