import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import {
  Briefcase,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Mail,
  Package,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  ArrowLeft,
} from "lucide-react";
import { OrvantaLogo, OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { createClient } from "@/lib/supabase/server";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: Mail },
  { href: "/admin/services", label: "Services", icon: Briefcase },
  { href: "/admin/samples", label: "Samples", icon: FolderKanban },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/team", label: "Team", icon: Users },
  { href: "/admin/users", label: "Users", icon: UserCog },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldCheck },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

async function AdminGuard({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_blocked")
    .eq("id", user.id)
    .single();

  if (!profile || profile.is_blocked || profile.role !== "admin") {
    notFound();
  }

  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFF7F5]">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <AdminGuard>
        <div className="flex min-h-screen flex-col bg-[#FFF7F5] md:flex-row">
          <aside className="w-full shrink-0 border-b border-[#FFB89A]/40 bg-white md:w-64 md:border-r md:border-b-0">
            <div className="flex h-16 items-center justify-between border-b border-[#FFB89A]/30 px-5">
              <Link href="/admin">
                <OrvantaLogo size={28} />
              </Link>
              <span className="rounded-full bg-[#C2004F]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#C2004F]">
                ADMIN
              </span>
            </div>

            <nav className="flex gap-1 overflow-x-auto p-3 md:flex-col">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1A0B12]/80 transition-colors hover:bg-[#FFF7F5] hover:text-[#C2004F]"
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="hidden border-t border-[#FFB89A]/30 p-4 md:block">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#C2004F] hover:underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Public Site
              </Link>
            </div>
          </aside>

          <main className="flex-1 p-5 sm:p-8">{children}</main>
        </div>
      </AdminGuard>
    </Suspense>
  );
}
