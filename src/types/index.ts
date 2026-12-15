export type Platform = "Instagram" | "YouTube" | "X";

export type InfluencerCategory =
  | "Meme Pages"
  | "Entertainment"
  | "Lifestyle"
  | "Technology"
  | "Fashion"
  | "Food";

export type CampaignStatus = "Draft" | "Active" | "Completed" | "Paused";

export type ContentFormat =
  | "Reel"
  | "Carousel"
  | "Story"
  | "Post"
  | "Short"
  | "Video"
  | "Thread"
  | "Tweet";

export type SyncStatus = "Synced" | "Pending" | "Failed";

export type SentimentLabel = "Positive" | "Negative" | "Neutral";

export interface Campaign {
  id: string;
  name: string;
  brandName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: CampaignStatus;
  budget?: number;
  objective?: string;
  description?: string;
  createdAt: string;
}

export interface Influencer {
  id: string;
  name: string;
  handle: string;
  platform: Platform;
  category: InfluencerCategory;
  followers: number;
  avatarColor: string;
  bio?: string;
  location?: string;
}

export interface ContentRecord {
  id: string;
  campaignId: string;
  influencerId: string;
  platform: Platform;
  contentFormat: ContentFormat;
  url: string;
  title: string;
  publishedAt: string; // YYYY-MM-DD
  views: number;
  likes: number;
  comments: number;
  shares: number;
  reposts?: number;
  replies?: number;
  reach?: number;
  impressions?: number;
  lastUpdated: string; // ISO string
  syncStatus: SyncStatus;
  syncError?: string;
}

export interface CommentRecord {
  id: string;
  contentId: string;
  campaignId: string;
  influencerId: string;
  platform: Platform;
  authorHandle: string;
  text: string;
  sentiment: SentimentLabel;
  topic: string;
  createdAt: string; // YYYY-MM-DD
  likes: number;
}

export interface HistoricalSnapshot {
  id: string;
  date: string; // YYYY-MM-DD
  timestamp: string; // ISO string
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagement: number;
  source: "seed" | "manual_refresh";
}

export interface IntegrationState {
  platform: Platform;
  connected: boolean;
  accountHandle?: string;
  lastSyncedAt: string | null;
  statusNote: string;
}

export interface SyncMetadata {
  lastSyncedAt: string;
  nextScheduledSync: string;
  status: "Idle" | "Syncing" | "Completed" | "Partial Error";
  failedCount: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  agencyName: string;
  avatarInitials: string;
  authMode: "demo" | "production";
}

export interface UserPreferences {
  timezone: string;
  numberFormat: "compact" | "full";
  defaultDateRange: "7d" | "30d" | "90d" | "all";
  notifications: {
    syncAlerts: boolean;
    campaignMilestones: boolean;
    sentimentSpikes: boolean;
    weeklyDigest: boolean;
  };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: "success" | "info" | "warning" | "error";
  timestamp: string;
  read: boolean;
}

export interface GlobalFilters {
  campaignId: string; // "all" or campaign.id
  platform: "all" | Platform;
  category: "all" | InfluencerCategory;
  influencerId: string; // "all" or influencer.id
  contentFormat: "all" | ContentFormat;
  dateRange: "7d" | "30d" | "90d" | "all" | "custom";
  customStartDate?: string;
  customEndDate?: string;
}

export interface ParsedImportRow {
  rowIndex: number;
  raw: Record<string, string>;
  campaignName: string;
  brandName: string;
  campaignStartDate: string;
  campaignEndDate: string;
  influencerName: string;
  influencerHandle: string;
  influencerCategory: string;
  platform: string;
  contentFormat: string;
  liveContentUrl: string;
  isValid: boolean;
  errors: string[];
  isDuplicate: boolean;
}

export interface AISentimentInsight {
  generatedAt: string;
  overallSentimentSummary: string;
  sentimentScore: number; // 0-100
  mostAppreciatedFeatures: string[];
  commonComplaints: string[];
  recurringQuestions: string[];
  campaignSummaries: {
    campaignName: string;
    positivePct: number;
    negativePct: number;
    neutralPct: number;
    takeaway: string;
  }[];
  platformComparison: {
    platform: Platform;
    positivePct: number;
    dominantTopic: string;
    takeaway: string;
  }[];
}

export interface AppStoreState {
  campaigns: Campaign[];
  influencers: Influencer[];
  contents: ContentRecord[];
  comments: CommentRecord[];
  snapshots: HistoricalSnapshot[];
  integrations: IntegrationState[];
  syncMeta: SyncMetadata;
  profile: UserProfile;
  preferences: UserPreferences;
  notifications: NotificationItem[];
}
