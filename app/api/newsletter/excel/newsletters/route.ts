import { NextRequest, NextResponse } from "next/server";
import { getNewsletters, createNewsletter } from "@/lib/newsletter/excel";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const filters: Record<string, string> = {};
    for (const key of ["statut", "segment", "langue", "search"]) {
      const value = searchParams.get(key);
      if (value) filters[key] = value;
    }
    const newsletters = await getNewsletters(filters);
    return NextResponse.json(newsletters);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur lecture newsletters";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const newsletter = await createNewsletter(body);
    return NextResponse.json(newsletter, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur création newsletter";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
