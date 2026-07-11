import { createClient } from "@/lib/supabase/server";
import TopBar from "@/components/TopBar";
import SignOutButton from "@/components/SignOutButton";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { count: totalNotes } = await supabase
    .from("photos")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user!.id);

  const createdAt = user?.created_at ? new Date(user.created_at) : new Date();
  const daysActive = Math.max(
    1,
    Math.ceil((Date.now() - createdAt.getTime()) / (1000 * 60 * 60 * 24))
  );

  return (
    <>
      <TopBar title="Profile" />
      <main className="px-margin-mobile max-w-content mx-auto pt-md">
        <div className="flex flex-col items-center text-center mb-lg">
          <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-sm">
            <span className="material-symbols-outlined text-outline" style={{ fontSize: 36 }}>
              person
            </span>
          </div>
          <p className="text-headline-md">Personal Profile</p>
          <p className="text-body-md text-on-surface-variant">{user?.email}</p>
        </div>

        <p className="text-label-sm uppercase tracking-wide text-primary mb-2">Manage Account</p>
        <div className="bg-surface-container-lowest rounded-lg shadow-card divide-y divide-outline-variant/20 mb-lg">
          {["Security", "Notifications", "Privacy"].map((label) => (
            <div key={label} className="flex items-center justify-between px-md py-sm">
              <span className="text-body-md">{label}</span>
              <span className="material-symbols-outlined text-outline">chevron_right</span>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-sm mb-lg">
          <div className="bg-surface-container-low rounded-lg py-md text-center">
            <p className="text-headline-lg-mobile text-primary">{totalNotes ?? 0}</p>
            <p className="text-label-sm text-on-surface-variant">Total Notes</p>
          </div>
          <div className="bg-surface-container-low rounded-lg py-md text-center">
            <p className="text-headline-lg-mobile text-primary">{daysActive}</p>
            <p className="text-label-sm text-on-surface-variant">Days Active</p>
          </div>
        </div>

        <SignOutButton />
      </main>
    </>
  );
}
