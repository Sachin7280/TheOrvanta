import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicTeam, getRequestLocale } from "@/lib/public-data";

export default function TeamMemberPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <TeamMemberContent params={params} />
    </Suspense>
  );
}

async function TeamMemberContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, locale, members] = await Promise.all([
    params,
    getRequestLocale(),
    getPublicTeam(),
  ]);

  const member = members.find((m) => m.slug === slug);
  if (!member) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <Link
          href="/team"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2004F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Team
        </Link>

        <div className="card-surface mt-6 border border-[#FFB89A]/50 p-8">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            {member.photo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.photo_url}
                alt={member.name}
                className="h-24 w-24 rounded-full object-cover"
              />
            ) : (
              <div className="bg-brand-gradient flex h-24 w-24 items-center justify-center rounded-full font-display text-3xl font-bold text-white">
                {member.name.slice(0, 1).toUpperCase()}
              </div>
            )}

            <div>
              <h1 className="font-display text-3xl font-extrabold text-[#1A0B12]">
                {member.name}
              </h1>
              <p className="mt-1 text-sm font-semibold text-[#C2004F]">
                {member.role_title}
              </p>
              {member.show_email && member.email && (
                <a
                  href={`mailto:${member.email}`}
                  className="mt-1 inline-block text-xs text-[#1A0B12]/70 hover:text-[#C2004F]"
                >
                  {member.email}
                </a>
              )}
            </div>
          </div>

          <p className="mt-6 text-base leading-relaxed text-[#1A0B12]/80">
            {member.bio || member.short_bio}
          </p>

          {member.skills && member.skills.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {member.skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full bg-[#FFF7F5] px-3.5 py-1 text-xs font-semibold text-[#C2004F]"
                >
                  {skill}
                </span>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
