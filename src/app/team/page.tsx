import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicTeam, getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Team",
  description: "Meet the builders, designers, and automation specialists behind Orvanta.",
};

export default function TeamPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <TeamContent />
    </Suspense>
  );
}

async function TeamContent() {
  const [locale, members] = await Promise.all([
    getRequestLocale(),
    getPublicTeam(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
            <OrvantaSparkle size={14} />
            Team Orvanta
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1A0B12] sm:text-4xl">
            {locale === "hi" ? "Hamari Team se Milein" : "Meet the Team"}
          </h1>
          <p className="mt-2 text-sm text-[#1A0B12]/70 sm:text-base">
            {locale === "hi"
              ? "Developers, designers, AI engineers aur video editors jo aapke brand ko grow karte hain."
              : "The engineers, designers, automation specialists, and creators behind every Orvanta project."}
          </p>
        </div>

        {members.length === 0 ? (
          <div className="card-surface mt-10 border border-[#FFB89A]/40 p-10 text-center">
            <p className="font-display text-lg font-bold text-[#1A0B12]">
              {locale === "hi"
                ? "Team profiles jald hi add honge"
                : "Team profiles coming soon"}
            </p>
            <p className="mt-1 text-sm text-[#1A0B12]/70">
              Add active members from the Admin Panel (`/admin/team`) to display them here.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <Link
                key={member.id}
                href={`/team/${member.slug}`}
                className={`group flex flex-col justify-between p-6 transition-transform hover:-translate-y-0.5 ${
                  member.is_featured
                    ? "featured-gradient-border"
                    : "card-surface border border-[#FFB89A]/40"
                }`}
              >
                <div>
                  <div className="flex items-center gap-4">
                    {member.photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.photo_url}
                        alt={member.name}
                        className="h-14 w-14 rounded-full object-cover"
                      />
                    ) : (
                      <div className="bg-brand-gradient flex h-14 w-14 items-center justify-center rounded-full font-display text-lg font-bold text-white">
                        {member.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#1A0B12] group-hover:text-[#C2004F]">
                        {member.name}
                      </h2>
                      <p className="text-xs font-semibold text-[#C2004F]">
                        {member.role_title}
                      </p>
                    </div>
                  </div>
                  {member.short_bio && (
                    <p className="mt-4 text-xs leading-relaxed text-[#1A0B12]/75">
                      {member.short_bio}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#FFB89A]/25 pt-3 text-xs font-semibold text-[#C2004F]">
                  <span>View Profile</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer locale={locale} />
    </div>
  );
}
