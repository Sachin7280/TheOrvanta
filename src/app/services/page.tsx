import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getPublicServices, getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Services",
  description:
    "Explore Orvanta's 5 core agency services: Web Development, App Development, AI Automation, Social Media Management, and Video Editing.",
};

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}

async function ServicesContent() {
  const [locale, services] = await Promise.all([
    getRequestLocale(),
    getPublicServices(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
            <OrvantaSparkle size={14} />
            Orvanta Agency
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1A0B12] sm:text-4xl">
            {locale === "hi" ? "Hamari Core Services" : "Our Core Services"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#1A0B12]/70 sm:text-base">
            {locale === "hi"
              ? "Har service ke saath portfolio samples aur direct inquiry form milta hai."
              : "Pick a service to view our process, portfolio samples, starting prices, and request a custom quote."}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const desc =
              locale === "hi" && service.translations?.hi?.short_desc
                ? service.translations.hi.short_desc
                : service.short_desc;

            return (
              <article
                key={service.slug}
                className="card-surface flex flex-col justify-between border border-[#FFB89A]/45 p-6 transition-transform hover:-translate-y-0.5"
              >
                <div>
                  <h2 className="font-display text-xl font-bold text-[#1A0B12]">
                    {service.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#1A0B12]/75">
                    {desc}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#FFB89A]/30 pt-4">
                  <div>
                    <span className="block text-[11px] font-medium uppercase text-[#1A0B12]/55">
                      {locale === "hi" ? "Shuruat" : "Starting from"}
                    </span>
                    <span className="font-display text-base font-bold text-[#C2004F]">
                      {service.starting_price !== null
                        ? `₹${service.starting_price.toLocaleString("en-IN")}`
                        : "Get a Quote"}
                    </span>
                  </div>

                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#C2004F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8A0030]"
                  >
                    {locale === "hi" ? "Details Dekhein" : "View Details"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
