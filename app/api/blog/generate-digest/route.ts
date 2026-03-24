import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/blog/llm";
import { buildDigestPrompt } from "@/lib/blog/prompts";

const SYSTEM_PROMPT_DIGEST = "Tu es un rédacteur de digest interne pour DAP.";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newsItems = body.newsItems || body.actus_ids || [];
    const personalMessage = body.personalMessage || body.message_personnel || "";

    const raw = await callLLM(
      SYSTEM_PROMPT_DIGEST,
      buildDigestPrompt(newsItems, personalMessage) +
        `\n\nRéponds en JSON : { "titre": "...", "contenu_html": "<html>..." }`
    );

    const parsed = parseJSONResponse<{ titre: string; contenu_html: string }>(raw);

    return NextResponse.json({
      titre: parsed.titre,
      contenu_html: parsed.contenu_html,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("generate-digest error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
