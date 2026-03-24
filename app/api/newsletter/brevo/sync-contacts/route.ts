import { NextRequest, NextResponse } from "next/server";
import { getContacts } from "@/lib/newsletter/excel";
import { syncContacts } from "@/lib/newsletter/brevo";

export async function POST(_req: NextRequest) {
  try {
    const contacts = await getContacts();
    const summary = await syncContacts(contacts);
    return NextResponse.json(summary);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur synchronisation contacts";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
