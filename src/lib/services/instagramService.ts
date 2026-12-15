/**
 * Instagram Graph API Service Module (Prototype / Future Production Adapter)
 * --------------------------------------------------------------------------
 * Authentication:
 *   - Uses Meta OAuth 2.0 (Facebook Login for Business) exchanging a short-lived
 *     authorization code server-side using `META_APP_ID` and `META_APP_SECRET`.
 *   - Requires an Instagram Professional (Creator or Business) account linked
 *     to a Facebook Page.
 *
 * Required Permissions / Scopes:
 *   - `instagram_basic`
 *   - `instagram_manage_insights`
 *   - `pages_show_list`
 *   - `pages_read_engagement`
 *
 * Supported Metrics via Graph API (`/{ig-media-id}/insights`):
 *   - Views / Plays (`plays` for Reels, `impressions`)
 *   - Reach (`reach`)
 *   - Likes (`like_count`), Comments (`comments_count`), Shares (`shares`), Saves (`saved`)
 *
 * IMPORTANT: In this prototype, no live Meta Graph API connection exists.
 * Metrics shown in the dashboard are simulated sample data.
 */
export const instagramServiceSpec = {
  platform: "Instagram" as const,
  apiName: "Meta Instagram Graph API v21.0",
  authType: "OAuth 2.0 (Facebook Login for Business)",
  requiredScopes: [
    "instagram_basic",
    "instagram_manage_insights",
    "pages_show_list",
    "pages_read_engagement",
  ],
  availableMetrics: ["Views / Plays", "Likes", "Comments", "Shares", "Reach", "Engagement Rate"],
  unavailableInPrototype: ["Saves (requires Creator Insights token)", "Audience Demographics"],
  docsUrl: "https://developers.facebook.com/docs/instagram-platform",
};
