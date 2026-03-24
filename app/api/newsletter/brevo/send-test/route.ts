import { NextRequest, NextResponse } from "next/server";
import { sendTestEmail } from "@/lib/newsletter/brevo";

export async function POST(req: NextRequest) {
  try {
    const { htmlContent, subject, testEmail } = await req.json();
    await sendTestEmail({ htmlContent, subject, testEmail });
    return NextResponse.json({ success: true });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur envoi test";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
