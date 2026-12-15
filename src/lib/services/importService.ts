import Papa from "papaparse";
import * as XLSX from "xlsx";
import {
  Campaign,
  ContentFormat,
  ContentRecord,
  Influencer,
  InfluencerCategory,
  ParsedImportRow,
  Platform,
} from "@/types";

export interface ColumnMapping {
  campaignName: string;
  influencerName: string;
  influencerHandle: string;
  influencerCategory: string;
  platform: string;
  contentFormat: string;
  liveContentUrl: string;
  brandName: string;
  campaignStartDate: string;
  campaignEndDate: string;
}

export const EXPECTED_IMPORT_COLUMNS = [
  { key: "campaignName", label: "Campaign Name", required: true },
  { key: "influencerName", label: "Influencer Name", required: true },
  { key: "influencerHandle", label: "Influencer Handle", required: true },
  { key: "influencerCategory", label: "Influencer Category", required: true },
  { key: "platform", label: "Platform", required: true },
  { key: "contentFormat", label: "Content Format", required: true },
  { key: "liveContentUrl", label: "Live Content URL", required: true },
  { key: "brandName", label: "Brand Name", required: false },
  { key: "campaignStartDate", label: "Campaign Start Date", required: false },
  { key: "campaignEndDate", label: "Campaign End Date", required: false },
] as const;

const VALID_CATEGORIES: InfluencerCategory[] = [
  "Meme Pages",
  "Entertainment",
  "Lifestyle",
  "Technology",
  "Fashion",
  "Food",
];
const VALID_FORMATS: ContentFormat[] = [
  "Reel",
  "Carousel",
  "Story",
  "Post",
  "Short",
  "Video",
  "Thread",
  "Tweet",
];

function normalizeHeader(h: string): string {
  return h.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function autoDetectColumnMapping(headers: string[]): ColumnMapping {
  const findHeader = (candidates: string[]): string => {
    for (const h of headers) {
      const norm = normalizeHeader(h);
      if (candidates.some((c) => norm === c || norm.includes(c))) {
        return h;
      }
    }
    return "";
  };

  return {
    campaignName: findHeader(["campaignname", "campaign"]),
    influencerName: findHeader(["influencername", "creatorname", "influencer", "creator"]),
    influencerHandle: findHeader(["influencerhandle", "handle", "username"]),
    influencerCategory: findHeader(["influencercategory", "category", "niche"]),
    platform: findHeader(["platform", "network", "channel"]),
    contentFormat: findHeader(["contentformat", "format", "contenttype", "type"]),
    liveContentUrl: findHeader(["livecontenturl", "contenturl", "url", "link"]),
    brandName: findHeader(["brandname", "brand", "client"]),
    campaignStartDate: findHeader(["campaignstartdate", "startdate"]),
    campaignEndDate: findHeader(["campaignenddate", "enddate"]),
  };
}

export async function parseSpreadsheetFile(file: File): Promise<{
  headers: string[];
  rows: Record<string, string>[];
}> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "csv") {
    return new Promise((resolve, reject) => {
      Papa.parse<Record<string, string>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const headers = results.meta.fields ?? [];
          const rows = (results.data ?? []).map((r) => {
            const clean: Record<string, string> = {};
            for (const key of Object.keys(r)) {
              clean[key] = String(r[key] ?? "").trim();
            }
            return clean;
          });
          resolve({ headers, rows });
        },
        error: (err) => reject(new Error(err.message)),
      });
    });
  }

  if (ext === "xlsx" || ext === "xls") {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      throw new Error("The uploaded workbook has no sheets.");
    }
    const sheet = workbook.Sheets[firstSheetName];
    const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
      raw: false,
    });
    const headers =
      jsonRows.length > 0 ? Object.keys(jsonRows[0]) : [];
    const rows = jsonRows.map((r) => {
      const clean: Record<string, string> = {};
      for (const k of headers) {
        clean[k] = String(r[k] ?? "").trim();
      }
      return clean;
    });
    return { headers, rows };
  }

  throw new Error("Unsupported file format. Please upload .xlsx, .xls, or .csv.");
}

function normalizePlatform(raw: string): Platform | null {
  const val = raw.trim().toLowerCase();
  if (val === "instagram" || val === "ig") return "Instagram";
  if (val === "youtube" || val === "yt") return "YouTube";
  if (val === "x" || val === "twitter" || val === "x (twitter)") return "X";
  return null;
}

function normalizeCategory(raw: string): InfluencerCategory {
  const val = raw.trim().toLowerCase();
  const matched = VALID_CATEGORIES.find((c) => c.toLowerCase() === val);
  if (matched) return matched;
  if (val.includes("meme")) return "Meme Pages";
  if (val.includes("tech")) return "Technology";
  if (val.includes("entertain")) return "Entertainment";
  if (val.includes("fashion") || val.includes("beauty")) return "Fashion";
  if (val.includes("food") || val.includes("cook")) return "Food";
  return "Lifestyle";
}

