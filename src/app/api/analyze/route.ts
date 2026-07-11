import { NextResponse } from "next/server";
import { analyzeImage } from "@/lib/anthropic";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const { base64, mediaType } = await request.json();
  if (!base64 || !mediaType) {
    return NextResponse.json({ error: "Missing image data" }, { status: 400 });
  }

  const { data: categories } = await supabase
    .from("categories")
    .select("name")
    .eq("user_id", user.id);

  try {
    const result = await analyzeImage({
      base64,
      mediaType,
      existingCategories: (categories ?? []).map((c) => c.name),
    });
    return NextResponse.json(result);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "AI analysis failed", caption: "", category: "Uncategorized", source: "photo" },
      { status: 200 } // degrade gracefully — user can still caption manually
    );
  }
}
