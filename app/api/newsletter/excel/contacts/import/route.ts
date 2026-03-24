import { NextRequest, NextResponse } from "next/server";
import { importContacts } from "@/lib/newsletter/excel";
import { Contact } from "@/lib/newsletter/types";

export async function POST(req: NextRequest) {
  try {
    const { contacts }: { contacts: Contact[] } = await req.json();
    const result = await importContacts(contacts);
    return NextResponse.json(result);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur import contacts";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
