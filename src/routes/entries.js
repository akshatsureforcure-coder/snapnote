import { Router } from "express";
import { randomUUID } from "crypto";
import { supabase } from "../lib/supabase.js";
import { categorizeImage } from "../lib/anthropic.js";
import { requireAuth } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.use(requireAuth); // every route below requires a logged-in user

// POST /api/entries — capture + caption + note in, tagged + saved entry out
router.post("/", upload.single("image"), async (req, res, next) => {
  try {
    const { caption = "", note = "", sourceType = "upload" } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: "image is required" });
    }
    // The Stitch design finalizes the caption on the photo-detail screen
    // (its textarea), not on capture — so this falls back to a placeholder
    // rather than blocking the save.
    const finalCaption = caption.trim() || "Untitled snap";

    // 1. Upload to Supabase Storage, namespaced by user
    const ext = file.mimetype.split("/")[1] || "jpg";
    const fileName = `${req.user.id}/${randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("entries")
      .upload(fileName, file.buffer, { contentType: file.mimetype });

    if (uploadError) {
      return res.status(500).json({ error: uploadError.message });
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("entries").getPublicUrl(fileName);

    // 2. Categorize with Claude (never throws — falls back to "Other")
    const base64 = file.buffer.toString("base64");
    const aiTags = await categorizeImage(base64, file.mimetype);

    // 3. Save the entry
    const { data: entry, error: insertError } = await supabase
      .from("entries")
      .insert({
        user_id: req.user.id,
        image_url: publicUrl,
        source_type: sourceType,
        caption: finalCaption,
        note,
        ai_tags: aiTags,
        user_tags: [],
      })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json({ error: insertError.message });
    }

    res.status(201).json({ entry });
  } catch (err) {
    next(err);
  }
});

// GET /api/entries?category=Food&q=lasagna — list this user's entries
router.get("/", async (req, res) => {
  const { category, q } = req.query;

  let query = supabase
    .from("entries")
    .select("*")
    .eq("user_id", req.user.id)
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(`caption.ilike.%${q}%,note.ilike.%${q}%`);
  }

  const { data, error } = await query;
  if (error) return res.status(500).json({ error: error.message });

  const entries = category
    ? data.filter((e) =>
        [...(e.ai_tags || []).map((t) => t.label), ...(e.user_tags || [])].includes(category)
      )
    : data;

  res.json({ entries });
});

// GET /api/entries/:id
router.get("/:id", async (req, res) => {
  const { data, error } = await supabase
    .from("entries")
    .select("*")
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .single();

  if (error) return res.status(404).json({ error: "Entry not found" });
  res.json({ entry: data });
});

// PATCH /api/entries/:id — edit caption, note, or tags
router.patch("/:id", async (req, res) => {
  const { caption, note, user_tags } = req.body;
  const updates = {};
  if (caption !== undefined) updates.caption = caption;
  if (note !== undefined) updates.note = note;
  if (user_tags !== undefined) updates.user_tags = user_tags;

  const { data, error } = await supabase
    .from("entries")
    .update(updates)
    .eq("id", req.params.id)
    .eq("user_id", req.user.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ entry: data });
});

// DELETE /api/entries/:id
router.delete("/:id", async (req, res) => {
  const { error } = await supabase
    .from("entries")
    .delete()
    .eq("id", req.params.id)
    .eq("user_id", req.user.id);

  if (error) return res.status(500).json({ error: error.message });
  res.status(204).send();
});

export default router;
