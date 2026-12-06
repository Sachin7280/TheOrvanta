import { createAdminClient } from "@/lib/supabase/server";
import {
  SamplesManager,
  type SampleRow,
  type ServiceOption,
} from "@/components/admin/samples-manager";

export default async function AdminSamplesPage() {
  let samples: SampleRow[] = [];
  let services: ServiceOption[] = [];

  try {
    const admin = createAdminClient();
    const [samplesRes, servicesRes] = await Promise.all([
      admin
        .from("samples")
        .select(
          "id, service_id, title, slug, cover_url, description, video_url, live_url, tags, client_name, is_featured, status, sort_order"
        )
        .order("sort_order", { ascending: true }),
      admin
        .from("services")
        .select("id, title")
        .is("deleted_at", null)
        .order("sort_order", { ascending: true }),
    ]);

    samples = (samplesRes.data as SampleRow[] | null) ?? [];
    services = (servicesRes.data as ServiceOption[] | null) ?? [];
  } catch {
    samples = [];
    services = [];
  }

  return <SamplesManager initialSamples={samples} services={services} />;
}
