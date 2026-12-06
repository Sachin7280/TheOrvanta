import { createAdminClient } from "@/lib/supabase/server";

interface AuditRow {
  id: string;
  actor_id: string | null;
  action: string;
  table_name: string;
  record_id: string | null;
  created_at: string;
}

export default async function AdminAuditLogsPage() {
  let logs: AuditRow[] = [];

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("audit_logs")
      .select("id, actor_id, action, table_name, record_id, created_at")
      .order("created_at", { ascending: false })
      .limit(50);
    logs = (data as AuditRow[] | null) ?? [];
  } catch {
    logs = [];
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          Audit Logs
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Automatic database trigger trail for services, products, and site settings changes.
        </p>
      </div>

      <div className="card-surface overflow-x-auto border border-[#FFB89A]/40">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#FFB89A]/30 bg-[#FFF7F5] text-xs uppercase text-[#1A0B12]/65">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Table</th>
              <th className="px-4 py-3">Record ID</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#FFB89A]/20">
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="px-4 py-3 text-xs text-[#1A0B12]/70">
                  {new Date(log.created_at).toLocaleString()}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-[#FFF7F5] px-2.5 py-0.5 text-xs font-bold text-[#C2004F]">
                    {log.action}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium">{log.table_name}</td>
                <td className="px-4 py-3 font-mono text-xs text-[#1A0B12]/60">
                  {log.record_id ?? "—"}
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-sm text-[#1A0B12]/55"
                >
                  No audit events recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
