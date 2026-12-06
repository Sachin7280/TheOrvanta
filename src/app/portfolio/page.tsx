import { Suspense } from "react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PortfolioGrid } from "@/components/public/portfolio-grid";
import {
  getPublicSamples,
  getPublicServices,
  getRequestLocale,
} from "@/lib/public-data";

export const metadata = {
  title: "Portfolio",
  description:
    "Explore Orvanta portfolio samples across web development, mobile apps, AI automation, social media, and video editing.",
};

export default function PortfolioPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <PortfolioContent />
    </Suspense>
  );
}

async function PortfolioContent() {
  const [locale, samples, services] = await Promise.all([
    getRequestLocale(),
    getPublicSamples(),
    getPublicServices(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
            <OrvantaSparkle size={14} />
            Portfolio
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1A0B12] sm:text-4xl">
            {locale === "hi" ? "Hamare Work Samples" : "Selected Work & Samples"}
          </h1>
          <p className="mt-2 text-sm text-[#1A0B12]/70 sm:text-base">
            {locale === "hi"
              ? "Service ke hisaab se filter karein aur live projects dekhein."
              : "Filter by service to explore live builds, AI workflows, and creative campaigns."}
          </p>
        </div>

        <PortfolioGrid samples={samples} services={services} locale={locale} />
      </main>

      <Footer locale={locale} />
    </div>
  );
}
