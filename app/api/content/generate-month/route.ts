import { NextRequest, NextResponse } from "next/server";
import { callLLM, parseJSONResponse } from "@/lib/content/llm";
import { buildMonthPrompt } from "@/lib/content/prompts";
import { generateId, MONTH_NAMES } from "@/lib/utils";
import type { Post } from "@/lib/content/types";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      month,
      year,
      frequency,
      pillarDistribution,
      publishDays,
      prioritySubjects,
      excludeSubjects,
      monthContext,
    } = body;

    const dayNameMap: Record<number, string> = {
      1: "Lundi",
      2: "Mardi",
      3: "Mercredi",
      4: "Jeudi",
      5: "Vendredi",
    };
    const publishDayNames = publishDays.map(
      (d: number) => dayNameMap[d] || `Jour ${d}`
    );

    const prompt = buildMonthPrompt({
      month: MONTH_NAMES[month - 1],
      year,
      frequency,
      pillarDistribution,
      publishDays: publishDayNames,
      prioritySubjects: prioritySubjects || [],
      excludeSubjects: excludeSubjects || [],
      monthContext: monthContext || "",
      existingSubjects: [],
    });

    const response = await callLLM(prompt);
    const generated = parseJSONResponse<
      Array<{
        date: string;
        pilier: string;
        cible: string;
        titre: string;
        contenu: string;
        hashtags: string;
        format: string;
        langue: string;
      }>
    >(response);

    const posts: Post[] = generated.map((g) => ({
      id: generateId(),
      date: g.date,
      pilier: g.pilier as Post["pilier"],
      cible: (g.cible || "Particulier") as Post["cible"],
      titre: g.titre,
      contenu: g.contenu,
      hashtags: g.hashtags,
      format: (g.format || "Texte simple") as Post["format"],
      statut: "brouillon" as const,
      url_linkedin: "",
      langue: (g.langue || "FR") as Post["langue"],
    }));

    return NextResponse.json({ posts });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erreur lors de la génération";
    console.error("generate-month error:", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
