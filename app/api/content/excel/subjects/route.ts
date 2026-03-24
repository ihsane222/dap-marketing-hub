import { NextRequest, NextResponse } from "next/server";
import { getSujets, createSujet } from "@/lib/content/excel";
import type { Sujet } from "@/lib/content/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const categorie = searchParams.get("categorie");
    const statut = searchParams.get("statut");

    const filters: { categorie?: string; statut?: string } = {};
    if (categorie) filters.categorie = categorie;
    if (statut) filters.statut = statut;

    const sujets = await getSujets(
      Object.keys(filters).length > 0 ? filters : undefined
    );

    return NextResponse.json(sujets);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: Sujet = await req.json();
    await createSujet(body);
    return NextResponse.json({ success: true, sujet: body });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
