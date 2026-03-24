import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/blog/llm";
import { SYSTEM_PROMPT_VEILLE, buildSuggestArticlesPrompt } from "@/lib/blog/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { newsItems } = body;

    const raw = await callLLM(
      SYSTEM_PROMPT_VEILLE,
      buildSuggestArticlesPrompt(newsItems)
    );

    const suggestions = parseJSONResponse<unknown[]>(raw);

    return NextResponse.json({ suggestions });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("suggest-articles error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
