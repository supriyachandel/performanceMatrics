import {
  Campaign,
  CommentRecord,
  ContentRecord,
  GlobalFilters,
  HistoricalSnapshot,
  Influencer,
  InfluencerCategory,
  Platform,
} from "@/types";
import { calculateEngagement, calculateEngagementRate } from "@/lib/utils/format";

export function getDateWindowBounds(filters: GlobalFilters): {
  startDate: string | null;
  endDate: string | null;
} {
  const today = new Date();
  const endIso = today.toISOString().split("T")[0];

  if (filters.dateRange === "all") {
    return { startDate: null, endDate: null };
  }
  if (filters.dateRange === "custom") {
    return {
      startDate: filters.customStartDate || null,
      endDate: filters.customEndDate || null,
    };
  }

  const daysMap: Record<"7d" | "30d" | "90d", number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  };
  const days = daysMap[filters.dateRange];
  const start = new Date();
  start.setDate(start.getDate() - days);
  return {
    startDate: start.toISOString().split("T")[0],
    endDate: endIso,
  };
}

export function filterContents(
  contents: ContentRecord[],
  influencers: Influencer[],
  filters: GlobalFilters
): ContentRecord[] {
  const influencerMap = new Map(influencers.map((inf) => [inf.id, inf]));
  const { startDate, endDate } = getDateWindowBounds(filters);

  return contents.filter((item) => {
    if (filters.campaignId !== "all" && item.campaignId !== filters.campaignId) {
      return false;
    }
    if (filters.platform !== "all" && item.platform !== filters.platform) {
      return false;
    }
    if (filters.influencerId !== "all" && item.influencerId !== filters.influencerId) {
      return false;
    }
    if (filters.contentFormat !== "all" && item.contentFormat !== filters.contentFormat) {
      return false;
    }
    if (filters.category !== "all") {
      const inf = influencerMap.get(item.influencerId);
      if (!inf || inf.category !== filters.category) {
        return false;
      }
    }
    if (startDate && item.publishedAt < startDate) {
      return false;
    }
    if (endDate && item.publishedAt > endDate) {
      return false;
    }
    return true;
  });
}

export function filterComments(
  comments: CommentRecord[],
  influencers: Influencer[],
  contents: ContentRecord[],
  filters: GlobalFilters
): CommentRecord[] {
  const influencerMap = new Map(influencers.map((inf) => [inf.id, inf]));
  const contentMap = new Map(contents.map((c) => [c.id, c]));
  const { startDate, endDate } = getDateWindowBounds(filters);

  return comments.filter((cmt) => {
    if (filters.campaignId !== "all" && cmt.campaignId !== filters.campaignId) {
      return false;
    }
    if (filters.platform !== "all" && cmt.platform !== filters.platform) {
      return false;
    }
    if (filters.influencerId !== "all" && cmt.influencerId !== filters.influencerId) {
      return false;
    }
    if (filters.category !== "all") {
      const inf = influencerMap.get(cmt.influencerId);
      if (!inf || inf.category !== filters.category) return false;
    }
    if (filters.contentFormat !== "all") {
      const cnt = contentMap.get(cmt.contentId);
      if (!cnt || cnt.contentFormat !== filters.contentFormat) return false;
    }
    if (startDate && cmt.createdAt < startDate) return false;
    if (endDate && cmt.createdAt > endDate) return false;
    return true;
  });
}

export function filterSnapshots(
  snapshots: HistoricalSnapshot[],
  dateRange: "7d" | "30d" | "90d" | "custom" | "all",
  customStartDate?: string,
  customEndDate?: string
): HistoricalSnapshot[] {
  if (dateRange === "all") return snapshots;
  if (dateRange === "custom") {
    return snapshots.filter((s) => {
      if (customStartDate && s.date < customStartDate) return false;
      if (customEndDate && s.date > customEndDate) return false;
      return true;
    });
  }
  const days = dateRange === "7d" ? 7 : dateRange === "30d" ? 30 : 90;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffIso = cutoff.toISOString().split("T")[0];
  return snapshots.filter((s) => s.date >= cutoffIso);
}

