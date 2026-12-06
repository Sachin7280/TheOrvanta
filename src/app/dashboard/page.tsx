import Link from "next/link";
import { Bookmark, Mail, ShoppingBag } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardOverviewPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let fullName = user?.email ?? "Member";
  let inquiryCount = 0;
  let wishlistCount = 0;

  if (user) {
    try {
      const [profileRes, inqRes, wishRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single(),
        supabase
          .from("inquiries")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
        supabase
          .from("wishlist")
          .select("id", { count: "exact", head: true })
          .eq("user_id", user.id),
      ]);

      if (profileRes.data?.full_name) {
        fullName = profileRes.data.full_name;
      }
      inquiryCount = inqRes.count ?? 0;
      wishlistCount = wishRes.count ?? 0;
    } catch {
      // Ignore if schema not initialized yet
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12] sm:text-3xl">
          Welcome, {fullName}
        </h1>
        <p className="mt-1 text-sm text-[#1A0B12]/70">
          Track your inquiries, manage saved store products, and update your profile.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/inquiries"
          className="card-surface border border-[#FFB89A]/40 p-5 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#1A0B12]/60">
              My Inquiries
            </span>
            <Mail className="h-4 w-4 text-[#C2004F]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#1A0B12]">
            {inquiryCount}
          </p>
        </Link>

        <Link
          href="/dashboard/wishlist"
          className="card-surface border border-[#FFB89A]/40 p-5 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#1A0B12]/60">
              Saved Items
            </span>
            <Bookmark className="h-4 w-4 text-[#C2004F]" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-[#1A0B12]">
            {wishlistCount}
          </p>
        </Link>

        <Link
          href="/store"
          className="card-surface border border-[#FFB89A]/40 p-5 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#1A0B12]/60">
              Digital Store
            </span>
            <ShoppingBag className="h-4 w-4 text-[#C2004F]" />
          </div>
          <p className="mt-3 text-sm font-semibold text-[#C2004F]">
            Browse Courses & Code →
          </p>
        </Link>
      </div>
    </div>
  );
}
