import { createClient } from "@/lib/supabase/server";

interface UserInquiry {
  id: string;
  budget: string | null;
  message: string;
  status: string;
  admin_reply: string | null;
  created_at: string;
}

export default async function DashboardInquiriesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let inquiries: UserInquiry[] = [];
  if (user) {
    try {
      const { data } = await supabase
        .from("inquiries")
        .select("id, budget, message, status, admin_reply, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      inquiries = (data as UserInquiry[] | null) ?? [];
    } catch {
      inquiries = [];
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12]">
          My Inquiries
        </h1>
        <p className="text-sm text-[#1A0B12]/70">
          Track the status and replies for your submitted project inquiries.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <div className="card-surface border border-[#FFB89A]/40 p-8 text-center text-sm text-[#1A0B12]/65">
          You have not submitted any inquiries while logged in yet.
        </div>
      ) : (
        <div className="space-y-4">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="card-surface space-y-3 border border-[#FFB89A]/40 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-[#FFF7F5] px-3 py-1 text-xs font-bold uppercase text-[#C2004F]">
                  {inq.status.replace("_", " ")}
                </span>
                <span className="text-xs text-[#1A0B12]/50">
                  {new Date(inq.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-sm text-[#1A0B12]">{inq.message}</p>
              {inq.budget && (
                <p className="text-xs text-[#1A0B12]/60">
                  Budget: {inq.budget}
                </p>
              )}
              {inq.admin_reply && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-900">
                  <span className="font-bold">Orvanta Reply: </span>
                  {inq.admin_reply}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