export interface DashboardKPIs {
  totalCampaigns: number;
  totalInfluencers: number;
  totalContentPieces: number;
  totalViews: number;
  totalEngagement: number;
  avgEngagementRate: number;
  growth: {
    campaigns: number;
    influencers: number;
    contentPieces: number;
    views: number;
    engagement: number;
    engagementRate: number;
  };
}

export function computeDashboardKPIs(
  filteredContents: ContentRecord[],
  allCampaigns: Campaign[],
  filters: GlobalFilters
): DashboardKPIs {
  const isUnfiltered =
    filters.campaignId === "all" &&
    filters.platform === "all" &&
    filters.category === "all" &&
    filters.influencerId === "all" &&
    filters.contentFormat === "all" &&
    filters.dateRange === "all";

  const campaignIds = new Set(filteredContents.map((c) => c.campaignId));
  const influencerIds = new Set(filteredContents.map((c) => c.influencerId));

  const totalViews = filteredContents.reduce((sum, c) => sum + c.views, 0);
  const totalEngagement = filteredContents.reduce(
    (sum, c) => sum + calculateEngagement(c),
    0
  );
  const avgEngagementRate = calculateEngagementRate(totalEngagement, totalViews);

  // Deterministic period-over-period growth indicators for demonstration
  const totalCampaigns = isUnfiltered ? allCampaigns.length : campaignIds.size;
  const totalInfluencers = influencerIds.size;
  const totalContentPieces = filteredContents.length;

  return {
    totalCampaigns,
    totalInfluencers,
    totalContentPieces,
    totalViews,
    totalEngagement,
    avgEngagementRate,
    growth: {
      campaigns: totalCampaigns > 0 ? 16.7 : 0,
      influencers: totalInfluencers > 0 ? 12.4 : 0,
      contentPieces: totalContentPieces > 0 ? 22.8 : 0,
      views: totalViews > 0 ? 24.6 : 0,
      engagement: totalEngagement > 0 ? 18.9 : 0,
      engagementRate: avgEngagementRate > 0 ? 1.4 : 0,
    },
  };
}

export function computeCampaignRollup(
  campaign: Campaign,
  contents: ContentRecord[]
) {
  const items = contents.filter((c) => c.campaignId === campaign.id);
  const influencerIds = new Set(items.map((c) => c.influencerId));
  const views = items.reduce((s, c) => s + c.views, 0);
  const likes = items.reduce((s, c) => s + c.likes, 0);
  const comments = items.reduce((s, c) => s + c.comments, 0);
  const shares = items.reduce((s, c) => s + c.shares, 0);
  const engagement = items.reduce((s, c) => s + calculateEngagement(c), 0);
  const engagementRate = calculateEngagementRate(engagement, views);

  return {
    totalInfluencers: influencerIds.size,
    totalContentPieces: items.length,
    totalViews: views,
    totalLikes: likes,
    totalComments: comments,
    totalShares: shares,
    totalEngagement: engagement,
    engagementRate,
  };
}

export function computeInfluencerRollup(
  influencer: Influencer,
  contents: ContentRecord[]
) {
  const items = contents.filter((c) => c.influencerId === influencer.id);
  const campaignIds = new Set(items.map((c) => c.campaignId));
  const views = items.reduce((s, c) => s + c.views, 0);
  const likes = items.reduce((s, c) => s + c.likes, 0);
  const comments = items.reduce((s, c) => s + c.comments, 0);
  const shares = items.reduce((s, c) => s + c.shares, 0);
  const engagement = items.reduce((s, c) => s + calculateEngagement(c), 0);
  const avgEngagementRate = calculateEngagementRate(engagement, views);

  return {
    campaignCount: campaignIds.size,
    contentCount: items.length,
    totalViews: views,
    totalLikes: likes,
    totalComments: comments,
    totalShares: shares,
    totalEngagement: engagement,
    avgEngagementRate,
  };
}

