import { NextRequest, NextResponse } from "next/server";
import { analyzeSeo } from "@/lib/blog/seo-analyzer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { titre, metaDescription, contenu, motsCles } = body;

    const score = analyzeSeo({ titre, metaDescription, contenu, motsCles });

    return NextResponse.json(score);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("seo-score error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
