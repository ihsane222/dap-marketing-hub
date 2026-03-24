import { NextRequest, NextResponse } from "next/server";
import { updateSujet, deleteSujet } from "@/lib/content/excel";
import type { Sujet } from "@/lib/content/types";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body: Partial<Sujet> = await req.json();
    await updateSujet(params.id, body);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await deleteSujet(params.id);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
