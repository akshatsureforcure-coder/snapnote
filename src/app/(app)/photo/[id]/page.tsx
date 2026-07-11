import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import PhotoDetailClient from "@/components/PhotoDetailClient";

export const dynamic = "force-dynamic";

export default async function PhotoDetailPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: photo } = await supabase
    .from("photos")
    .select("*, category:categories(*)")
    .eq("id", params.id)
    .eq("user_id", user!.id)
    .maybeSingle();

  if (!photo) notFound();

  const { data: signed } = await supabase.storage
    .from("photos")
    .createSignedUrl(photo.image_path, 60 * 60);

  const { data: categories } = await supabase
    .from("categories")
    .select("name")
    .eq("user_id", user!.id);

  return (
    <PhotoDetailClient
      photo={{ ...photo, url: signed?.signedUrl ?? "" }}
      existingCategories={(categories ?? []).map((c) => c.name)}
    />
  );
}
