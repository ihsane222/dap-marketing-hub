import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/newsletter/llm";
import { buildNewsletterPrompt } from "@/lib/newsletter/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    // Support both naming conventions from client
    const segment = body.segment || "B2C";
    const monthTheme = body.monthTheme || body.theme || "";
    const blockCount = body.blockCount || body.nbBlocs || 5;
    const topics = body.topics || body.sujets || [];
    const tone = body.tone || body.ton || "Professionnel";
    const language = body.language || body.langue || "FR";

    const prompt = buildNewsletterPrompt({
      segment,
      monthTheme,
      blockCount,
      topics: Array.isArray(topics) ? topics : [],
      tone,
      language,
    });
    const response = await callLLM(prompt);
    const blocks = parseJSONResponse(response);
    return NextResponse.json({ blocks });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur génération";
    console.error("generate-newsletter error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
