import { createAdminClient } from "@/lib/supabase/server";
import { TeamManager, type TeamRow } from "@/components/admin/team-manager";

export default async function AdminTeamPage() {
  let members: TeamRow[] = [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("team_members")
      .select(
        "id, name, slug, role_title, photo_url, short_bio, bio, skills, email, show_email, is_featured, sort_order, is_active"
      )
      .order("sort_order", { ascending: true });
    members = (data as TeamRow[] | null) ?? [];
  } catch {
    members = [];
  }

  return <TeamManager initialTeam={members} />;
}
