import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/content/llm";
import { buildCustomPrompt } from "@/lib/content/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { idea, pillar, target, tone, format, length, language, cta, hashtags } = body;

    const prompt = buildCustomPrompt({
      idea,
      pillar,
      target,
      tone,
      format,
      length: length || 1200,
      language: language || "FR",
      cta: cta || null,
      hashtags: hashtags || null,
    });

    const response = await callLLM(prompt);
    const variants = parseJSONResponse<
      Array<{
        titre: string;
        contenu: string;
        hashtags: string;
        style: string;
      }>
    >(response);

    return NextResponse.json({ variants });
  } catch (error: any) {
    console.error("generate-custom error:", error);
    return NextResponse.json(
      { error: error.message || "Erreur lors de la génération" },
      { status: 500 }
    );
  }
}
