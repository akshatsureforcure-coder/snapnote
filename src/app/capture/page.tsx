"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Source } from "@/lib/types";

export default function CapturePage() {
  const router = useRouter();
  const supabase = createClient();

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState("");
  const [source, setSource] = useState<Source>("photo");
  const [existingCategories, setExistingCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("categories")
        .select("name")
        .eq("user_id", user.id);
      setExistingCategories((data ?? []).map((c) => c.name));
    }
    loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleFile(selected: File | undefined, defaultSource: Source) {
    if (!selected) return;
    setError(null);
    setFile(selected);
    setSource(defaultSource);
    setPreviewUrl(URL.createObjectURL(selected));
    setCaption("");
    setCategory("");
    setAnalyzing(true);

    try {
      const base64 = await fileToBase64(selected);
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ base64, mediaType: selected.type || "image/jpeg" }),
      });
      const result = await res.json();
      setCaption(result.caption ?? "");
      setCategory(result.category ?? "");
      if (result.source) setSource(result.source);
    } catch (err) {
      console.error(err);
      // AI suggestion failed — user can still caption manually
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSave() {
    if (!file) return;
    setSaving(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop() || "jpg";
      const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("photos")
        .upload(path, file, { contentType: file.type });
      if (uploadError) throw uploadError;

      let categoryId: string | null = null;
      const trimmedCategory = category.trim();
      if (trimmedCategory) {
        const { data: existing } = await supabase
          .from("categories")
          .select("id")
          .eq("user_id", user.id)
          .ilike("name", trimmedCategory)
          .maybeSingle();

        if (existing) {
          categoryId = existing.id;
        } else {
          const { data: created, error: catError } = await supabase
            .from("categories")
            .insert({ user_id: user.id, name: trimmedCategory })
            .select("id")
            .single();
          if (catError) throw catError;
          categoryId = created.id;
        }
      }

      const { error: insertError } = await supabase.from("photos").insert({
        user_id: user.id,
        image_path: path,
        caption: caption.trim(),
        source,
        category_id: categoryId,
      });
      if (insertError) throw insertError;

      router.push("/home");
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Something went wrong while saving.");
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen pb-lg">
      <header className="w-full sticky top-0 z-40 bg-background">
        <div className="flex items-center justify-between px-margin-mobile py-sm max-w-content mx-auto">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>
              auto_stories
            </span>
            <h1 className="text-headline-lg-mobile text-primary tracking-tight">SnapNote</h1>
          </div>
          <Link
            href="/home"
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-variant/20"
          >
            <span className="material-symbols-outlined text-secondary">close</span>
          </Link>
        </div>
      </header>

      <main className="px-margin-mobile max-w-content mx-auto">
        <div className="grid grid-cols-2 gap-sm mb-md">
          <button
            onClick={() => cameraInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 bg-surface-container-low rounded-lg py-md hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>
              photo_camera
            </span>
            <span className="text-label-md">Take Photo</span>
          </button>
          <button
            onClick={() => uploadInputRef.current?.click()}
            className="flex flex-col items-center justify-center gap-2 bg-surface-container-low rounded-lg py-md hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-primary" style={{ fontSize: 28 }}>
              upload
            </span>
            <span className="text-label-md">Upload Screenshot</span>
          </button>
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0], "photo")}
          />
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0], "screenshot")}
          />
        </div>

        <div className="rounded-lg bg-surface-container-low min-h-[320px] flex items-center justify-center overflow-hidden">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Preview" className="w-full max-h-[420px] object-contain" />
          ) : (
            <div className="text-center text-outline py-xl">
              <span className="material-symbols-outlined" style={{ fontSize: 40 }}>
                image_search
              </span>
              <p className="text-body-md italic mt-2">Waiting for an image…</p>
            </div>
          )}
        </div>

        {file && (
          <div className="mt-md space-y-md">
            <div>
              <label className="block text-label-sm uppercase tracking-wide text-on-surface-variant mb-1">
                Caption
              </label>
              <textarea
                value={analyzing ? "AI is analyzing your image…" : caption}
                disabled={analyzing}
                onChange={(e) => setCaption(e.target.value)}
                rows={3}
                className="w-full bg-surface-container-lowest rounded-lg p-sm text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:italic disabled:text-on-surface-variant"
              />
            </div>
            <div>
              <label className="block text-label-sm uppercase tracking-wide text-on-surface-variant mb-1">
                Category
              </label>
              <input
                list="category-options"
                value={category}
                disabled={analyzing}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Recipes"
                className="w-full bg-surface-container-lowest rounded-lg p-sm text-body-md focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
              <datalist id="category-options">
                {existingCategories.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            {error && <p className="text-label-md text-error">{error}</p>}

            <button
              onClick={handleSave}
              disabled={analyzing || saving}
              className="w-full bg-primary text-on-primary rounded-lg py-3 text-label-md font-semibold hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-60"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      resolve(result.split(",")[1]);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