function normalizeFormat(raw: string, platform: Platform | null): ContentFormat {
  const val = raw.trim().toLowerCase();
  const matched = VALID_FORMATS.find((f) => f.toLowerCase() === val);
  if (matched) return matched;
  if (platform === "YouTube") return val.includes("short") ? "Short" : "Video";
  if (platform === "X") return val.includes("thread") ? "Thread" : "Tweet";
  return "Reel";
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateMappedRows(
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  existingContents: ContentRecord[]
): ParsedImportRow[] {
  const existingUrlSet = new Set(
    existingContents.map((c) => c.url.trim().toLowerCase())
  );
  const seenInFile = new Set<string>();

  return rows.map((raw, idx) => {
    const campaignName = mapping.campaignName ? (raw[mapping.campaignName] ?? "").trim() : "";
    const influencerName = mapping.influencerName ? (raw[mapping.influencerName] ?? "").trim() : "";
    const influencerHandle = mapping.influencerHandle ? (raw[mapping.influencerHandle] ?? "").trim() : "";
    const influencerCategory = mapping.influencerCategory ? (raw[mapping.influencerCategory] ?? "").trim() : "";
    const platformRaw = mapping.platform ? (raw[mapping.platform] ?? "").trim() : "";
    const contentFormatRaw = mapping.contentFormat ? (raw[mapping.contentFormat] ?? "").trim() : "";
    const liveContentUrl = mapping.liveContentUrl ? (raw[mapping.liveContentUrl] ?? "").trim() : "";
    const brandName = mapping.brandName ? (raw[mapping.brandName] ?? "").trim() : "";
    const campaignStartDate = mapping.campaignStartDate
      ? (raw[mapping.campaignStartDate] ?? "").trim()
      : "";
    const campaignEndDate = mapping.campaignEndDate
      ? (raw[mapping.campaignEndDate] ?? "").trim()
      : "";

    const errors: string[] = [];

    if (!campaignName) errors.push("Missing Campaign Name");
    if (!influencerName) errors.push("Missing Influencer Name");
    if (!influencerHandle) errors.push("Missing Influencer Handle");
    if (!influencerCategory) errors.push("Missing Influencer Category");

    const normalizedPlatform = normalizePlatform(platformRaw);
    if (!platformRaw) {
      errors.push("Missing Platform");
    } else if (!normalizedPlatform) {
      errors.push(`Invalid Platform "${platformRaw}" (must be Instagram, YouTube, or X)`);
    }

    if (!contentFormatRaw) {
      errors.push("Missing Content Format");
    }

    let isDuplicate = false;
    const normalizedUrl = liveContentUrl.toLowerCase();
    if (!liveContentUrl) {
      errors.push("Missing Live Content URL");
    } else if (!isValidHttpUrl(liveContentUrl)) {
      errors.push("Invalid Content URL (must start with http:// or https://)");
    } else if (existingUrlSet.has(normalizedUrl)) {
      isDuplicate = true;
      errors.push("Duplicate Content URL (already exists in Content Library)");
    } else if (seenInFile.has(normalizedUrl)) {
      isDuplicate = true;
      errors.push("Duplicate Content URL (repeated inside uploaded file)");
    } else {
      seenInFile.add(normalizedUrl);
    }

    if (
      campaignStartDate &&
      campaignEndDate &&
      campaignEndDate < campaignStartDate
    ) {
      errors.push("Campaign End Date is earlier than Start Date");
    }

    return {
      rowIndex: idx + 1,
      raw,
      campaignName,
      brandName,
      campaignStartDate,
      campaignEndDate,
      influencerName,
      influencerHandle: influencerHandle.startsWith("@") || !influencerHandle
        ? influencerHandle
        : `@${influencerHandle}`,
      influencerCategory,
      platform: normalizedPlatform ?? platformRaw,
      contentFormat: contentFormatRaw,
      liveContentUrl,
      isValid: errors.length === 0,
      errors,
      isDuplicate,
    };
  });
}

export function downloadSampleTemplate(): void {
  const sampleRows = [
    {
      "Campaign Name": "Pulse Buds Pro Launch",
      "Influencer Name": "TechNova Daily",
      "Influencer Handle": "@technovadaily",
      "Influencer Category": "Technology",
      "Platform": "YouTube",
      "Content Format": "Short",
      "Live Content URL": "https://youtube.com/shorts/pulse-buds-demo-import-01",
      "Brand Name": "Pulse Audio",
      "Campaign Start Date": "2026-11-01",
      "Campaign End Date": "2026-12-31",
    },
    {
      "Campaign Name": "GlowDrop Summer Skincare",
      "Influencer Name": "Lina Aesthetics",
      "Influencer Handle": "@linaaesthetics",
      "Influencer Category": "Lifestyle",
      "Platform": "Instagram",
      "Content Format": "Reel",
      "Live Content URL": "https://instagram.com/reel/glowdrop-demo-import-02",
      "Brand Name": "Lumina Botanics",
      "Campaign Start Date": "2026-11-10",
      "Campaign End Date": "2026-12-28",
    },
    {
      "Campaign Name": "Holiday Creator Sprint",
      "Influencer Name": "Daily Viral Hub",
      "Influencer Handle": "@dailyviralhub",
      "Influencer Category": "Meme Pages",
      "Platform": "X",
      "Content Format": "Tweet",
      "Live Content URL": "https://x.com/dailyviralhub/status/1900012345",
      "Brand Name": "Peak Beverages",
      "Campaign Start Date": "2026-12-01",
      "Campaign End Date": "2027-01-15",
    },
  ];

  const worksheet = XLSX.utils.json_to_sheet(sampleRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Campaign_Import_Template");
  XLSX.writeFile(workbook, "influenceiq_import_template.xlsx");
}

export function downloadErrorReport(invalidRows: ParsedImportRow[]): void {
  const rows = invalidRows.map((r) => ({
    Row: r.rowIndex,
    "Campaign Name": r.campaignName,
    "Influencer Name": r.influencerName,
    "Influencer Handle": r.influencerHandle,
    "Influencer Category": r.influencerCategory,
    Platform: r.platform,
    "Content Format": r.contentFormat,
    "Live Content URL": r.liveContentUrl,
    Errors: r.errors.join(" | "),
  }));

  const csv = Papa.unparse(rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `influenceiq_import_errors_${new Date().toISOString().split("T")[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const AVATAR_PALETTE = [
  "#4F46E5",
  "#7C3AED",
  "#2563EB",
  "#0EA5E9",
  "#059669",
  "#9333EA",
  "#EA580C",
];

export function commitImportedRows(
  validRows: ParsedImportRow[],
  existingCampaigns: Campaign[],
  existingInfluencers: Influencer[],
  existingContents: ContentRecord[]
): {
  campaigns: Campaign[];
  influencers: Influencer[];
  contents: ContentRecord[];
  createdCampaignsCount: number;
  createdInfluencersCount: number;
  importedContentCount: number;
} {
  const campaigns = [...existingCampaigns];
  const influencers = [...existingInfluencers];
  const contents = [...existingContents];

  let createdCampaignsCount = 0;
  let createdInfluencersCount = 0;
  let importedContentCount = 0;

  const todayIso = new Date().toISOString().split("T")[0];
  const nowIso = new Date().toISOString();

  for (let i = 0; i < validRows.length; i++) {
    const row = validRows[i];
    const platform = normalizePlatform(row.platform) ?? "Instagram";
    const category = normalizeCategory(row.influencerCategory);
    const contentFormat = normalizeFormat(row.contentFormat, platform);

    // 1. Find or create Campaign
    let campaign = campaigns.find(
      (c) => c.name.trim().toLowerCase() === row.campaignName.trim().toLowerCase()
    );
    if (!campaign) {
      const start = row.campaignStartDate || todayIso;
      const defaultEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      campaign = {
        id: `cmp-imp-${Date.now()}-${i}`,
        name: row.campaignName,
        brandName: row.brandName || "Imported Brand",
        startDate: start,
        endDate: row.campaignEndDate || defaultEnd,
        status: "Active",
        budget: 35000,
        objective: "Imported via Excel/CSV bulk campaign upload.",
        createdAt: nowIso,
      };
      campaigns.unshift(campaign);
      createdCampaignsCount++;
    }

    // 2. Find or create Influencer
    let influencer = influencers.find(
      (inf) =>
        inf.handle.trim().toLowerCase() === row.influencerHandle.trim().toLowerCase() &&
        inf.platform === platform
    );
    if (!influencer) {
      influencer = {
        id: `inf-imp-${Date.now()}-${i}`,
        name: row.influencerName,
        handle: row.influencerHandle,
        platform,
        category,
        followers: 180000 + ((i * 73000) % 450000),
        avatarColor: AVATAR_PALETTE[i % AVATAR_PALETTE.length],
        bio: `Imported ${category} creator on ${platform}.`,
        location: "Global",
      };
      influencers.unshift(influencer);
      createdInfluencersCount++;
    }

    // 3. Create ContentRecord with realistic baseline demo metrics
    const baseViews = 95000 + ((i * 48500) % 340000);
    const baseLikes = Math.round(baseViews * (0.048 + (i % 5) * 0.008));
    const baseComments = Math.round(baseLikes * 0.042);
    const baseShares = Math.round(baseLikes * 0.11);

    const newContent: ContentRecord = {
      id: `cnt-imp-${Date.now()}-${i}`,
      campaignId: campaign.id,
      influencerId: influencer.id,
      platform,
      contentFormat,
      url: row.liveContentUrl,
      title: `${campaign.name} — ${influencer.name} (${contentFormat})`,
      publishedAt: todayIso,
      views: baseViews,
      likes: baseLikes,
      comments: baseComments,
      shares: baseShares,
      reposts: platform === "X" ? Math.round(baseShares * 1.4) : undefined,
      replies: platform === "X" ? baseComments : undefined,
      reach: platform === "Instagram" ? Math.round(baseViews * 0.88) : undefined,
      impressions: platform === "X" ? Math.round(baseViews * 1.12) : undefined,
      lastUpdated: nowIso,
      syncStatus: "Synced",
    };

    contents.unshift(newContent);
    importedContentCount++;
  }

  return {
    campaigns,
    influencers,
    contents,
    createdCampaignsCount,
    createdInfluencersCount,
    importedContentCount,
  };
}
