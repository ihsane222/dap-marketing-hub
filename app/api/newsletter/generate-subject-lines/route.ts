import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/newsletter/llm";
import { buildSubjectLinesPrompt } from "@/lib/newsletter/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newsletterSummary = body.newsletterSummary || body.theme || body.subject || "Newsletter DAP";
    const segment = body.segment || "B2C";
    const language = body.language || body.langue || "FR";

    const prompt = buildSubjectLinesPrompt({ newsletterSummary, segment, language });
    const response = await callLLM(prompt);

    let subjects: string[];
    try {
      const parsed = parseJSONResponse<string[] | Array<{ subject: string }>>(response);
      if (Array.isArray(parsed)) {
        subjects = parsed.map((s) => typeof s === "string" ? s : s.subject || String(s));
      } else {
        subjects = [String(parsed)];
      }
    } catch {
      // Fallback: extract lines that look like subject lines
      subjects = response
        .split("\n")
        .map((l) => l.replace(/^[\d\-.*]+\s*/, "").replace(/^["']|["']$/g, "").trim())
        .filter((l) => l.length > 10 && l.length < 100)
        .slice(0, 5);
    }

    return NextResponse.json({ subjects });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur génération objets";
    console.error("generate-subject-lines error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
