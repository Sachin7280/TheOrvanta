import { createAdminClient } from "@/lib/supabase/server";
import {
  SettingsManager,
  type AnnouncementSettings,
  type BrandSettings,
} from "@/components/admin/settings-manager";

const DEFAULT_BRAND: BrandSettings = {
  name: "Orvanta",
  tagline_en: "Build faster. Automate smarter. Launch products.",
  tagline_hi:
    "Tez build karein. Smart automate karein. Digital products launch karein.",
  email: "hello@orvanta.in",
  whatsapp: "",
};

const DEFAULT_ANNOUNCEMENT: AnnouncementSettings = {
  enabled: false,
  text_en: "",
  text_hi: "",
  href: "/store",
};

export default async function AdminSettingsPage() {
  let brand = DEFAULT_BRAND;
  let announcement = DEFAULT_ANNOUNCEMENT;

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("site_settings")
      .select("key, value")
      .in("key", ["brand", "announcement"]);

    for (const row of data ?? []) {
      if (row.key === "brand" && row.value) {
        brand = { ...DEFAULT_BRAND, ...(row.value as Partial<BrandSettings>) };
      }
      if (row.key === "announcement" && row.value) {
        announcement = {
          ...DEFAULT_ANNOUNCEMENT,
          ...(row.value as Partial<AnnouncementSettings>),
        };
      }
    }
  } catch {
    // Use defaults if schema not applied yet
  }

  return (
    <SettingsManager
      initialBrand={brand}
      initialAnnouncement={announcement}
    />
  );
}
