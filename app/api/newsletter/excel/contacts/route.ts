import { NextRequest, NextResponse } from "next/server";
import { getContacts, createContact } from "@/lib/newsletter/excel";
import { Contact } from "@/lib/newsletter/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const filters: Record<string, string> = {};
    for (const key of ["type", "langue", "bureau", "statut", "search"]) {
      const value = searchParams.get(key);
      if (value) filters[key] = value;
    }
    const contacts = await getContacts(filters);
    return NextResponse.json(contacts);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur lecture contacts";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: Contact = await req.json();
    const contact = await createContact(body);
    return NextResponse.json(contact, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur création contact";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
