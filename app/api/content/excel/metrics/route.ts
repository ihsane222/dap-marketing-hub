import { NextRequest, NextResponse } from "next/server";
import { getMetriques } from "@/lib/content/excel";

export async function GET(req: NextRequest) {
  try {
    const metriques = await getMetriques();
    return NextResponse.json(metriques);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
