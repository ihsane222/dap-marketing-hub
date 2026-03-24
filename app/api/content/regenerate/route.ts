import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/content/llm";
import { buildRegeneratePrompt } from "@/lib/content/prompts";
import { getPostById } from "@/lib/content/excel";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { postId, instruction, currentContent } = body;

    if (!instruction) {
      return NextResponse.json(
        { error: "instruction est requis" },
        { status: 400 }
      );
    }

    // Either use provided content directly, or fetch from Excel by postId
    let content = currentContent;
    if (!content && postId) {
      const post = await getPostById(postId);
      if (!post) {
        return NextResponse.json(
          { error: `Post ${postId} introuvable` },
          { status: 404 }
        );
      }
      content = post.contenu;
    }

    if (!content) {
      return NextResponse.json(
        { error: "Contenu requis (currentContent ou postId valide)" },
        { status: 400 }
      );
    }

    const prompt = buildRegeneratePrompt(content, instruction);
    const response = await callLLM(prompt);
    const result = parseJSONResponse<{
      titre: string;
      contenu: string;
      hashtags: string;
    }>(response);

    return NextResponse.json({ result });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erreur lors de la régénération";
    console.error("regenerate error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
