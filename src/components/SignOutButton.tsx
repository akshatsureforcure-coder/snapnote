"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignOutButton() {
  const router = useRouter();
  const supabase = createClient();

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      onClick={handleSignOut}
      className="w-full bg-surface-container-high text-primary rounded-full py-3 text-label-md font-semibold hover:bg-surface-variant transition-colors"
    >
      Sign Out
    </button>
  );
}
