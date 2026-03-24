import { NextRequest, NextResponse } from "next/server";
import { updateNewsletter, deleteNewsletter } from "@/lib/newsletter/excel";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const newsletter = await updateNewsletter(params.id, body);
    return NextResponse.json(newsletter);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur mise à jour newsletter";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteNewsletter(params.id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur suppression newsletter";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
