import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/dashboard/profile-form";

export default async function DashboardProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let fullName = "";
  let phone = "";

  if (user) {
    try {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .single();
      fullName = data?.full_name ?? "";
      phone = data?.phone ?? "";
    } catch {
      // Ignore
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          My Profile
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Update your contact details or sign out.
        </p>
      </div>

      <ProfileForm
        userId={user?.id ?? ""}
        email={user?.email ?? ""}
        initialName={fullName}
        initialPhone={phone}
      />
    </div>
  );
}
