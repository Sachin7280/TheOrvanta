import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import {
  ArrowRight,
  Bot,
  Film,
  Globe,
  Megaphone,
  Smartphone,
} from "lucide-react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { dictionary, LOCALE_COOKIE, normalizeLocale } from "@/lib/i18n";

const CORE_SERVICES = [
  {
    slug: "web-development",
    title: "Web Development",
    descEn: "Fast Next.js websites, SaaS apps, and conversion landing pages.",
    descHi: "Fast Next.js websites, SaaS apps aur conversion landing pages.",
    price: "₹24,999",
    icon: Globe,
    featured: true,
  },
  {
    slug: "app-development",
    title: "App Development",
    descEn: "Cross-platform Android & iOS apps built for scale.",
    descHi: "Android aur iOS ke liye fast cross-platform mobile apps.",
    price: "₹39,999",
    icon: Smartphone,
    featured: false,
  },
  {
    slug: "ai-automation",
    title: "AI Automation",
    descEn: "n8n, Make, and custom AI workflows that save hours weekly.",
    descHi: "n8n, Make aur custom AI workflows jo har hafte ghante bachayein.",
    price: "₹19,999",
    icon: Bot,
    featured: true,
  },
  {
    slug: "social-media-management",
    title: "Social Media Management",
    descEn: "Content strategy, reels, and campaigns that drive real leads.",
    descHi: "Content strategy, reels aur campaigns jo real leads laayein.",
    price: "₹14,999",
    icon: Megaphone,
    featured: false,
  },
  {
    slug: "video-editing",
    title: "Video Editing",
    descEn: "High-retention YouTube edits, reels, and product demos.",
    descHi: "High-retention YouTube videos, reels aur product demos.",
    price: "₹7,999",
    icon: Film,
    featured: false,
  },
];

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FFFFFF]">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const cookieStore = await cookies();
  const locale = normalizeLocale(cookieStore.get(LOCALE_COOKIE)?.value);
  const t = dictionary[locale];

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF]">
      <Navbar locale={locale} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#FFF7F5] px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-5xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#FFB89A] bg-white px-4 py-1.5 text-xs font-semibold text-[#C2004F] shadow-xs">
              <OrvantaSparkle size={14} className="text-[#FF0A7B]" />
              {t.hero.badge}
            </span>

            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-[#1A0B12] sm:text-6xl">
              {t.hero.title}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#1A0B12]/75 sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full bg-[#C2004F] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#8A0030]"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/store"
                className="inline-flex items-center gap-2 rounded-full border border-[#C2004F]/30 bg-white px-7 py-3.5 text-sm font-semibold text-[#C2004F] transition-colors hover:bg-[#FFF7F5]"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
          </div>
        </section>

        {/* 5 Core Services */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="mb-12 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
                <OrvantaSparkle size={14} />
                <span>Orvanta Studio</span>
              </div>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#1A0B12]">
                {t.services.heading}
              </h2>
              <p className="mt-1 text-sm text-[#1A0B12]/70">
                {t.services.subheading}
              </p>
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CORE_SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <article
                  key={service.slug}
                  className={`flex flex-col justify-between p-6 transition-transform hover:-translate-y-0.5 ${
                    service.featured
                      ? "featured-gradient-border shadow-sm"
                      : "card-surface border border-[#FFB89A]/40"
                  }`}
                >
                  <div>
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF7F5] text-[#C2004F]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-display text-xl font-bold text-[#1A0B12]">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#1A0B12]/75">
                      {locale === "hi" ? service.descHi : service.descEn}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#FFB89A]/30 pt-4">
                    <div>
                      <span className="block text-[11px] font-medium uppercase tracking-wide text-[#1A0B12]/55">
                        {t.services.startingFrom}
                      </span>
                      <span className="font-display text-base font-bold text-[#C2004F]">
                        {service.price}
                      </span>
                    </div>
                    <Link
                      href={`/services/${service.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7F5] px-4 py-2 text-xs font-semibold text-[#C2004F] transition-colors hover:bg-[#FFB89A]/40"
                    >
                      {t.services.getQuote}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* CTA Band */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="bg-brand-gradient rounded-2xl p-8 text-white shadow-md sm:p-12">
            <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-bold sm:text-3xl">
                  {locale === "hi"
                    ? "Apna project start karein ya digital product grab karein"
                    : "Ready to launch your next project or learn faster?"}
                </h2>
                <p className="mt-2 text-sm text-white/90 sm:text-base">
                  {locale === "hi"
                    ? "Direct inquiry bhejein ya curated courses, e-books aur source code store dekhein."
                    : "Send an inquiry for custom agency work or browse our curated store of courses, e-books, and source code."}
                </p>
              </div>
              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#C2004F] shadow-sm transition-colors hover:bg-[#FFF7F5]"
              >
                {t.services.getQuote}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer locale={locale} />
    </div>
  );
}
