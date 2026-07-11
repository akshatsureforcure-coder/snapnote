"use client";

import { useEffect, useMemo, useState } from "react";
import TopBar from "@/components/TopBar";
import PhotoCard from "@/components/PhotoCard";
import { createClient } from "@/lib/supabase/client";
import type { PhotoWithCategory } from "@/lib/types";

export default function SearchPage() {
  const supabase = createClient();
  const [query, setQuery] = useState("");
  const [photos, setPhotos] = useState<PhotoWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from("photos")
        .select("*, category:categories(*)")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      const withUrls: PhotoWithCategory[] = await Promise.all(
        (data ?? []).map(async (p) => {
          const { data: signed } = await supabase.storage
            .from("photos")
            .createSignedUrl(p.image_path, 60 * 60);
          return { ...p, url: signed?.signedUrl ?? "" };
        })
      );
      setPhotos(withUrls);
      setLoading(false);
    }
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return photos;
    return photos.filter(
      (p) =>
        p.caption.toLowerCase().includes(q) ||
        p.category?.name.toLowerCase().includes(q)
    );
  }, [photos, query]);

  return (
    <>
      <TopBar title="Search" />
      <main className="px-margin-mobile pt-sm max-w-content mx-auto">
        <div className="relative mb-md">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
            search
          </span>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search captions or categories…"
            className="w-full bg-surface-container-lowest rounded-lg pl-11 pr-4 py-3 text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>

        {loading ? (
          <p className="text-body-md text-on-surface-variant text-center py-lg">Loading…</p>
        ) : filtered.length === 0 ? (
          <p className="text-body-md text-on-surface-variant text-center py-lg">
            No matches yet.
          </p>
        ) : (
          <div className="masonry-grid">
            {filtered.map((photo) => (
              <PhotoCard key={photo.id} photo={photo} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
