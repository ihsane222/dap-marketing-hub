import { NextResponse } from "next/server";
import { getConfig } from "@/lib/newsletter/excel";

export async function GET() {
  try {
    const config = await getConfig();
    return NextResponse.json(config);
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur lecture configuration";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
