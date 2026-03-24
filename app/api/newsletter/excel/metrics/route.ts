import { NextResponse } from "next/server";
import { getMetriques } from "@/lib/newsletter/excel";

export async function GET() {
  try {
    const metriques = await getMetriques();
    return NextResponse.json(metriques);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur lecture métriques";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
