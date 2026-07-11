"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import TopBar from "./TopBar";
import { createClient } from "@/lib/supabase/client";
import type { PhotoWithCategory } from "@/lib/types";

export default function PhotoDetailClient({
  photo,
  existingCategories,
}: {
  photo: PhotoWithCategory;
  existingCategories: string[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const [editing, setEditing] = useState(false);
  const [caption, setCaption] = useState(photo.caption);
  const [category, setCategory] = useState(photo.category?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const date = new Date(photo.created_at).toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  async function handleSave() {
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let categoryId: string | null = null;
    const trimmed = category.trim();
    if (trimmed) {
      const { data: existing } = await supabase
        .from("categories")
        .select("id")
        .eq("user_id", user.id)
        .ilike("name", trimmed)
        .maybeSingle();
      if (existing) {
        categoryId = existing.id;
      } else {
        const { data: created } = await supabase
          .from("categories")
          .insert({ user_id: user.id, name: trimmed })
          .select("id")
          .single();
        categoryId = created?.id ?? null;
      }
    }

    await supabase
      .from("photos")
      .update({ caption: caption.trim(), category_id: categoryId })
      .eq("id", photo.id);

    setSaving(false);
    setEditing(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!confirm("Delete this note? This can't be undone.")) return;
    setDeleting(true);
    await supabase.storage.from("photos").remove([photo.image_path]);
    await supabase.from("photos").delete().eq("id", photo.id);
    router.push("/home");
    router.refresh();
  }

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({ text: photo.caption, url: photo.url });
      } catch {
        // user cancelled — ignore
      }
    } else {
      await navigator.clipboard.writeText(photo.url);
      alert("Link copied to clipboard (expires in 1 hour).");
    }
  }

  return (
    <div className="min-h-screen">
      <TopBar showBack />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} alt={caption} className="w-full max-h-[60vh] object-cover" />

      <div className="px-margin-mobile max-w-content mx-auto py-md">
        <div className="flex items-center gap-2 mb-sm">
          {photo.category?.name && !editing && (
            <span className="px-sm py-1 bg-surface-container-high rounded-full text-label-sm text-secondary">
              {photo.category.name}
            </span>
          )}
          <span className="text-label-sm text-on-surface-variant">{date}</span>
        </div>

        {editing ? (
          <div className="space-y-md">
            <div>
              <label className="block text-label-sm uppercase tracking-wide text-on-surface-variant mb-1">
                Caption
              </label>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                className="w-full bg-surface-container-lowest rounded-lg p-sm text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div>
              <label className="block text-label-sm uppercase tracking-wide text-on-surface-variant mb-1">
                Category
              </label>
              <input
                list="category-options"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-surface-container-lowest rounded-lg p-sm text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <datalist id="category-options">
                {existingCategories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div className="flex gap-sm">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 bg-primary text-on-primary rounded-lg py-3 text-label-md font-semibold hover:opacity-90 disabled:opacity-60"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 bg-surface-container-high text-secondary rounded-lg py-3 text-label-md font-semibold hover:bg-surface-variant"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-surface-container-low rounded-lg p-md">
              <p className="text-label-md text-primary font-semibold mb-1">Reflection</p>
              <p className="text-body-lg text-on-surface whitespace-pre-wrap">
                {photo.caption || "No caption yet — tap Edit to add one."}
              </p>
            </div>

            <div className="flex items-center justify-between mt-md pt-md border-t border-outline-variant/30">
              <button
                onClick={() => setEditing(true)}
                className="flex flex-col items-center gap-1 text-secondary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">edit_note</span>
                <span className="text-label-sm">Edit</span>
              </button>
              <button
                onClick={handleShare}
                className="flex flex-col items-center gap-1 text-secondary hover:text-primary transition-colors"
              >
                <span className="material-symbols-outlined">share</span>
                <span className="text-label-sm">Share</span>
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-col items-center gap-1 text-secondary hover:text-error transition-colors"
              >
                <span className="material-symbols-outlined">delete</span>
                <span className="text-label-sm">{deleting ? "Deleting…" : "Delete"}</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
