import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/newsletter/llm";
import { buildBlockPrompt } from "@/lib/newsletter/prompts";

export async function POST(req: NextRequest) {
  try {
    const { blockType, segment, topic, tone, language, instruction } = await req.json();
    const prompt = buildBlockPrompt({ blockType, segment, topic, tone, language, instruction });
    const response = await callLLM(prompt);
    const block = parseJSONResponse(response);
    return NextResponse.json({ block });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur génération bloc";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
