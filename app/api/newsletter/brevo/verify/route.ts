import { NextRequest, NextResponse } from "next/server";
import { verifyApiKey } from "@/lib/newsletter/brevo";

export async function POST(req: NextRequest) {
  try {
    const { apiKey } = await req.json();
    const result = await verifyApiKey(apiKey);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur vérification API key";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
