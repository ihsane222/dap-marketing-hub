import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/newsletter/llm";
import { buildRegenerateBlockPrompt } from "@/lib/newsletter/prompts";

export async function POST(req: NextRequest) {
  try {
    const { blockContent, instruction } = await req.json();
    const prompt = buildRegenerateBlockPrompt(blockContent, instruction);
    const response = await callLLM(prompt);
    const block = parseJSONResponse(response);
    return NextResponse.json({ block });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur régénération bloc";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
