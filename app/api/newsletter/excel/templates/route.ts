import { NextRequest, NextResponse } from "next/server";
import { getTemplates, createTemplate } from "@/lib/newsletter/excel";

export async function GET() {
  try {
    const templates = await getTemplates();
    return NextResponse.json(templates);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur lecture templates";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const template = await createTemplate(body);
    return NextResponse.json(template, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur création template";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
