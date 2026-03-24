import { NextResponse } from "next/server";
import { getHistorique } from "@/lib/newsletter/excel";

export async function GET() {
  try {
    const historique = await getHistorique();
    return NextResponse.json(historique);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur lecture historique";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
