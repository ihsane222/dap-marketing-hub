import { NextRequest, NextResponse } from "next/server";
import { createCampaign, sendCampaign } from "@/lib/newsletter/brevo";
import { updateNewsletter } from "@/lib/newsletter/excel";

export async function POST(req: NextRequest) {
  try {
    const { newsletterId, htmlContent, textContent, subject, segment, scheduledAt } = await req.json();

    // Map segment to Brevo list IDs (placeholder — real IDs from Brevo after sync)
    const listIds = segment === "B2B" ? [2] : segment === "B2C" ? [1] : [1, 2];

    const { campaignId } = await createCampaign({
      name: `DAP Newsletter - ${subject}`,
      htmlContent,
      textContent,
      subject,
      listIds,
      scheduledAt,
    });

    if (!scheduledAt) {
      await sendCampaign(campaignId);
      await updateNewsletter(newsletterId, { statut: "envoyée" });
    } else {
      await updateNewsletter(newsletterId, { statut: "programmée" });
    }

    return NextResponse.json({ campaignId });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur envoi campagne";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
