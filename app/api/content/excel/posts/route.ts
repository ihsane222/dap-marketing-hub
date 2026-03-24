import { NextRequest, NextResponse } from "next/server";
import { getPosts, createPost } from "@/lib/content/excel";
import type { Post } from "@/lib/content/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const statut = searchParams.get("statut");
    const pilier = searchParams.get("pilier");

    const filters: {
      month?: number;
      year?: number;
      statut?: string;
      pilier?: string;
    } = {};

    if (month) filters.month = parseInt(month, 10);
    if (year) filters.year = parseInt(year, 10);
    if (statut) filters.statut = statut;
    if (pilier) filters.pilier = pilier;

    const posts = await getPosts(
      Object.keys(filters).length > 0 ? filters : undefined
    );

    return NextResponse.json(posts);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body: Post = await req.json();
    await createPost(body);
    return NextResponse.json({ success: true, post: body });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
