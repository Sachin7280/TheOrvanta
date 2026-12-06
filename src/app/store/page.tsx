import { Suspense } from "react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { StoreGrid } from "@/components/public/store-grid";
import { getPublicProducts, getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Digital Store",
  description:
    "Browse Orvanta courses, e-books, video packs, and production-ready source code.",
};

export default function StorePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <StoreContent />
    </Suspense>
  );
}

async function StoreContent() {
  const [locale, products] = await Promise.all([
    getRequestLocale(),
    getPublicProducts(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-14 sm:px-6">
        <div className="mb-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FF0A7B]">
            <OrvantaSparkle size={14} />
            Orvanta Store
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#1A0B12] sm:text-4xl">
            {locale === "hi"
              ? "Courses, E-books aur Source Code"
              : "Digital Products & Source Code"}
          </h1>
          <p className="mt-2 text-sm text-[#1A0B12]/70 sm:text-base">
            {locale === "hi"
              ? "Fast, practical resources jo aapke learning aur project delivery ko tez banayein."
              : "Curated courses, e-books, video packs, and starter kits to help you build faster."}
          </p>
        </div>

        <StoreGrid products={products} locale={locale} />
      </main>

      <Footer locale={locale} />
    </div>
  );
}
