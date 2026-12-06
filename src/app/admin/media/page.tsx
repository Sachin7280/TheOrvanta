import { createAdminClient } from "@/lib/supabase/server";
import {
  MediaLibrary,
  type MediaFile,
} from "@/components/admin/media-library";

export default async function AdminMediaPage() {
  const buckets = ["covers", "team", "site"] as const;
  const files: MediaFile[] = [];

  try {
    const admin = createAdminClient();
    const results = await Promise.all(
      buckets.map((b) => admin.storage.from(b).list("", { limit: 50 }))
    );

    results.forEach((res, idx) => {
      const bucket = buckets[idx];
      for (const item of res.data ?? []) {
        if (!item.name || item.name.startsWith(".")) continue;
        const { data } = admin.storage.from(bucket).getPublicUrl(item.name);
        files.push({ bucket, name: item.name, url: data.publicUrl });
      }
    });
  } catch {
    // Storage buckets not initialized yet
  }

  return <MediaLibrary initialFiles={files} />;
}
