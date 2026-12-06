import { createAdminClient } from "@/lib/supabase/server";
import {
  ServicesManager,
  type ServiceRow,
} from "@/components/admin/services-manager";

export default async function AdminServicesPage() {
  let services: ServiceRow[] = [];
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("services")
      .select(
        "id, title, slug, short_desc, long_desc, icon, cover_url, starting_price, seo_title, seo_desc, sort_order, is_active"
      )
      .is("deleted_at", null)
      .order("sort_order", { ascending: true });
    services = (data as ServiceRow[] | null) ?? [];
  } catch {
    services = [];
  }

  return <ServicesManager initialServices={services} />;
}
