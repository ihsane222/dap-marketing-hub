import { NextRequest, NextResponse } from "next/server";
import { updateContact, deleteContact } from "@/lib/newsletter/excel";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    const contact = await updateContact(params.id, body);
    return NextResponse.json(contact);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur mise à jour contact";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await deleteContact(params.id);
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur suppression contact";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
