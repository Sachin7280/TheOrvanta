import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink, PlayCircle } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicSamples, getRequestLocale } from "@/lib/public-data";

export default function SampleDetailPage({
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
      <SampleDetailContent params={params} />
    </Suspense>
  );
}

async function SampleDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, locale, samples] = await Promise.all([
    params,
    getRequestLocale(),
    getPublicSamples(),
  ]);

  const sample = samples.find((item) => item.slug === slug);
  if (!sample) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2004F] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <h1 className="mt-4 font-display text-3xl font-extrabold text-[#1A0B12] sm:text-4xl">
          {sample.title}
        </h1>

        {sample.client_name && (
          <p className="mt-1 text-sm font-medium text-[#1A0B12]/60">
            Client: {sample.client_name}
          </p>
        )}

        {sample.cover_url && (
          <div className="mt-6 overflow-hidden rounded-2xl border border-[#FFB89A]/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sample.cover_url}
              alt={sample.title}
              className="max-h-[420px] w-full object-cover"
            />
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          {sample.live_url && (
            <a
              href={sample.live_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8A0030]"
            >
              Visit Live Project
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
          {sample.video_url && (
            <a
              href={sample.video_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[#FFB89A] bg-[#FFF7F5] px-5 py-2.5 text-sm font-semibold text-[#C2004F] hover:bg-[#FFB89A]/30"
            >
              Watch Demo Video
              <PlayCircle className="h-4 w-4" />
            </a>
          )}
        </div>

        <div className="mt-8 space-y-4 text-base leading-relaxed text-[#1A0B12]/80">
          <p>{sample.description}</p>
        </div>

        {sample.tags && sample.tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {sample.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#FFF7F5] px-3.5 py-1 text-xs font-semibold text-[#C2004F]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </main>

      <Footer locale={locale} />
    </div>
  );
}
