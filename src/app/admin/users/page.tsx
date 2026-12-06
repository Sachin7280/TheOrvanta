import { createAdminClient } from "@/lib/supabase/server";
import { UsersManager, type AdminUserRow } from "@/components/admin/users-manager";

export default async function AdminUsersPage() {
  let users: AdminUserRow[] = [];

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("profiles")
      .select("id, full_name, phone, role, is_blocked, created_at")
      .order("created_at", { ascending: false });
    users = (data as AdminUserRow[] | null) ?? [];
  } catch {
    users = [];
  }

  return <UsersManager initialUsers={users} />;
}
