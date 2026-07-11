"use client";

import { useMemo, useState } from "react";
import CategoryChips from "./CategoryChips";
import PhotoCard from "./PhotoCard";
import type { PhotoWithCategory } from "@/lib/types";

export default function HomeGallery({ photos }: { photos: PhotoWithCategory[] }) {
  const [active, setActive] = useState("All");

  const categoryNames = useMemo(() => {
    const names = new Set<string>();
    photos.forEach((p) => p.category && names.add(p.category.name));
    return Array.from(names);
  }, [photos]);

  const filtered = useMemo(() => {
    if (active === "All") return photos;
    return photos.filter((p) => p.category?.name === active);
  }, [photos, active]);

  return (
    <>
      <CategoryChips categories={categoryNames} active={active} onChange={setActive} />
      <main className="px-margin-mobile pt-sm max-w-content mx-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-xl">
            <span className="material-symbols-outlined text-outline" style={{ fontSize: 40 }}>
              photo_library
            </span>
            <p className="text-body-md text-on-surface-variant mt-2">
              {photos.length === 0
                ? "Nothing saved yet. Tap + to add your first note."
                : "Nothing in this category yet."}
            </p>
          </div>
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
