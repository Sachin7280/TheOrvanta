import Link from "next/link";
import {
  Briefcase,
  FolderKanban,
  Mail,
  MousePointerClick,
  Package,
  Users,
} from "lucide-react";
import { createAdminClient } from "@/lib/supabase/server";

async function safeCount(
  table: string,
  filter?: { column: string; value: string | boolean }
): Promise<{ count: number; missing: boolean }> {
  try {
    const admin = createAdminClient();
    let query = admin.from(table).select("id", { count: "exact", head: true });
    if (filter) {
      query = query.eq(filter.column, filter.value);
    }
    const { count, error } = await query;
    if (error) return { count: 0, missing: true };
    return { count: count ?? 0, missing: false };
  } catch {
    return { count: 0, missing: true };
  }
}

export default async function AdminDashboardPage() {
  const [services, samples, products, team, inquiries, clicks, users] =
    await Promise.all([
      safeCount("services", { column: "is_active", value: true }),
      safeCount("samples", { column: "status", value: "published" }),
      safeCount("products", { column: "status", value: "published" }),
      safeCount("team_members", { column: "is_active", value: true }),
      safeCount("inquiries", { column: "status", value: "new" }),
      safeCount("product_clicks"),
      safeCount("profiles"),
    ]);

  const schemaMissing = services.missing;

  const cards = [
    {
      label: "Active Services",
      value: services.count,
      href: "/admin/services",
      icon: Briefcase,
    },
    {
      label: "Published Samples",
      value: samples.count,
      href: "/admin/samples",
      icon: FolderKanban,
    },
    {
      label: "Published Products",
      value: products.count,
      href: "/admin/services",
      icon: Package,
    },
    {
      label: "Team Members",
      value: team.count,
      href: "/admin/team",
      icon: Users,
    },
    {
      label: "New Inquiries",
      value: inquiries.count,
      href: "/admin",
      icon: Mail,
    },
    {
      label: "Product Clicks",
      value: clicks.count,
      href: "/admin",
      icon: MousePointerClick,
    },
    {
      label: "Registered Users",
      value: users.count,
      href: "/admin",
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1A0B12] sm:text-3xl">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#1A0B12]/70">
          Manage Orvanta services, portfolio samples, team profiles, media, and site settings.
        </p>
      </div>

      {schemaMissing && (
        <div className="rounded-2xl border border-[#C2004F]/30 bg-white p-5 text-sm text-[#1A0B12]">
          <p className="font-semibold text-[#C2004F]">
            Database tables not found yet
          </p>
          <p className="mt-1 text-xs text-[#1A0B12]/75">
            Run <code>supabase/migrations/0001_initial_schema.sql</code> and{" "}
            <code>supabase/seed.sql</code> in your Supabase SQL Editor to activate all modules.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="card-surface border border-[#FFB89A]/40 p-5 transition-transform hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#1A0B12]/60">
                  {card.label}
                </span>
                <Icon className="h-4 w-4 text-[#C2004F]" />
              </div>
              <p className="mt-3 font-display text-3xl font-bold text-[#1A0B12]">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
