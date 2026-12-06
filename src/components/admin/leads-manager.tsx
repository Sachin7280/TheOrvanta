"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export interface LeadRow {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  service_id: string | null;
  budget: string | null;
  message: string;
  status: "new" | "in_progress" | "replied" | "closed";
  admin_notes: string | null;
  admin_reply: string | null;
  created_at: string;
}

function escapeCsv(value: string | null | undefined): string {
  const s = (value ?? "").replace(/"/g, '""');
  return `"${s}"`;
}

export function LeadsManager({
  initialLeads,
  serviceMapEntries,
}: {
  initialLeads: LeadRow[];
  serviceMapEntries: Array<[string, string]>;
}) {
  const [leads, setLeads] = useState<LeadRow[]>(initialLeads);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<LeadRow | null>(null);
  const [notes, setNotes] = useState("");
  const [reply, setReply] = useState("");
  const [status, setStatus] = useState<LeadRow["status"]>("new");
  const [saving, setSaving] = useState(false);

  const serviceMap = useMemo(
    () => new Map(serviceMapEntries),
    [serviceMapEntries]
  );

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return leads.filter((l) => {
      if (statusFilter !== "all" && l.status !== statusFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.message.toLowerCase().includes(q)
      );
    });
  }, [leads, statusFilter, search]);

  function openLead(lead: LeadRow) {
    setSelected(lead);
    setStatus(lead.status);
    setNotes(lead.admin_notes ?? "");
    setReply(lead.admin_reply ?? "");
  }

  async function saveLead(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);

    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("inquiries")
        .update({
          status,
          admin_notes: notes || null,
          admin_reply: reply || null,
        })
        .eq("id", selected.id)
        .select("*")
        .single();

      if (error) throw error;
      setLeads((prev) =>
        prev.map((l) => (l.id === selected.id ? (data as LeadRow) : l))
      );
      setSelected(null);
    } finally {
      setSaving(false);
    }
  }

  function exportCsv() {
    const headers = [
      "Date",
      "Name",
      "Email",
      "Phone",
      "Service",
      "Budget",
      "Status",
      "Message",
    ];
    const rows = filtered.map((l) => [
      escapeCsv(new Date(l.created_at).toISOString()),
      escapeCsv(l.name),
      escapeCsv(l.email),
      escapeCsv(l.phone),
      escapeCsv(l.service_id ? serviceMap.get(l.service_id) ?? "" : ""),
      escapeCsv(l.budget),
      escapeCsv(l.status),
      escapeCsv(l.message),
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orvanta-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
            Leads & Inquiries
          </h1>
          <p className="text-sm text-[#1A0B12]/70">
            Review incoming inquiries, update status, record internal notes, and export CSV.
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 rounded-full border border-[#FFB89A] bg-white px-4 py-2 text-xs font-semibold text-[#C2004F] hover:bg-[#FFF7F5]"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "new", "in_progress", "replied", "closed"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  statusFilter === st
                    ? "bg-[#C2004F] text-white"
                    : "border border-[#FFB89A] bg-white text-[#C2004F]"
                }`}
              >
                {st.replace("_", " ")}
              </button>
            )
          )}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute top-2.5 left-3.5 h-4 w-4 text-[#1A0B12]/40" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search leads..."
            className="w-full rounded-full border border-[#FFB89A] bg-white py-2 pr-4 pl-10 text-sm outline-none focus:border-[#C2004F]"
          />
        </div>
      </div>

      {selected && (
        <form
          onSubmit={saveLead}
          className="card-surface space-y-4 border border-[#FFB89A] p-6"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-[#1A0B12]">
                {selected.name} ({selected.email})
              </h2>
              <p className="mt-1 text-xs text-[#1A0B12]/65">
                {selected.phone || "No phone"} · {selected.budget || "No budget"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="text-xs font-semibold text-[#C2004F]"
            >
              Close
            </button>
          </div>

          <p className="rounded-xl bg-[#FFF7F5] p-3 text-sm text-[#1A0B12]">
            {selected.message}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as LeadRow["status"])}
                className="mt-1 w-full rounded-xl border border-[#FFB89A] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
              >
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="replied">Replied</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Internal Admin Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-[#1A0B12]/70">
              Reply Visible to User (/dashboard/inquiries)
            </label>
            <textarea
              rows={3}
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#FFB89A] px-3 py-2 text-sm outline-none focus:border-[#C2004F]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#C2004F] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Update Lead"}
          </button>
        </form>
      )}

      <div className="card-surface overflow-x-auto border border-[#FFB89A]/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#FFB89A]/30 bg-[#FFF7F5] text-xs uppercase text-[#1A0B12]/65">
            <tr>
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Service</th>
              <th className="px-4 py-3">Budget</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFB89A]/20">
            {filtered.map((lead) => (
              <tr key={lead.id}>
                <td className="px-4 py-3">
                  <span className="font-medium text-[#1A0B12]">
                    {lead.name}
                  </span>
                  <span className="block text-xs text-[#1A0B12]/55">
                    {lead.email}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {lead.service_id ? serviceMap.get(lead.service_id) ?? "—" : "General"}
                </td>
                <td className="px-4 py-3">{lead.budget || "—"}</td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#FFF7F5] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#C2004F]">
                    {lead.status.replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => openLead(lead)}
                    className="rounded-full bg-[#FFF7F5] px-3 py-1 text-xs font-semibold text-[#C2004F] hover:bg-[#FFB89A]/30"
                  >
                    Manage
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
                  No inquiries found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
