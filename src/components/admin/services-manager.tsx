"use client";

import { useMemo, useState } from "react";
import { Plus, Search, Trash2, Edit3 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { createClient } from "@/lib/supabase/client";
import { serviceSchema, slugify } from "@/lib/validators/admin";

export interface ServiceRow {
  id: string;
  title: string;
  slug: string;
  short_desc: string;
  long_desc: string;
  icon: string;
  cover_url: string | null;
  starting_price: number | null;
  seo_title: string | null;
  seo_desc: string | null;
  sort_order: number;
  is_active: boolean;
}

const EMPTY_FORM = {
  id: undefined as string | undefined,
  title: "",
  slug: "",
  short_desc: "",
  long_desc: "",
  icon: "globe",
  cover_url: "",
  starting_price: "",
  seo_title: "",
  seo_desc: "",
  sort_order: 0,
  is_active: true,
};

export function ServicesManager({
  initialServices,
}: {
  initialServices: ServiceRow[];
}) {
  const [services, setServices] = useState<ServiceRow[]>(initialServices);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q)
    );
  }, [services, search]);

  function startCreate() {
    setForm({ ...EMPTY_FORM, sort_order: services.length + 1 });
    setError(null);
    setEditing(true);
  }

  function startEdit(row: ServiceRow) {
    setForm({
      id: row.id,
      title: row.title,
      slug: row.slug,
      short_desc: row.short_desc,
      long_desc: row.long_desc,
      icon: row.icon,
      cover_url: row.cover_url ?? "",
      starting_price: row.starting_price !== null ? String(row.starting_price) : "",
      seo_title: row.seo_title ?? "",
      seo_desc: row.seo_desc ?? "",
      sort_order: row.sort_order,
      is_active: row.is_active,
    });
    setError(null);
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const parsed = serviceSchema.parse({
        ...form,
        slug: form.slug || slugify(form.title),
        starting_price: form.starting_price ? Number(form.starting_price) : null,
      });

      const payload = {
        title: parsed.title,
        slug: parsed.slug,
        short_desc: parsed.short_desc,
        long_desc: parsed.long_desc,
        icon: parsed.icon,
        cover_url: parsed.cover_url || null,
        starting_price: parsed.starting_price ?? null,
        seo_title: parsed.seo_title || null,
        seo_desc: parsed.seo_desc || null,
        sort_order: parsed.sort_order,
        is_active: parsed.is_active,
      };

      const supabase = createClient();

      if (parsed.id) {
        const { data, error: updateErr } = await supabase
          .from("services")
          .update(payload)
          .eq("id", parsed.id)
          .select("*")
          .single();
        if (updateErr) throw updateErr;
        setServices((prev) =>
          prev.map((item) => (item.id === parsed.id ? data : item))
        );
      } else {
        const { data, error: insertErr } = await supabase
          .from("services")
          .insert(payload)
          .select("*")
          .single();
        if (insertErr) throw insertErr;
        setServices((prev) => [...prev, data]);
      }

      setEditing(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save service");
    } finally {
      setSaving(false);
    }
  }

  async function handleSoftDelete(id: string) {
    if (!window.confirm("Archive this service? You can restore it later in DB.")) {
      return;
    }
    const supabase = createClient();
    const { error: delErr } = await supabase
      .from("services")
      .update({ deleted_at: new Date().toISOString(), is_active: false })
      .eq("id", id);

    if (!delErr) {
      setServices((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
            Services
          </h1>
          <p className="text-sm text-[#1A0B12]/70">
            Add, edit, reorder, and toggle active Orvanta services.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030]"
        >
          <Plus className="h-4 w-4" />
          New Service
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="card-surface space-y-4 border border-[#FFB89A] p-6"
        >
          <h2 className="font-display text-lg font-bold text-[#1A0B12]">
            {form.id ? "Edit Service" : "Create Service"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Title
              </label>
              <input
                required
                value={form.title}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    title: e.target.value,
                    slug: f.id ? f.slug : slugify(e.target.value),
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Slug
              </label>
              <input
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((f) => ({ ...f, slug: slugify(e.target.value) }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Starting Price (INR)
              </label>
              <input
                type="number"
                min={0}
                value={form.starting_price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, starting_price: e.target.value }))
                }
                placeholder="24999"
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                  Sort Order
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.sort_order}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      sort_order: Number(e.target.value),
                    }))
                  }
                  className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
                />
              </div>

              <label className="flex items-center gap-2 pt-6 text-sm font-medium text-[#1A0B12]">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, is_active: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#C2004F]"
                />
                Active
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Short Description
            </label>
            <input
              value={form.short_desc}
              onChange={(e) =>
                setForm((f) => ({ ...f, short_desc: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Long Description
            </label>
            <textarea
              rows={4}
              value={form.long_desc}
              onChange={(e) =>
                setForm((f) => ({ ...f, long_desc: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>

          <ImageUpload
            bucket="covers"
            value={form.cover_url}
            onChange={(url) => setForm((f) => ({ ...f, cover_url: url }))}
          />

          {error && (
            <p className="text-xs font-medium text-[#C2004F]">{error}</p>
          )}

          <div className="flex items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#C2004F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Service"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-[#FFB89A] px-5 py-2.5 text-sm font-semibold text-[#1A0B12]"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="relative max-w-sm">
        <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-[#1A0B12]/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search services..."
          className="w-full rounded-full border border-[#FFB89A] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C2004F]"
        />
      </div>

      <div className="card-surface overflow-x-auto border border-[#FFB89A]/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#FFB89A]/30 bg-[#FFF7F5] text-xs uppercase text-[#1A0B12]/65">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Starting Price</th>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFB89A]/20">
            {filtered.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-medium text-[#1A0B12]">
                  {s.title}
                  <span className="block text-xs text-[#1A0B12]/50">
                    /{s.slug}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {s.starting_price !== null ? `₹${s.starting_price}` : "Quote"}
                </td>
                <td className="px-4 py-3">{s.sort_order}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      s.is_active
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {s.is_active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => startEdit(s)}
                    className="mr-2 inline-flex items-center rounded-lg p-1.5 text-[#C2004F] hover:bg-[#FFF7F5]"
                    aria-label="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSoftDelete(s.id)}
                    className="inline-flex items-center rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-[#1A0B12]/55"
                >
                  No services found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
