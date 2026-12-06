"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface AdminUserRow {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: "user" | "editor" | "admin";
  is_blocked: boolean;
  created_at: string;
}

export function UsersManager({
  initialUsers,
}: {
  initialUsers: AdminUserRow[];
}) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.full_name ?? "").toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  async function updateUser(
    id: string,
    patch: Partial<Pick<AdminUserRow, "role" | "is_blocked">>
  ) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", id)
      .select("id, full_name, phone, role, is_blocked, created_at")
      .single();

    if (!error && data) {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? (data as AdminUserRow) : u))
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          Users & Roles
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Assign roles (`user`, `editor`, `admin`) or block/unblock accounts.
        </p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-[#1A0B12]/40" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users..."
          className="w-full rounded-full border border-[#FFB89A] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C2004F]"
        />
      </div>

      <div className="card-surface overflow-x-auto border border-[#FFB89A]/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#FFB89A]/30 bg-[#FFF7F5] text-xs uppercase text-[#1A0B12]/65">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFB89A]/20">
            {filtered.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <span className="font-medium text-[#1A0B12]">
                    {u.full_name || "Unnamed User"}
                  </span>
                  <span className="block font-mono text-[11px] text-[#1A0B12]/50">
                    {u.id}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) =>
                      updateUser(u.id, {
                        role: e.target.value as AdminUserRow["role"],
                      })
                    }
                    className="rounded-lg border border-[#FFB89A] bg-white px-2.5 py-1 text-xs font-semibold outline-none focus:border-[#C2004F]"
                  >
                    <option value="user">user</option>
                    <option value="editor">editor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      u.is_blocked
                        ? "bg-red-50 text-red-700"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {u.is_blocked ? "Blocked" : "Active"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() =>
                      updateUser(u.id, { is_blocked: !u.is_blocked })
                    }
                    className="rounded-full border border-[#FFB89A] px-3 py-1 text-xs font-semibold text-[#C2004F] hover:bg-[#FFF7F5]"
                  >
                    {u.is_blocked ? "Unblock" : "Block"}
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
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
