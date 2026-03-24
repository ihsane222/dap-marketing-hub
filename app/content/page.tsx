import { MOCK_POSTS, MOCK_METRIQUES } from "@/lib/content/mock-data";
import type { Pilier } from "@/lib/content/types";
import { PILIER_COLORS } from "@/lib/content/types";
import { percentChange } from "@/lib/utils";
import { DashboardClient } from "./dashboard-client";

export default function DashboardPage() {
  // --- Filtrage mois courant (dynamique) et mois précédent ---
  const now = new Date();
  const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const previousMonth = now.getMonth() === 0
    ? `${now.getFullYear() - 1}-12`
    : `${now.getFullYear()}-${String(now.getMonth()).padStart(2, "0")}`;

  const postsThisMonth = MOCK_POSTS.filter((p) => p.date.startsWith(currentMonth));
  const metricsThisMonth = MOCK_METRIQUES.filter((m) => m.date.startsWith(currentMonth));
  const metricsPrevMonth = MOCK_METRIQUES.filter((m) => m.date.startsWith(previousMonth));

  // --- KPI: Posts ce mois ---
  const postsCount = postsThisMonth.length;
  const postsCountPrev = MOCK_POSTS.filter((p) => p.date.startsWith(previousMonth)).length;

  // --- KPI: Impressions totales ---
  const impressionsTotal = metricsThisMonth.reduce((s, m) => s + m.impressions, 0);
  const impressionsPrev = metricsPrevMonth.reduce((s, m) => s + m.impressions, 0);

  // --- KPI: Taux d'engagement moyen ---
  const totalEngagements = metricsThisMonth.reduce(
    (s, m) => s + m.likes + m.commentaires + m.partages,
    0
  );
  const engagementRate = impressionsTotal > 0 ? (totalEngagements / impressionsTotal) * 100 : 0;

  const totalEngagementsPrev = metricsPrevMonth.reduce(
    (s, m) => s + m.likes + m.commentaires + m.partages,
    0
  );
  const engagementRatePrev =
    impressionsPrev > 0 ? (totalEngagementsPrev / impressionsPrev) * 100 : 0;

  // --- KPI: Meilleur post (le plus de likes ce mois) ---
  const postMetricsMap = new Map(
    metricsThisMonth.filter((m) => m.post_id).map((m) => [m.post_id, m])
  );
  let bestPost = postsThisMonth[0];
  let bestLikes = 0;
  for (const post of postsThisMonth) {
    const metric = postMetricsMap.get(post.id);
    if (metric && metric.likes > bestLikes) {
      bestLikes = metric.likes;
      bestPost = post;
    }
  }

  // --- KPI: Nouveaux followers ---
  const sortedMetrics = [...metricsThisMonth].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const newFollowers =
    sortedMetrics.length >= 2
      ? sortedMetrics[sortedMetrics.length - 1].followers_total - sortedMetrics[0].followers_total
      : 0;

  const sortedMetricsPrev = [...metricsPrevMonth].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const newFollowersPrev =
    sortedMetricsPrev.length >= 2
      ? sortedMetricsPrev[sortedMetricsPrev.length - 1].followers_total -
        sortedMetricsPrev[0].followers_total
      : 0;

  // --- KPI: Posts en attente (brouillon) ---
  const postsBrouillon = MOCK_POSTS.filter((p) => p.statut === "brouillon").length;

  // --- Données pour le graphique "Performance par pilier" ---
  const pillarStats: Record<Pilier, { totalEngagement: number; totalImpressions: number }> = {
    "Conseil Pratique": { totalEngagement: 0, totalImpressions: 0 },
    "Vie de DAP": { totalEngagement: 0, totalImpressions: 0 },
    Décryptage: { totalEngagement: 0, totalImpressions: 0 },
  };
  for (const post of postsThisMonth) {
    const metric = postMetricsMap.get(post.id);
    if (metric) {
      pillarStats[post.pilier].totalEngagement +=
        metric.likes + metric.commentaires + metric.partages;
      pillarStats[post.pilier].totalImpressions += metric.impressions;
    }
  }
  const pillarChartData = (Object.keys(pillarStats) as Pilier[]).map((pilier) => {
    const s = pillarStats[pilier];
    return {
      pilier,
      engagement: s.totalImpressions > 0 ? +((s.totalEngagement / s.totalImpressions) * 100).toFixed(2) : 0,
      color: PILIER_COLORS[pilier],
    };
  });

  // --- Données pour le line chart (impressions par semaine, 12 semaines) ---
  const impressionsChartData = MOCK_METRIQUES.map((m) => ({
    date: m.date,
    impressions: m.impressions,
  }));

  // --- Trends (% change) ---
  const trends = {
    posts: percentChange(postsCount, postsCountPrev),
    impressions: percentChange(impressionsTotal, impressionsPrev),
    engagement: percentChange(
      Math.round(engagementRate * 100),
      Math.round(engagementRatePrev * 100)
    ),
    followers: percentChange(newFollowers, newFollowersPrev),
  };

  // --- 10 posts les plus récents ---
  const recentPosts = [...MOCK_POSTS]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 10)
    .map((post) => {
      const metric = MOCK_METRIQUES.find((m) => m.post_id === post.id);
      const imp = metric?.impressions ?? 0;
      const eng = metric
        ? imp > 0
          ? +((
              ((metric.likes + metric.commentaires + metric.partages) / imp) *
              100
            ).toFixed(2))
          : 0
        : null;
      return { ...post, impressions: imp, engagementPct: eng };
    });

  return (
    <DashboardClient
      kpis={{
        postsCount,
        impressionsTotal,
        engagementRate: +engagementRate.toFixed(2),
        bestPost: bestPost
          ? { titre: bestPost.titre, likes: bestLikes }
          : { titre: "-", likes: 0 },
        newFollowers,
        postsBrouillon,
      }}
      trends={trends}
      impressionsChartData={impressionsChartData}
      pillarChartData={pillarChartData}
      recentPosts={recentPosts}
    />
  );
}
