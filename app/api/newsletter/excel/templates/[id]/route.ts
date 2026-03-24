import { NextRequest, NextResponse } from "next/server";
import { updateTemplate, deleteTemplate } from "@/lib/newsletter/excel";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const template = await updateTemplate(params.id, body);
    return NextResponse.json(template);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur mise à jour template";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteTemplate(params.id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur suppression template";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
