import {
  MOCK_CONTACTS,
  MOCK_NEWSLETTERS,
  MOCK_METRIQUES,
} from "@/lib/newsletter/mock-data";
import type { Newsletter, NewsletterMetrique } from "@/lib/newsletter/types";
import DashboardClient from "./dashboard-client";

export default function DashboardPage() {
  // --- Contacts actifs ---
  const contactsActifs = MOCK_CONTACTS.filter((c) => c.statut === "actif");
  const totalActifs = contactsActifs.length;
  const b2cCount = contactsActifs.filter((c) => c.type === "B2C").length;
  const b2bCount = contactsActifs.filter((c) => c.type === "B2B").length;

  // --- Newsletters envoyées ce mois ---
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const newslettersEnvoyeesCeMois = MOCK_NEWSLETTERS.filter((nl) => {
    if (nl.statut !== "envoyée" || !nl.date_envoi) return false;
    const d = new Date(nl.date_envoi);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).length;

  // --- Taux d'ouverture moyen ---
  const metriquesEnvoyees = MOCK_METRIQUES.filter((m) => m.envoyes > 0);
  const tauxOuvertureMoyen =
    metriquesEnvoyees.length > 0
      ? metriquesEnvoyees.reduce((sum, m) => sum + m.taux_ouverture, 0) /
        metriquesEnvoyees.length
      : 0;

  // --- Taux de clic moyen ---
  const tauxClicMoyen =
    metriquesEnvoyees.length > 0
      ? metriquesEnvoyees.reduce((sum, m) => sum + m.taux_clic, 0) /
        metriquesEnvoyees.length
      : 0;

  // --- Désabonnements ce mois ---
  const desabonnementsCeMois = MOCK_METRIQUES.filter((m) => {
    const d = new Date(m.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  }).reduce((sum, m) => sum + m.desabonnes, 0);

  // --- Prochaine newsletter programmée ---
  const prochaine = MOCK_NEWSLETTERS.find(
    (nl) => nl.statut === "programmée"
  ) as Newsletter | undefined;

  // --- Trend: compare last 2 months of metrics ---
  const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear;

  function avgForMonth(
    metrics: NewsletterMetrique[],
    month: number,
    year: number,
    field: "taux_ouverture" | "taux_clic"
  ) {
    const filtered = metrics.filter((m) => {
      const d = new Date(m.date);
      return d.getMonth() === month && d.getFullYear() === year;
    });
    if (filtered.length === 0) return null;
    return filtered.reduce((s, m) => s + m[field], 0) / filtered.length;
  }

  const ouverturePrevious = avgForMonth(
    MOCK_METRIQUES,
    previousMonth,
    previousYear,
    "taux_ouverture"
  );
  const ouvertureCurrent = avgForMonth(
    MOCK_METRIQUES,
    currentMonth,
    currentYear,
    "taux_ouverture"
  );
  const clicPrevious = avgForMonth(
    MOCK_METRIQUES,
    previousMonth,
    previousYear,
    "taux_clic"
  );
  const clicCurrent = avgForMonth(
    MOCK_METRIQUES,
    currentMonth,
    currentYear,
    "taux_clic"
  );

  function computeTrend(
    current: number | null,
    previous: number | null
  ): number | undefined {
    if (current === null || previous === null || previous === 0) return undefined;
    return Math.round(((current - previous) / previous) * 100);
  }

  const trendOuverture = computeTrend(ouvertureCurrent, ouverturePrevious);
  const trendClic = computeTrend(clicCurrent, clicPrevious);

  // --- Chart data: monthly taux ---
  const monthNames = [
    "Jan",
    "Fév",
    "Mar",
    "Avr",
    "Mai",
    "Jun",
    "Jul",
    "Aoû",
    "Sep",
    "Oct",
    "Nov",
    "Déc",
  ];

  // Group metrics by month
  const chartData: {
    mois: string;
    ouverture: number;
    clic: number;
  }[] = [];

  const seen = new Map<string, { ouvertures: number[]; clics: number[] }>();
  for (const m of MOCK_METRIQUES) {
    const d = new Date(m.date);
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
    if (!seen.has(key)) seen.set(key, { ouvertures: [], clics: [] });
    seen.get(key)!.ouvertures.push(m.taux_ouverture);
    seen.get(key)!.clics.push(m.taux_clic);
  }

  const sortedKeys = Array.from(seen.keys()).sort();
  for (const key of sortedKeys) {
    const { ouvertures, clics } = seen.get(key)!;
    const month = parseInt(key.split("-")[1]);
    chartData.push({
      mois: monthNames[month],
      ouverture: parseFloat(
        (ouvertures.reduce((a, b) => a + b, 0) / ouvertures.length).toFixed(1)
      ),
      clic: parseFloat(
        (clics.reduce((a, b) => a + b, 0) / clics.length).toFixed(1)
      ),
    });
  }

  // --- Segment performance ---
  const b2cMetrics = MOCK_METRIQUES.filter((m) => {
    const nl = MOCK_NEWSLETTERS.find((n) => n.id === m.newsletter_id);
    return nl?.segment === "B2C";
  });
  const b2bMetrics = MOCK_METRIQUES.filter((m) => {
    const nl = MOCK_NEWSLETTERS.find((n) => n.id === m.newsletter_id);
    return nl?.segment === "B2B";
  });
  const tousMetrics = MOCK_METRIQUES.filter((m) => {
    const nl = MOCK_NEWSLETTERS.find((n) => n.id === m.newsletter_id);
    return nl?.segment === "Tous";
  });

  function avgOuverture(metrics: NewsletterMetrique[]): number {
    if (metrics.length === 0) return 0;
    return parseFloat(
      (
        metrics.reduce((s, m) => s + m.taux_ouverture, 0) / metrics.length
      ).toFixed(1)
    );
  }

  const segmentData = [
    { segment: "B2C", ouverture: avgOuverture(b2cMetrics) },
    { segment: "B2B", ouverture: avgOuverture(b2bMetrics) },
    { segment: "Tous", ouverture: avgOuverture(tousMetrics) },
  ];

  // --- Table data: newsletters with metrics ---
  const tableData = MOCK_NEWSLETTERS.filter((nl) => nl.statut === "envoyée")
    .sort(
      (a, b) =>
        new Date(b.date_envoi).getTime() - new Date(a.date_envoi).getTime()
    )
    .slice(0, 10)
    .map((nl) => {
      const m = MOCK_METRIQUES.find((met) => met.newsletter_id === nl.id);
      return {
        id: nl.id,
        date: nl.date_envoi,
        objet: nl.objet,
        segment: nl.segment,
        envoyes: m?.envoyes ?? 0,
        tauxOuverture: m?.taux_ouverture ?? 0,
        tauxClic: m?.taux_clic ?? 0,
        desabonnes: m?.desabonnes ?? 0,
      };
    });

  return (
    <DashboardClient
      totalActifs={totalActifs}
      b2cCount={b2cCount}
      b2bCount={b2bCount}
      newslettersEnvoyeesCeMois={newslettersEnvoyeesCeMois}
      tauxOuvertureMoyen={tauxOuvertureMoyen}
      tauxClicMoyen={tauxClicMoyen}
      trendOuverture={trendOuverture}
      trendClic={trendClic}
      desabonnementsCeMois={desabonnementsCeMois}
      prochaineDate={prochaine?.date_envoi ?? null}
      prochaineSegment={prochaine?.segment ?? null}
      chartData={chartData}
      segmentData={segmentData}
      tableData={tableData}
    />
  );
}
