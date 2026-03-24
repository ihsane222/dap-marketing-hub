import { NextRequest, NextResponse } from "next/server";
import { callLLM } from "@/lib/blog/llm";
import { SYSTEM_PROMPT_REDACTION, buildEnrichPrompt } from "@/lib/blog/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { selectedText, instruction } = body;

    const response = await callLLM(
      SYSTEM_PROMPT_REDACTION,
      buildEnrichPrompt(selectedText, instruction)
    );

    return NextResponse.json({ enrichedText: response });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("enrich-section error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
