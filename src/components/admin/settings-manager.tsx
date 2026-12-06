"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export interface BrandSettings {
  name: string;
  tagline_en: string;
  tagline_hi: string;
  email: string;
  whatsapp: string;
}

export interface AnnouncementSettings {
  enabled: boolean;
  text_en: string;
  text_hi: string;
  href: string;
}

export function SettingsManager({
  initialBrand,
  initialAnnouncement,
}: {
  initialBrand: BrandSettings;
  initialAnnouncement: AnnouncementSettings;
}) {
  const [brand, setBrand] = useState<BrandSettings>(initialBrand);
  const [announcement, setAnnouncement] =
    useState<AnnouncementSettings>(initialAnnouncement);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const supabase = createClient();
      const { error: err1 } = await supabase.from("site_settings").upsert(
        { key: "brand", value: brand, is_public: true },
        { onConflict: "key" }
      );
      if (err1) throw err1;

      const { error: err2 } = await supabase.from("site_settings").upsert(
        { key: "announcement", value: announcement, is_public: true },
        { onConflict: "key" }
      );
      if (err2) throw err2;

      setStatus("Settings saved successfully.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          Site Settings
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Update brand taglines, contact info, WhatsApp number, and announcement bar.
        </p>
      </div>

      <div className="card-surface space-y-4 border border-[#FFB89A]/40 p-6">
        <h2 className="font-display text-lg font-bold text-[#1A0B12]">
          Brand & Contact
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Brand Name
            </label>
            <input
              value={brand.name}
              onChange={(e) => setBrand({ ...brand, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Contact Email
            </label>
            <input
              type="email"
              value={brand.email}
              onChange={(e) => setBrand({ ...brand, email: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              WhatsApp Number
            </label>
            <input
              value={brand.whatsapp}
              onChange={(e) => setBrand({ ...brand, whatsapp: e.target.value })}
              placeholder="+91 98XXXXXXXX"
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Tagline (English)
          </label>
          <input
            value={brand.tagline_en}
            onChange={(e) => setBrand({ ...brand, tagline_en: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Tagline (Hinglish / Hindi)
          </label>
          <input
            value={brand.tagline_hi}
            onChange={(e) => setBrand({ ...brand, tagline_hi: e.target.value })}
            className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>
      </div>

      <div className="card-surface space-y-4 border border-[#FFB89A]/40 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#1A0B12]">
            Announcement Bar
          </h2>
          <label className="flex items-center gap-2 text-sm font-medium text-[#1A0B12]">
            <input
              type="checkbox"
              checked={announcement.enabled}
              onChange={(e) =>
                setAnnouncement({ ...announcement, enabled: e.target.checked })
              }
              className="h-4 w-4 accent-[#C2004F]"
            />
            Enabled
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Text (English)
            </label>
            <input
              value={announcement.text_en}
              onChange={(e) =>
                setAnnouncement({ ...announcement, text_en: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Text (Hinglish)
            </label>
            <input
              value={announcement.text_hi}
              onChange={(e) =>
                setAnnouncement({ ...announcement, text_hi: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Link URL
            </label>
            <input
              value={announcement.href}
              onChange={(e) =>
                setAnnouncement({ ...announcement, href: e.target.value })
              }
              placeholder="/store"
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>
        </div>
      </div>

      {status && (
        <p className="text-sm font-medium text-[#C2004F]">{status}</p>
      )}

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-[#C2004F] px-7 py-3 text-sm font-semibold text-white hover:bg-[#8A0030] disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Settings"}
      </button>
    </form>
  );
}
