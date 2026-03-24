import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/content/llm";
import { buildSuggestSubjectsPrompt } from "@/lib/content/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const existingSubjects: string[] = body.existingSubjects || [];

    const prompt = buildSuggestSubjectsPrompt(existingSubjects);
    const response = await callLLM(prompt);
    const suggestions = parseJSONResponse<
      Array<{
        categorie: string;
        titre: string;
        description: string;
      }>
    >(response);

    return NextResponse.json({ suggestions });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erreur lors de la suggestion";
    console.error("suggest-subjects error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
