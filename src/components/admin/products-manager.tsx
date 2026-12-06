"use client";

import { useMemo, useState } from "react";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { createClient } from "@/lib/supabase/client";
import { productSchema, slugify } from "@/lib/validators/admin";

export interface ProductRow {
  id: string;
  type: "course" | "ebook" | "video" | "source_code";
  title: string;
  slug: string;
  cover_url: string | null;
  short_desc: string;
  long_desc: string;
  includes: string[];
  price: number;
  sale_price: number | null;
  is_free: boolean;
  external_url: string;
  button_label: string;
  preview_url: string | null;
  tags: string[];
  is_featured: boolean;
  status: "draft" | "published";
  clicks?: number;
}

const EMPTY_FORM = {
  id: undefined as string | undefined,
  type: "course" as "course" | "ebook" | "video" | "source_code",
  title: "",
  slug: "",
  cover_url: "",
  short_desc: "",
  long_desc: "",
  includes: "",
  price: "0",
  sale_price: "",
  is_free: false,
  external_url: "",
  button_label: "Get access",
  preview_url: "",
  tags: "",
  is_featured: false,
  status: "draft" as "draft" | "published",
};

export function ProductsManager({
  initialProducts,
}: {
  initialProducts: ProductRow[];
}) {
  const [products, setProducts] = useState<ProductRow[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.type.toLowerCase().includes(q)
    );
  }, [products, search]);

  function startCreate() {
    setForm(EMPTY_FORM);
    setError(null);
    setEditing(true);
  }

  function startEdit(row: ProductRow) {
    setForm({
      id: row.id,
      type: row.type,
      title: row.title,
      slug: row.slug,
      cover_url: row.cover_url ?? "",
      short_desc: row.short_desc,
      long_desc: row.long_desc,
      includes: (row.includes ?? []).join("\n"),
      price: String(row.price ?? 0),
      sale_price: row.sale_price !== null ? String(row.sale_price) : "",
      is_free: row.is_free,
      external_url: row.external_url,
      button_label: row.button_label,
      preview_url: row.preview_url ?? "",
      tags: (row.tags ?? []).join(", "),
      is_featured: row.is_featured,
      status: row.status,
    });
    setError(null);
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const parsed = productSchema.parse({
        ...form,
        slug: form.slug || slugify(form.title),
        price: form.is_free ? 0 : Number(form.price || 0),
        sale_price: form.sale_price ? Number(form.sale_price) : null,
      });

      const payload = {
        type: parsed.type,
        title: parsed.title,
        slug: parsed.slug,
        cover_url: parsed.cover_url || null,
        short_desc: parsed.short_desc,
        long_desc: parsed.long_desc,
        includes: parsed.includes
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        price: parsed.price,
        sale_price: parsed.sale_price ?? null,
        is_free: parsed.is_free,
        external_url: parsed.external_url,
        button_label: parsed.button_label,
        preview_url: parsed.preview_url || null,
        tags: parsed.tags
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        is_featured: parsed.is_featured,
        status: parsed.status,
      };

      const supabase = createClient();
      if (parsed.id) {
        const { data, error: updateErr } = await supabase
          .from("products")
          .update(payload)
          .eq("id", parsed.id)
          .select("*")
          .single();
        if (updateErr) throw updateErr;
        setProducts((prev) =>
          prev.map((p) =>
            p.id === parsed.id ? { ...data, clicks: p.clicks ?? 0 } : p
          )
        );
      } else {
        const { data, error: insertErr } = await supabase
          .from("products")
          .insert(payload)
          .select("*")
          .single();
        if (insertErr) throw insertErr;
        setProducts((prev) => [{ ...data, clicks: 0 }, ...prev]);
      }

      setEditing(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    } finally {
      setSaving(false);
    }
  }

  async function handleSoftDelete(id: string) {
    if (!window.confirm("Archive this product?")) return;
    const supabase = createClient();
    const { error: delErr } = await supabase
      .from("products")
      .update({ deleted_at: new Date().toISOString(), status: "draft" })
      .eq("id", id);
    if (!delErr) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
            Digital Store Products
          </h1>
          <p className="text-sm text-[#1A0B12]/70">
            Add courses, e-books, video packs, and source code with external links (resolved via /go/[slug]).
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030]"
        >
          <Plus className="h-4 w-4" />
          New Product
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="card-surface space-y-4 border border-[#FFB89A] p-6"
        >
          <h2 className="font-display text-lg font-bold text-[#1A0B12]">
            {form.id ? "Edit Product" : "Create Product"}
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
                Product Type
              </label>
              <select
                value={form.type}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    type: e.target.value as ProductRow["type"],
                  }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              >
                <option value="course">Course</option>
                <option value="ebook">E-book</option>
                <option value="video">Video Pack</option>
                <option value="source_code">Source Code</option>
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
                External Access / Checkout URL
              </label>
              <input
                type="url"
                required
                value={form.external_url}
                onChange={(e) =>
                  setForm((f) => ({ ...f, external_url: e.target.value }))
                }
                placeholder="https://superprofile.bio/... or https://drive.google.com/..."
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Button Label
              </label>
              <input
                required
                value={form.button_label}
                onChange={(e) =>
                  setForm((f) => ({ ...f, button_label: e.target.value }))
                }
                placeholder="Buy now / Get access"
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Price (INR)
              </label>
              <input
                type="number"
                min={0}
                disabled={form.is_free}
                value={form.is_free ? "0" : form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F] disabled:bg-zinc-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Discounted Price (optional)
              </label>
              <input
                type="number"
                min={0}
                disabled={form.is_free}
                value={form.is_free ? "" : form.sale_price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sale_price: e.target.value }))
                }
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F] disabled:bg-zinc-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium text-[#1A0B12]">
              <input
                type="checkbox"
                checked={form.is_free}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_free: e.target.checked }))
                }
                className="h-4 w-4 accent-[#C2004F]"
              />
              Free Product
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#1A0B12]">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_featured: e.target.checked }))
                }
                className="h-4 w-4 accent-[#C2004F]"
              />
              Featured
            </label>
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
              What&apos;s Included (one bullet per line)
            </label>
            <textarea
              rows={3}
              value={form.includes}
              onChange={(e) =>
                setForm((f) => ({ ...f, includes: e.target.value }))
              }
              placeholder="Full Next.js source code&#10;Lifetime updates"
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
              {saving ? "Saving..." : "Save Product"}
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
          placeholder="Search products..."
          className="w-full rounded-full border border-[#FFB89A] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C2004F]"
        />
      </div>

      <div className="card-surface overflow-x-auto border border-[#FFB89A]/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#FFB89A]/30 bg-[#FFF7F5] text-xs uppercase text-[#1A0B12]/65">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Clicks</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFB89A]/20">
            {filtered.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium text-[#1A0B12]">
                  {p.title}
                  <span className="block text-xs text-[#1A0B12]/50">
                    /go/{p.slug}
                  </span>
                </td>
                <td className="px-4 py-3 capitalize">
                  {p.type.replace("_", " ")}
                </td>
                <td className="px-4 py-3">
                  {p.is_free ? "Free" : `₹${p.sale_price ?? p.price}`}
                </td>
                <td className="px-4 py-3">{p.clicks ?? 0}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.status === "published"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-amber-50 text-amber-700"
                    }`}
                  >
                    {p.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => startEdit(p)}
                    className="mr-2 inline-flex items-center rounded-lg p-1.5 text-[#C2004F] hover:bg-[#FFF7F5]"
                    aria-label="Edit"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSoftDelete(p.id)}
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
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-[#1A0B12]/55"
                >
                  No products found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
