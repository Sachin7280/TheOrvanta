import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { InquiryForm } from "@/components/public/inquiry-form";
import {
  getPublicSamples,
  getPublicServices,
  getRequestLocale,
} from "@/lib/public-data";

export default function ServiceDetailPage({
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
      <ServiceDetailContent params={params} />
    </Suspense>
  );
}

async function ServiceDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const [{ slug }, locale, services, samples] = await Promise.all([
    params,
    getRequestLocale(),
    getPublicServices(),
    getPublicSamples(),
  ]);

  const service = services.find((s) => s.slug === slug);
  if (!service) {
    notFound();
  }

  const serviceSamples = samples.filter((s) => s.service_id === service.id);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="flex-1">
        <section className="bg-[#FFF7F5] px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C2004F] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              All Services
            </Link>

            <div className="mt-5 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div className="max-w-2xl">
                <h1 className="font-display text-3xl font-extrabold text-[#1A0B12] sm:text-5xl">
                  {service.title}
                </h1>
                <p className="mt-4 text-base leading-relaxed text-[#1A0B12]/75">
                  {service.long_desc || service.short_desc}
                </p>
              </div>

              <div className="card-surface shrink-0 border border-[#FFB89A] px-6 py-4">
                <span className="block text-[11px] font-semibold uppercase text-[#1A0B12]/60">
                  {locale === "hi" ? "Shuruati Price" : "Starting from"}
                </span>
                <span className="font-display text-2xl font-extrabold text-[#C2004F]">
                  {service.starting_price !== null
                    ? `₹${service.starting_price.toLocaleString("en-IN")}`
                    : "Custom Quote"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {service.process && service.process.length > 0 && (
          <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-[#1A0B12]">
              {locale === "hi" ? "Hamara Process" : "How We Work"}
            </h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-3">
              {service.process.map((step, idx) => (
                <div
                  key={step.title}
                  className="card-surface border border-[#FFB89A]/40 p-5"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF7F5] text-xs font-bold text-[#C2004F]">
                    {idx + 1}
                  </span>
                  <h3 className="mt-3 font-display text-base font-bold text-[#1A0B12]">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#1A0B12]/70">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {serviceSamples.length > 0 && (
          <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
            <h2 className="font-display text-2xl font-bold text-[#1A0B12]">
              {locale === "hi" ? "Selected Samples" : "Recent Work"}
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {serviceSamples.map((sample) => (
                <Link
                  key={sample.id}
                  href={`/portfolio/${sample.slug}`}
                  className="card-surface group overflow-hidden border border-[#FFB89A]/40 p-5 transition-transform hover:-translate-y-0.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#1A0B12] group-hover:text-[#C2004F]">
                      {sample.title}
                    </h3>
                    <ExternalLink className="h-4 w-4 shrink-0 text-[#C2004F]" />
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-[#1A0B12]/70">
                    {sample.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold text-[#1A0B12]">
              {locale === "hi"
                ? `${service.title} ke liye Quote Lein`
                : `Request a Quote for ${service.title}`}
            </h2>
            <p className="mt-1 text-sm text-[#1A0B12]/70">
              {locale === "hi"
                ? "Apni details bhejein — hamari team jaldi reply karegi."
                : "Share your requirements below and we will reply within 24 hours."}
            </p>
          </div>
          <InquiryForm
            services={services.map((s) => ({ id: s.id, title: s.title }))}
            defaultServiceId={service.id}
            locale={locale}
          />
        </section>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
