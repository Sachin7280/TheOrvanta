"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({
  userId,
  email,
  initialName,
  initialPhone,
}: {
  userId: string;
  email: string;
  initialName: string;
  initialPhone: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatus(null);

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim() || null,
          phone: phone.trim() || null,
        })
        .eq("id", userId);

      if (error) throw error;
      setStatus("Profile updated.");
      router.refresh();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <div className="max-w-xl space-y-6">
      <form
        onSubmit={handleSave}
        className="card-surface space-y-4 border border-[#FFB89A]/40 p-6"
      >
        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Email
          </label>
          <input
            disabled
            value={email}
            className="mt-1 w-full rounded-xl border border-[#FFB89A]/50 bg-[#FFF7F5] px-3 py-2 text-sm text-[#1A0B12]/70"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Full Name
          </label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
            Phone / WhatsApp
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98XXXXXXXX"
            className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>

        {status && (
          <p className="text-xs font-medium text-[#C2004F]">{status}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#C2004F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex items-center gap-2 rounded-full border border-red-200 bg-white px-5 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
      >
        <LogOut className="h-4 w-4" />
        Sign Out
      </button>
    </div>
  );
}
