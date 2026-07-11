"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/lib/types";

export default function CategoriesClient({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Record<string, number>;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [mergingId, setMergingId] = useState<string | null>(null);
  const [mergeTarget, setMergeTarget] = useState("");
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);

  function startRename(cat: Category) {
    setRenamingId(cat.id);
    setRenameValue(cat.name);
    setMergingId(null);
  }

  async function saveRename(cat: Category) {
    const trimmed = renameValue.trim();
    if (!trimmed || trimmed === cat.name) {
      setRenamingId(null);
      return;
    }
    setBusy(true);
    await supabase.from("categories").update({ name: trimmed }).eq("id", cat.id);
    setBusy(false);
    setRenamingId(null);
    router.refresh();
  }

  function startMerge(cat: Category) {
    setMergingId(cat.id);
    setRenamingId(null);
    setMergeTarget("");
  }

  async function confirmMerge(cat: Category) {
    if (!mergeTarget) return;
    if (!confirm(`Move all notes from "${cat.name}" into "${mergeTarget}" and remove "${cat.name}"?`))
      return;

    setBusy(true);
    const { data: target } = await supabase
      .from("categories")
      .select("id")
      .eq("id", mergeTarget)
      .single();

    if (target) {
      await supabase.from("photos").update({ category_id: target.id }).eq("category_id", cat.id);
      await supabase.from("categories").delete().eq("id", cat.id);
    }
    setBusy(false);
    setMergingId(null);
    router.refresh();
  }

  async function createCategory() {
    const trimmed = newName.trim();
    if (!trimmed) {
      setCreating(false);
      return;
    }
    setBusy(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase.from("categories").insert({ user_id: user.id, name: trimmed });
    }
    setBusy(false);
    setCreating(false);
    setNewName("");
    router.refresh();
  }

  return (
    <main className="px-margin-mobile max-w-content mx-auto pt-sm">
      <h2 className="text-headline-lg-mobile mb-1">Categories</h2>
      <p className="text-body-md text-on-surface-variant mb-md">
        Organize your thoughts and captures.
      </p>

      <div className="space-y-sm">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-surface-container-lowest rounded-lg p-sm shadow-card border border-outline-variant/10"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                {renamingId === cat.id ? (
                  <input
                    autoFocus
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && saveRename(cat)}
                    className="w-full bg-surface-container-high rounded p-1 text-headline-md focus:outline-none focus:ring-2 focus:ring-primary/40"
                  />
                ) : (
                  <>
                    <p className="text-headline-md truncate">{cat.name}</p>
                    <p className="text-label-sm text-on-surface-variant uppercase tracking-wide">
                      {counts[cat.id] ?? 0} notes
                    </p>
                  </>
                )}
              </div>

              <div className="flex items-center gap-1 ml-sm">
                {renamingId === cat.id ? (
                  <button
                    onClick={() => saveRename(cat)}
                    disabled={busy}
                    className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-variant/40"
                  >
                    <span className="material-symbols-outlined text-primary">check</span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => startMerge(cat)}
                      title="Merge into another category"
                      className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-variant/40"
                    >
                      <span className="material-symbols-outlined text-outline">merge</span>
                    </button>
                    <button
                      onClick={() => startRename(cat)}
                      title="Rename"
                      className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-variant/40"
                    >
                      <span className="material-symbols-outlined text-outline">edit</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {mergingId === cat.id && (
              <div className="mt-sm pt-sm border-t border-outline-variant/20 flex items-center gap-2">
                <select
                  value={mergeTarget}
                  onChange={(e) => setMergeTarget(e.target.value)}
                  className="flex-1 bg-surface-container-high rounded p-2 text-label-md focus:outline-none"
                >
                  <option value="">Merge into…</option>
                  {categories
                    .filter((c) => c.id !== cat.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
                <button
                  onClick={() => confirmMerge(cat)}
                  disabled={!mergeTarget || busy}
                  className="px-sm py-2 bg-primary text-on-primary rounded text-label-md disabled:opacity-50"
                >
                  Merge
                </button>
                <button
                  onClick={() => setMergingId(null)}
                  className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-surface-variant/40"
                >
                  <span className="material-symbols-outlined text-outline">close</span>
                </button>
              </div>
            )}
          </div>
        ))}

        {creating ? (
          <div className="border-2 border-dashed border-outline-variant rounded-lg p-md flex items-center gap-2">
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && createCategory()}
              placeholder="New category name"
              className="flex-1 bg-transparent focus:outline-none text-body-md"
            />
            <button
              onClick={createCategory}
              disabled={busy}
              className="text-label-md text-primary font-semibold"
            >
              Add
            </button>
          </div>
        ) : (
          <button
            onClick={() => setCreating(true)}
            className="w-full border-2 border-dashed border-outline-variant rounded-lg py-md flex flex-col items-center gap-1 text-on-surface-variant hover:border-primary hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined">create_new_folder</span>
            <span className="text-label-md">Create New Category</span>
          </button>
        )}
      </div>
    </main>
  );
}
