import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

// GET /api/categories — distinct category chips + counts, for this user
router.get("/", async (req, res) => {
  const { data, error } = await supabase
    .from("entries")
    .select("ai_tags, user_tags")
    .eq("user_id", req.user.id);

  if (error) return res.status(500).json({ error: error.message });

  const counts = {};
  for (const entry of data) {
    const labels = [
      ...(entry.ai_tags || []).map((t) => t.label),
      ...(entry.user_tags || []),
    ];
    for (const label of new Set(labels)) {
      counts[label] = (counts[label] || 0) + 1;
    }
  }

  const categories = Object.entries(counts)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  res.json({ categories });
});

export default router;
