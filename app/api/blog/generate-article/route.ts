import { NextRequest, NextResponse } from "next/server";
import { callLLMLong, parseJSONResponse } from "@/lib/blog/llm";
import { SYSTEM_PROMPT_REDACTION, buildArticlePrompt } from "@/lib/blog/prompts";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Accept both FR (from frontend) and EN field names
    const title = body.titre || body.title || "";
    const category = body.categorie || body.category || "Conseil";
    const target = body.cible || body.target || "Tous";
    const tone = body.ton || body.tone || "Expert accessible";
    const length = body.longueurCible || body.length || 1000;
    const keywords: string[] = body.motsClesSeo || body.keywords || [];
    const sourceNews = body.actualiteSource || body.sourceNews || undefined;
    const angle = body.angleSpecifique || body.angle || undefined;

    // Build includeOptions from checkboxes
    const includeOptions: string[] = [];
    if (body.inclureFaq) includeOptions.push("FAQ");
    if (body.inclureCta) includeOptions.push("CTA");
    if (body.inclureLiens) includeOptions.push("Liens internes");
    if (body.inclureExemples) includeOptions.push("Exemples chiffrés");
    if (body.includeOptions) includeOptions.push(...body.includeOptions);

    // Mode: alternative titles only
    if (body.mode === "titres-alternatifs") {
      const { callLLM } = await import("@/lib/blog/llm");
      const raw = await callLLM(
        SYSTEM_PROMPT_REDACTION,
        `Propose 5 titres alternatifs optimisés SEO pour un article de blog sur le sujet suivant :
- Titre actuel : ${title}
- Catégorie : ${category}
- Cible : ${target}
- Mots-clés : ${keywords.join(", ")}

Réponds en JSON : { "titres": ["titre1", "titre2", ...] }`
      );
      const parsed = parseJSONResponse<{ titres: string[] }>(raw);
      return NextResponse.json({ titres: parsed.titres });
    }

    const raw = await callLLMLong(
      SYSTEM_PROMPT_REDACTION,
      buildArticlePrompt({ title, category, target, tone, length, keywords, sourceNews, angle, includeOptions }) +
        `\n\nRéponds en JSON avec cette structure exacte :
{
  "content": "Le contenu complet de l'article en Markdown",
  "metaDescription": "Meta description de 120-160 caractères",
  "titleSuggestions": ["titre alternatif 1", "titre alternatif 2", "titre alternatif 3"]
}`
    );

    const parsed = parseJSONResponse<{
      content: string;
      metaDescription: string;
      titleSuggestions: string[];
    }>(raw);

    return NextResponse.json({
      contenu: parsed.content,
      metaDescription: parsed.metaDescription,
      titres: parsed.titleSuggestions,
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur inconnue";
    console.error("generate-article error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
