"use client";

import { useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { createClient } from "@/lib/supabase/client";
import { sampleSchema, slugify } from "@/lib/validators/admin";

export interface SampleRow {
  id: string;
  service_id: string | null;
  title: string;
  slug: string;
  cover_url: string | null;
  description: string;
  video_url: string | null;
  live_url: string | null;
  tags: string[];
  client_name: string | null;
  is_featured: boolean;
  status: "draft" | "published";
  sort_order: number;
}

export interface ServiceOption {
  id: string;
  title: string;
}

const EMPTY_FORM = {
  id: undefined as string | undefined,
  service_id: "",
  title: "",
  slug: "",
  cover_url: "",
  description: "",
  video_url: "",
  live_url: "",
  tags: "",
  client_name: "",
  is_featured: false,
  status: "draft" as "draft" | "published",
  sort_order: 0,
};

export function SamplesManager({
  initialSamples,
  services,
}: {
  initialSamples: SampleRow[];
  services: ServiceOption[];
}) {
  const [samples, setSamples] = useState<SampleRow[]>(initialSamples);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const serviceMap = useMemo(
    () => new Map(services.map((s) => [s.id, s.title])),
    [services]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return samples;
    return samples.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.slug.toLowerCase().includes(q)
    );
  }, [samples, search]);

  function startCreate() {
    setForm({ ...EMPTY_FORM, sort_order: samples.length + 1 });
    setError(null);
    setEditing(true);
  }

  function startEdit(row: SampleRow) {
    setForm({
      id: row.id,
      service_id: row.service_id ?? "",
      title: row.title,
      slug: row.slug,
      cover_url: row.cover_url ?? "",
      description: row.description,
      video_url: row.video_url ?? "",
      live_url: row.live_url ?? "",
      tags: (row.tags ?? []).join(", "),
      client_name: row.client_name ?? "",
      is_featured: row.is_featured,
      status: row.status,
      sort_order: row.sort_order,
    });
    setError(null);
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const parsed = sampleSchema.parse({
        ...form,
        service_id: form.service_id || null,
        slug: form.slug || slugify(form.title),
      });

      const tagsArray = parsed.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      const payload = {
        service_id: parsed.service_id ?? null,
        title: parsed.title,
        slug: parsed.slug,
        cover_url: parsed.cover_url || null,
        description: parsed.description,
        video_url: parsed.video_url || null,
        live_url: parsed.live_url || null,
        tags: tagsArray,
        client_name: parsed.client_name || null,
        is_featured: parsed.is_featured,
        status: parsed.status,
        sort_order: parsed.sort_order,
      };

      const supabase = createClient();

      if (parsed.id) {
        const { data, error: updateErr } = await supabase
          .from("samples")
          .update(payload)
          .eq("id", parsed.id)
          .select("*")
          .single();
        if (updateErr) throw updateErr;
        setSamples((prev) =>
          prev.map((item) => (item.id === parsed.id ? data : item))
        );
      } else {
        const { data, error: insertErr } = await supabase
          .from("samples")
          .insert(payload)
          .select("*")
          .single();
        if (insertErr) throw insertErr;
        setSamples((prev) => [...prev, data]);
      }

      setEditing(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save sample");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this sample permanently?")) return;
    const supabase = createClient();
    const { error: delErr } = await supabase.from("samples").delete().eq("id", id);
    if (!delErr) {
      setSamples((prev) => prev.filter((item) => item.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
            Portfolio Samples
          </h1>
          <p className="text-sm text-[#1A0B12]/70">
            Manage case studies, live websites, apps, AI workflows, and videos.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030]"
        >
          <Plus className="h-4 w-4" />
          New Sample
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="card-surface space-y-4 border border-[#FFB89A] p-6"
        >
          <h2 className="font-display text-lg font-bold text-[#1A0B12]">
            {form.id ? "Edit Sample" : "Create Sample"}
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
                Service
              </label>
              <select
                value={form.service_id}
                onChange={(e) =>
                  setForm((f) => ({ ...f, service_id: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              >
                <option value="">Select service...</option>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    status: e.target.value as "draft" | "published",
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Live URL (optional)
              </label>
              <input
                type="url"
                value={form.live_url}
                onChange={(e) =>
                  setForm((f) => ({ ...f, live_url: e.target.value }))
                }
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Video URL (YouTube / Drive)
              </label>
              <input
                type="url"
                value={form.video_url}
                onChange={(e) =>
                  setForm((f) => ({ ...f, video_url: e.target.value }))
                }
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Tags (comma separated)
              </label>
              <input
                value={form.tags}
                onChange={(e) =>
                  setForm((f) => ({ ...f, tags: e.target.value }))
                }
                placeholder="Next.js, Supabase, n8n"
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <label className="flex items-center gap-2 pt-6 text-sm font-medium text-[#1A0B12]">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_featured: e.target.checked }))
                }
                className="h-4 w-4 accent-[#C2004F]"
              />
              Featured on Home
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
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
              {saving ? "Saving..." : "Save Sample"}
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
          placeholder="Search samples..."
          className="w-full rounded-full border border-[#FFB89A] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C2004F]"
        />
      </div>

      <div className="card-surface overflow-x-auto border border-[#FFB89A]/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#FFB89A]/30 bg-[#FFF7F5] text-xs uppercase text-[#1A0B12]/65">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFB89A]/20">
            {filtered.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-medium text-[#1A0B12]">
                  {item.title}
                  {item.is_featured && (
                    <span className="ml-2 rounded-full bg-[#FF0A7B]/10 px-2 py-0.5 text-[10px] font-bold text-[#C2004F]">
                      FEATURED
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  {item.service_id ? serviceMap.get(item.service_id) ?? "—" : "—"}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="mr-2 inline-flex items-center rounded-lg p-1.5 text-[#C2004F] hover:bg-[#FFF7F5]"
                    aria-label="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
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
                  colSpan={4}
                  className="px-4 py-8 text-center text-sm text-[#1A0B12]/55"
                >
                  No samples found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
