export function formatNumber(
  value: number,
  mode: "compact" | "full" = "compact"
): string {
  if (!Number.isFinite(value)) return "0";
  if (mode === "full") {
    return new Intl.NumberFormat("en-US").format(Math.round(value));
  }
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2).replace(/\.00$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

export function formatPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "0.00%";
  return `${value.toFixed(decimals)}%`;
}

export function formatDateShort(dateStr: string): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatDateTime(isoStr: string | null): string {
  if (!isoStr) return "Never";
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return isoStr;
  return parsed.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function calculateEngagement(c: {
  likes: number;
  comments: number;
  shares: number;
  reposts?: number;
  replies?: number;
}): number {
  return (
    c.likes +
    c.comments +
    c.shares +
    (c.reposts ?? 0) +
    (c.replies ?? 0)
  );
}

export function calculateEngagementRate(
  engagement: number,
  views: number
): number {
  if (views <= 0) return 0;
  return (engagement / views) * 100;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "IQ";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