export function computeTimeSeriesFromContents(contents: ContentRecord[]) {
  const map = new Map<
    string,
    { date: string; views: number; likes: number; comments: number; shares: number }
  >();

  for (const item of contents) {
    const existing = map.get(item.publishedAt) ?? {
      date: item.publishedAt,
      views: 0,
      likes: 0,
      comments: 0,
      shares: 0,
    };
    existing.views += item.views;
    existing.likes += item.likes;
    existing.comments += item.comments;
    existing.shares += item.shares;
    map.set(item.publishedAt, existing);
  }

  return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export function computePlatformBreakdown(contents: ContentRecord[]) {
  const platforms: Platform[] = ["Instagram", "YouTube", "X"];
  return platforms.map((platform) => {
    const items = contents.filter((c) => c.platform === platform);
    const views = items.reduce((s, c) => s + c.views, 0);
    const likes = items.reduce((s, c) => s + c.likes, 0);
    const comments = items.reduce((s, c) => s + c.comments, 0);
    const shares = items.reduce((s, c) => s + c.shares, 0);
    const reposts = items.reduce((s, c) => s + (c.reposts ?? 0), 0);
    const replies = items.reduce((s, c) => s + (c.replies ?? 0), 0);
    const reachItems = items.filter((c) => typeof c.reach === "number");
    const reach =
      reachItems.length > 0
        ? reachItems.reduce((s, c) => s + (c.reach ?? 0), 0)
        : null;
    const impressionItems = items.filter((c) => typeof c.impressions === "number");
    const impressions =
      impressionItems.length > 0
        ? impressionItems.reduce((s, c) => s + (c.impressions ?? 0), 0)
        : null;
    const engagement = items.reduce((s, c) => s + calculateEngagement(c), 0);
    const engagementRate = calculateEngagementRate(engagement, views);

    return {
      platform,
      contentCount: items.length,
      views,
      likes,
      comments,
      shares,
      reposts,
      replies,
      reach,
      impressions,
      engagement,
      engagementRate,
    };
  });
}

export function computeCategoryBreakdown(
  contents: ContentRecord[],
  influencers: Influencer[]
) {
  const infMap = new Map(influencers.map((i) => [i.id, i]));
  const categories: InfluencerCategory[] = [
    "Meme Pages",
    "Entertainment",
    "Lifestyle",
    "Technology",
    "Fashion",
    "Food",
  ];

  return categories
    .map((category) => {
      const items = contents.filter(
        (c) => infMap.get(c.influencerId)?.category === category
      );
      const views = items.reduce((s, c) => s + c.views, 0);
      const engagement = items.reduce((s, c) => s + calculateEngagement(c), 0);
      return {
        category,
        contentCount: items.length,
        views,
        engagement,
        engagementRate: calculateEngagementRate(engagement, views),
      };
    })
    .filter((row) => row.contentCount > 0 || row.views > 0);
}

export function computeEngagementBreakdown(contents: ContentRecord[]) {
  const likes = contents.reduce((s, c) => s + c.likes, 0);
  const comments = contents.reduce((s, c) => s + c.comments, 0);
  const shares = contents.reduce((s, c) => s + c.shares, 0);
  const reposts = contents.reduce((s, c) => s + (c.reposts ?? 0), 0);
  const total = likes + comments + shares + reposts;

  return [
    { name: "Likes", value: likes, percentage: total > 0 ? (likes / total) * 100 : 0, color: "#6366F1" },
    { name: "Shares", value: shares, percentage: total > 0 ? (shares / total) * 100 : 0, color: "#3B82F6" },
    { name: "Comments", value: comments, percentage: total > 0 ? (comments / total) * 100 : 0, color: "#8B5CF6" },
    { name: "Reposts", value: reposts, percentage: total > 0 ? (reposts / total) * 100 : 0, color: "#0EA5E9" },
  ];
}
