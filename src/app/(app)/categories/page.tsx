import { createClient } from "@/lib/supabase/server";
import TopBar from "@/components/TopBar";
import CategoriesClient from "@/components/CategoriesClient";

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("user_id", user!.id)
    .order("name");

  const { data: photos } = await supabase
    .from("photos")
    .select("id, category_id")
    .eq("user_id", user!.id);

  const counts: Record<string, number> = {};
  (photos ?? []).forEach((p) => {
    if (p.category_id) counts[p.category_id] = (counts[p.category_id] ?? 0) + 1;
  });

  return (
    <>
      <TopBar title="Categories" />
      <CategoriesClient categories={categories ?? []} counts={counts} />
    </>
  );
}
