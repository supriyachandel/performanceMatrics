/**
 * X (Twitter) API v2 Service Module (Prototype / Future Production Adapter)
 * -------------------------------------------------------------------------
 * Authentication:
 *   - App-only Bearer Token (`X_BEARER_TOKEN`) or OAuth 2.0 PKCE User Context
 *     (`X_CLIENT_ID`, `X_CLIENT_SECRET`) stored strictly in server environment variables.
 *   - Uses `GET /2/tweets?ids=...&tweet.fields=public_metrics,non_public_metrics`.
 *
 * Required Permissions / Scopes:
 *   - `tweet.read`
 *   - `users.read`
 *   - `offline.access` (for 24-hour scheduled background refresh)
 *
 * Supported Metrics:
 *   - Views & Impressions (`impression_count` — non_public/organic requires OAuth user context)
 *   - Likes (`like_count`), Reposts (`retweet_count`), Replies (`reply_count`), Quotes (`quote_count`)
 *
 * IMPORTANT: In this prototype, no live X API connection exists.
 */
export const xServiceSpec = {
  platform: "X" as const,
  apiName: "X (Twitter) API v2",
  authType: "OAuth 2.0 PKCE + Server Bearer Token",
  requiredScopes: ["tweet.read", "users.read", "offline.access"],
  availableMetrics: [
    "Views",
    "Impressions (where available)",
    "Likes",
    "Reposts",
    "Replies",
    "Engagement Rate",
  ],
  unavailableInPrototype: ["Link Clicks (URL Clicks)", "Profile Visits"],
  docsUrl: "https://developer.x.com/en/docs/x-api",
};
