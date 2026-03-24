import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/blog/llm";
import { SYSTEM_PROMPT_REDACTION, buildFaqPrompt } from "@/lib/blog/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const articleContent = body.contenu || body.articleContent || "";
    const keywords = body.motsCles || body.keywords || [];

    const raw = await callLLM(
      SYSTEM_PROMPT_REDACTION,
      buildFaqPrompt(articleContent, keywords) +
        `\n\nRéponds en JSON : un tableau de { "question": "...", "answer": "..." }`
    );

    const parsed = parseJSONResponse<{ question: string; answer: string }[]>(raw);

    // Format FAQ as markdown for the editor
    const faqMarkdown = parsed
      .map((item) => `### ${item.question}\n\n${item.answer}`)
      .join("\n\n");

    return NextResponse.json({ faq: faqMarkdown });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("generate-faq error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
