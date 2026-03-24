import { NextRequest, NextResponse } from "next/server";

// TODO: implement WordPress REST API integration

export async function POST(req: NextRequest) {
  try {
    // Read body to validate request format
    const body = await req.json();
    const { title, content, slug, categories, status } = body;

    // Validate required fields
    if (!title || !content) {
      return NextResponse.json(
        { error: "Titre et contenu requis." },
        { status: 400 }
      );
    }

    // Suppress unused variable warnings
    void slug;
    void categories;
    void status;

    return NextResponse.json({
      success: false,
      message: "WordPress non configuré. Ajoutez les credentials dans Paramètres.",
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Erreur";
    console.error("wordpress-publish error:", msg);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
