import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/blog/llm";
import { SYSTEM_PROMPT_VEILLE, buildSuggestEvergreenPrompt } from "@/lib/blog/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { existingTitles, currentMonth } = body;

    const raw = await callLLM(
      SYSTEM_PROMPT_VEILLE,
      buildSuggestEvergreenPrompt(existingTitles, currentMonth)
    );

    const suggestions = parseJSONResponse<unknown[]>(raw);

    return NextResponse.json({ suggestions });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("suggest-evergreen error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
