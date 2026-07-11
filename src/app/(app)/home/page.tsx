import { createClient } from "@/lib/supabase/server";
import TopBar from "@/components/TopBar";
import FAB from "@/components/FAB";
import HomeGallery from "@/components/HomeGallery";
import type { PhotoWithCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: photos } = await supabase
    .from("photos")
    .select("*, category:categories(*)")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const withUrls: PhotoWithCategory[] = await Promise.all(
    (photos ?? []).map(async (p) => {
      const { data } = await supabase.storage
        .from("photos")
        .createSignedUrl(p.image_path, 60 * 60);
      return { ...p, url: data?.signedUrl ?? "" };
    })
  );

  return (
    <>
      <TopBar
        right={
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/20">
            <span className="material-symbols-outlined text-secondary">search</span>
          </button>
        }
      />
      <HomeGallery photos={withUrls} />
      <FAB />
    </>
  );
}
