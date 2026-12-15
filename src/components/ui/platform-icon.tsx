import React from "react";
import { Platform } from "@/types";
import { cn } from "@/lib/utils/cn";

export function PlatformIcon({
  platform,
  size = "md",
  showLabel = false,
}: {
  platform: Platform;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}) {
  const dims =
    size === "sm"
      ? "h-6 w-6 rounded-md"
      : size === "lg"
        ? "h-10 w-10 rounded-xl"
        : "h-7 w-7 rounded-lg";
  const svgSize = size === "sm" ? 13 : size === "lg" ? 20 : 15;

  const badge = (() => {
    if (platform === "Instagram") {
      return (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-gradient-to-tr from-amber-500 via-pink-500 to-violet-600 text-white shadow-soft",
            dims
          )}
          title="Instagram"
        >
          <svg
            width={svgSize}
            height={svgSize}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
          </svg>
        </span>
      );
    }

    if (platform === "YouTube") {
      return (
        <span
          className={cn(
            "inline-flex shrink-0 items-center justify-center bg-red-600 text-white shadow-soft",
            dims
          )}
          title="YouTube"
        >
          <svg
            width={svgSize}
            height={svgSize}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
          </svg>
        </span>
      );
    }

    return (
      <span
        className={cn(
          "inline-flex shrink-0 items-center justify-center bg-slate-900 text-white shadow-soft",
          dims
        )}
        title="X (Twitter)"
      >
        <svg
          width={svgSize - 1}
          height={svgSize - 1}
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </span>
    );
  })();

  if (!showLabel) return badge;
  return (
    <span className="inline-flex items-center gap-2">
      {badge}
      <span className="text-xs font-medium text-slate-700">{platform}</span>
    </span>
  );
}
