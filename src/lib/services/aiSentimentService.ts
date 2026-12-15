import {
  AISentimentInsight,
  Campaign,
  CommentRecord,
  Platform,
} from "@/types";

/**
 * Modular AI Sentiment Analysis Service
 * ------------------------------------
 * Prototype mode: computes rich, data-driven audience insights locally from
 * filtered sample comments using deterministic aggregation + heuristic synthesis.
 *
 * Production mode: swap `generateSentimentInsights` to POST filtered comment
 * batches to a server-side Next.js Route Handler (`/api/ai/sentiment`) that
 * reads `process.env.OPENAI_API_KEY` securely on the server.
 * NEVER expose API keys in client-side code.
 */
export async function generateSentimentInsights(
  comments: CommentRecord[],
  campaigns: Campaign[]
): Promise<AISentimentInsight> {
  // Simulate realistic async AI latency for demo UX
  await new Promise((resolve) => setTimeout(resolve, 650));

  const total = comments.length;
  const positiveCount = comments.filter((c) => c.sentiment === "Positive").length;
  const negativeCount = comments.filter((c) => c.sentiment === "Negative").length;
  const neutralCount = comments.filter((c) => c.sentiment === "Neutral").length;

  const positivePct = total > 0 ? Math.round((positiveCount / total) * 100) : 0;
  const negativePct = total > 0 ? Math.round((negativeCount / total) * 100) : 0;
  const neutralPct = total > 0 ? Math.max(0, 100 - positivePct - negativePct) : 0;

  const sentimentScore =
    total > 0
      ? Math.round(((positiveCount * 1 + neutralCount * 0.5) / total) * 100)
      : 0;

  const campaignMap = new Map(campaigns.map((c) => [c.id, c.name]));

  // Campaign-level summaries
  const campaignGroups = new Map<string, CommentRecord[]>();
  for (const c of comments) {
    const arr = campaignGroups.get(c.campaignId) ?? [];
    arr.push(c);
    campaignGroups.set(c.campaignId, arr);
  }

  const campaignSummaries = Array.from(campaignGroups.entries()).map(
    ([cmpId, list]) => {
      const pos = Math.round(
        (list.filter((x) => x.sentiment === "Positive").length / list.length) * 100
      );
      const neg = Math.round(
        (list.filter((x) => x.sentiment === "Negative").length / list.length) * 100
      );
      const neu = Math.max(0, 100 - pos - neg);
      const name = campaignMap.get(cmpId) ?? "Unknown Campaign";

      const takeaway =
        pos >= 65
          ? `Strong creator-audience fit driving high purchase intent (${pos}% positive).`
          : neg >= 25
            ? `Monitor stock/pricing friction raised across ${neg}% of comments.`
            : `Balanced curiosity with questions focused on specs and availability.`;

      return {
        campaignName: name,
        positivePct: pos,
        negativePct: neg,
        neutralPct: neu,
        takeaway,
      };
    }
  );

  // Platform-wise comparison
  const platforms: Platform[] = ["Instagram", "YouTube", "X"];
  const platformComparison = platforms
    .map((platform) => {
      const list = comments.filter((c) => c.platform === platform);
      if (list.length === 0) return null;
      const pos = Math.round(
        (list.filter((x) => x.sentiment === "Positive").length / list.length) * 100
      );
      const topicCounts = new Map<string, number>();
      for (const item of list) {
        topicCounts.set(item.topic, (topicCounts.get(item.topic) ?? 0) + 1);
      }
      const dominantTopic =
        Array.from(topicCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ??
        "General Feedback";

      const takeaway =
        platform === "YouTube"
          ? "Longer-form reviews generate detailed spec questions and high trust signals."
          : platform === "Instagram"
            ? "Visual Reels drive high aesthetic appreciation and quick shareability."
            : "Real-time threads surface candid pricing, meme banter, and availability asks.";

      return {
        platform,
        positivePct: pos,
        dominantTopic,
        takeaway,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  // Extract top topics per sentiment
  const positiveTopics = Array.from(
    new Set(comments.filter((c) => c.sentiment === "Positive").map((c) => c.topic))
  );
  const negativeTopics = Array.from(
    new Set(comments.filter((c) => c.sentiment === "Negative").map((c) => c.topic))
  );
  const questionComments = comments
    .filter((c) => c.text.includes("?"))
    .slice(0, 4)
    .map((c) => c.text);

  const overallSentimentSummary =
    total === 0
      ? "No comments match the active filter selection. Clear or broaden filters to analyze audience sentiment."
      : `Across ${total} analyzed comments, audience reception is ${
          positivePct >= 60 ? "strongly favorable" : positivePct >= 45 ? "moderately positive" : "mixed"
        } (${positivePct}% Positive, ${neutralPct}% Neutral, ${negativePct}% Negative). Creator authenticity and product performance lead positive drivers, while inventory availability and pricing sensitivity account for most critical feedback.`;

  return {
    generatedAt: new Date().toISOString(),
    overallSentimentSummary,
    sentimentScore,
    mostAppreciatedFeatures:
      positiveTopics.length > 0
        ? [
            ...positiveTopics.map((t) => `${t}: consistently praised across creator posts`),
            "Authentic creator demonstrations & side-by-side comparisons",
          ].slice(0, 4)
        : ["No positive feature clusters detected in current filter scope."],
    commonComplaints:
      negativeTopics.length > 0
        ? [
            ...negativeTopics.map((t) => `${t}: recurring friction point in critical replies`),
            "Desire for broader international promo code eligibility",
          ].slice(0, 4)
        : ["Minimal negative complaints detected in current filter scope."],
    recurringQuestions:
      questionComments.length > 0
        ? questionComments
        : [
            "Regional shipping & bundle discount availability",
            "Long-term durability comparisons vs. previous generation",
          ],
    campaignSummaries,
    platformComparison,
  };
}
