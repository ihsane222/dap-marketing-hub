import { NextRequest, NextResponse } from "next/server";

// TODO: integrate rss-parser for real RSS collection

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sourceId, url } = body;

    // Mock collected items — replace with real RSS parsing
    const items = [
      {
        titre: `[Mock] Nouvelle réglementation FSMA pour les courtiers`,
        resume: "La FSMA annonce de nouvelles exigences de transparence pour les intermédiaires d'assurance en Belgique.",
        date: new Date().toISOString().split("T")[0],
        source: sourceId || url,
      },
      {
        titre: `[Mock] Hausse des primes habitation en 2026`,
        resume: "Les assureurs belges prévoient une augmentation moyenne de 5% des primes habitation suite aux sinistres climatiques.",
        date: new Date().toISOString().split("T")[0],
        source: sourceId || url,
      },
      {
        titre: `[Mock] Épargne-pension : nouveaux plafonds fiscaux`,
        resume: "Le gouvernement fédéral confirme les nouveaux plafonds pour l'épargne-pension et l'épargne à long terme.",
        date: new Date().toISOString().split("T")[0],
        source: sourceId || url,
      },
    ];

    return NextResponse.json({ items, count: items.length });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("collect-rss error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
