import { Suspense } from "react";
import { OrvantaSparkle } from "@/components/brand/orvanta-logo";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { getRequestLocale } from "@/lib/public-data";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <OrvantaSparkle size={28} className="animate-pulse text-[#FF0A7B]" />
        </div>
      }
    >
      <TermsContent />
    </Suspense>
  );
}

async function TermsContent() {
  const locale = await getRequestLocale();

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Navbar locale={locale} />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-14 text-sm leading-relaxed text-[#1A0B12]/80 sm:px-6">
        <h1 className="font-display text-3xl font-extrabold text-[#1A0B12]">
          Terms of Service
        </h1>
        <p>
          By accessing Orvanta, you agree to use our website, inquiry forms, and
          digital product links lawfully and respectfully.
        </p>
        <h2 className="font-display text-lg font-bold text-[#1A0B12]">
          Agency Services
        </h2>
        <p>
          Listed starting prices are indicative. Final project scope, timeline,
          and pricing are confirmed in writing before work begins.
        </p>
        <h2 className="font-display text-lg font-bold text-[#1A0B12]">
          Digital Products
        </h2>
        <p>
          Courses, e-books, video packs, and source code are licensed for
          personal or single-team use unless explicitly stated otherwise.
          Redistribution or unauthorized sharing of access links is prohibited.
        </p>
      </main>
      <Footer locale={locale} />
    </div>
  );
}
