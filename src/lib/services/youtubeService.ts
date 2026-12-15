/**
 * YouTube Data API v3 & Analytics API Service Module (Prototype / Future Adapter)
 * -------------------------------------------------------------------------------
 * Authentication:
 *   - Public video statistics (`views`, `likes`, `comments`) can use a server-side
 *     `YOUTUBE_API_KEY` via `GET https://www.googleapis.com/youtube/v3/videos?part=statistics`.
 *   - Creator-owned Shares & deeper retention metrics require Google OAuth 2.0
 *     (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) with YouTube Analytics API.
 *
 * Required Permissions / Scopes:
 *   - `https://www.googleapis.com/auth/youtube.readonly`
 *   - `https://www.googleapis.com/auth/yt-analytics.readonly`
 *
 * Supported Metrics:
 *   - Views (`viewCount`)
 *   - Likes (`likeCount`)
 *   - Comments (`commentCount`)
 *   - Shares (`shares` via YouTube Analytics API when creator OAuth is granted)
 *
 * IMPORTANT: In this prototype, no live Google/YouTube API connection exists.
 */
export const youtubeServiceSpec = {
  platform: "YouTube" as const,
  apiName: "YouTube Data API v3 & Analytics API",
  authType: "API Key (Public Stats) + Google OAuth 2.0 (Analytics)",
  requiredScopes: [
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
  ],
  availableMetrics: ["Views", "Likes", "Comments", "Shares (where available)", "Engagement Rate"],
  unavailableInPrototype: ["Watch Time / Avg View Duration", "CTR Impressions"],
  docsUrl: "https://developers.google.com/youtube/v3",
};
