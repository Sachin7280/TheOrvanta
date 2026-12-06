"use client";

import { useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { ImageUpload } from "@/components/admin/image-upload";
import { createClient } from "@/lib/supabase/client";
import { slugify, teamMemberSchema } from "@/lib/validators/admin";

export interface TeamRow {
  id: string;
  name: string;
  slug: string;
  role_title: string;
  photo_url: string | null;
  short_bio: string;
  bio: string;
  skills: string[];
  email: string | null;
  show_email: boolean;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
}

const EMPTY_FORM = {
  id: undefined as string | undefined,
  name: "",
  slug: "",
  role_title: "",
  photo_url: "",
  short_bio: "",
  bio: "",
  skills: "",
  email: "",
  show_email: false,
  is_featured: false,
  sort_order: 0,
  is_active: true,
};

export function TeamManager({ initialTeam }: { initialTeam: TeamRow[] }) {
  const [members, setMembers] = useState<TeamRow[]>(initialTeam);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function startCreate() {
    setForm({ ...EMPTY_FORM, sort_order: members.length + 1 });
    setError(null);
    setEditing(true);
  }

  function startEdit(row: TeamRow) {
    setForm({
      id: row.id,
      name: row.name,
      slug: row.slug,
      role_title: row.role_title,
      photo_url: row.photo_url ?? "",
      short_bio: row.short_bio,
      bio: row.bio,
      skills: (row.skills ?? []).join(", "),
      email: row.email ?? "",
      show_email: row.show_email,
      is_featured: row.is_featured,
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
      const parsed = teamMemberSchema.parse({
        ...form,
        slug: form.slug || slugify(form.name),
      });

      const payload = {
        name: parsed.name,
        slug: parsed.slug,
        role_title: parsed.role_title,
        photo_url: parsed.photo_url || null,
        short_bio: parsed.short_bio,
        bio: parsed.bio,
        skills: parsed.skills
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        email: parsed.email || null,
        show_email: parsed.show_email,
        is_featured: parsed.is_featured,
        sort_order: parsed.sort_order,
        is_active: parsed.is_active,
      };

      const supabase = createClient();

      if (parsed.id) {
        const { data, error: updateErr } = await supabase
          .from("team_members")
          .update(payload)
          .eq("id", parsed.id)
          .select("*")
          .single();
        if (updateErr) throw updateErr;
        setMembers((prev) =>
          prev.map((m) => (m.id === parsed.id ? data : m))
        );
      } else {
        const { data, error: insertErr } = await supabase
          .from("team_members")
          .insert(payload)
          .select("*")
          .single();
        if (insertErr) throw insertErr;
        setMembers((prev) => [...prev, data]);
      }

      setEditing(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save member");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Remove this team member?")) return;
    const supabase = createClient();
    const { error: delErr } = await supabase
      .from("team_members")
      .delete()
      .eq("id", id);
    if (!delErr) {
      setMembers((prev) => prev.filter((m) => m.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
            Team Profiles
          </h1>
          <p className="text-sm text-[#1A0B12]/70">
            Add founders, developers, designers, and editors to public team pages.
          </p>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030]"
        >
          <Plus className="h-4 w-4" />
          Add Member
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="card-surface space-y-4 border border-[#FFB89A] p-6"
        >
          <h2 className="font-display text-lg font-bold text-[#1A0B12]">
            {form.id ? "Edit Member" : "Add Team Member"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Full Name
              </label>
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    name: e.target.value,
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
                Role / Designation
              </label>
              <input
                required
                value={form.role_title}
                onChange={(e) =>
                  setForm((f) => ({ ...f, role_title: e.target.value }))
                }
                placeholder="Founder & Full-Stack Lead"
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Skills (comma separated)
              </label>
              <input
                value={form.skills}
                onChange={(e) =>
                  setForm((f) => ({ ...f, skills: e.target.value }))
                }
                placeholder="Next.js, AI Agents, UI/UX"
                className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Short Bio
            </label>
            <input
              value={form.short_bio}
              onChange={(e) =>
                setForm((f) => ({ ...f, short_bio: e.target.value }))
              }
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm font-medium text-[#1A0B12]">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) =>
                  setForm((f) => ({ ...f, is_featured: e.target.checked }))
                }
                className="h-4 w-4 accent-[#C2004F]"
              />
              Featured (Founder)
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-[#1A0B12]">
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

          <ImageUpload
            bucket="team"
            label="Profile Photo"
            value={form.photo_url}
            onChange={(url) => setForm((f) => ({ ...f, photo_url: url }))}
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
              {saving ? "Saving..." : "Save Member"}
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => (
          <div
            key={m.id}
            className="card-surface flex flex-col justify-between border border-[#FFB89A]/40 p-5"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#1A0B12]">
                    {m.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#C2004F]">
                    {m.role_title}
                  </p>
                </div>
                {m.is_featured && (
                  <span className="rounded-full bg-[#FF0A7B]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#C2004F]">
                    FOUNDER
                  </span>
                )}
              </div>
              {m.short_bio && (
                <p className="mt-2 text-xs text-[#1A0B12]/70">{m.short_bio}</p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-end gap-2 border-t border-[#FFB89A]/25 pt-3">
              <button
                type="button"
                onClick={() => startEdit(m)}
                className="inline-flex items-center rounded-lg p-1.5 text-[#C2004F] hover:bg-[#FFF7F5]"
                aria-label="Edit"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="inline-flex items-center rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                aria-label="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {members.length === 0 && (
          <p className="text-sm text-[#1A0B12]/55">No team members added yet.</p>
        )}
      </div>
    </div>
  );
}
