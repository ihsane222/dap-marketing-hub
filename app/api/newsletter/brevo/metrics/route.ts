import { NextResponse } from "next/server";
import { getAllCampaignMetrics } from "@/lib/newsletter/brevo";

export async function GET() {
  try {
    const metrics = await getAllCampaignMetrics();
    return NextResponse.json(metrics);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur récupération métriques";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
