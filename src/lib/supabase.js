import { createClient } from "@supabase/supabase-js";

// Service-role client — full access, used only on the server. Every route
// that touches user data must filter by req.user.id itself (see routes/),
// since this key bypasses row-level security.
export const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);
