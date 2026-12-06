import { createAdminClient } from "@/lib/supabase/server";
import { LeadsManager, type LeadRow } from "@/components/admin/leads-manager";

export default async function AdminLeadsPage() {
  let leads: LeadRow[] = [];
  let serviceMapEntries: Array<[string, string]> = [];

  try {
    const admin = createAdminClient();
    const [leadsRes, servicesRes] = await Promise.all([
      admin
        .from("inquiries")
        .select(
          "id, name, email, phone, service_id, budget, message, status, admin_notes, admin_reply, created_at"
        )
        .order("created_at", { ascending: false }),
      admin.from("services").select("id, title"),
    ]);

    leads = (leadsRes.data as LeadRow[] | null) ?? [];
    serviceMapEntries = (servicesRes.data ?? []).map((s) => [s.id, s.title]);
  } catch {
    leads = [];
  }

  return (
    <LeadsManager
      initialLeads={leads}
      serviceMapEntries={serviceMapEntries}
    />
  );
}
